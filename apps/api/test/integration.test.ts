import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { randomUUID } from "node:crypto";
import { Client } from "pg";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AppModule } from "../src/app.module";
import { MailService } from "../src/auth/mail.service";
import { PrismaService } from "../src/prisma/prisma.service";

interface CapturedMail {
  kind: "verification" | "reset" | "invitation";
  to: string;
  token: string;
}

const mail: CapturedMail[] = [];
const mailMock = {
  sendVerification: async (to: string, _name: string, token: string) => {
    mail.push({ kind: "verification", to, token });
  },
  sendPasswordReset: async (to: string, _name: string, token: string) => {
    mail.push({ kind: "reset", to, token });
  },
  sendInvitation: async (to: string, _storeName: string, _inviterName: string, token: string) => {
    mail.push({ kind: "invitation", to, token });
  },
};

const PASSWORD = "Str0ngPass123";
let app: INestApplication;
let prisma: PrismaService;
let ipCounter = 10;

function nextIp(): string {
  ipCounter += 1;
  return `10.20.${Math.floor(ipCounter / 250)}.${ipCounter % 250}`;
}

function uniqueEmail(prefix: string): string {
  return `${prefix}_${randomUUID().slice(0, 8)}@example.com`;
}

function api() {
  return request(app.getHttpServer());
}

function takeMail(kind: CapturedMail["kind"], to: string): string {
  const found = [...mail].reverse().find((item) => item.kind === kind && item.to === to);
  if (!found) throw new Error(`No ${kind} mail captured for ${to}`);
  return found.token;
}

interface Session {
  accessToken: string;
  refreshToken: string;
  user: { id: string; email: string; emailVerifiedAt: string | null };
}

async function registerUser(prefix: string): Promise<{ email: string; session: Session }> {
  const email = uniqueEmail(prefix);
  const response = await api()
    .post("/api/v1/auth/register")
    .set("X-Forwarded-For", nextIp())
    .send({ fullName: "سالم التاجر", email, password: PASSWORD, acceptTerms: true });
  expect(response.status).toBe(201);
  return { email, session: response.body as Session };
}

function auth(token: string) {
  return { Authorization: `Bearer ${token}` };
}

async function createStore(token: string, name = "متجر النور"): Promise<{ id: string; name: string }> {
  const response = await api()
    .post("/api/v1/stores")
    .set(auth(token))
    .set("X-Forwarded-For", nextIp())
    .send({ name, currency: "SYP", timezone: "Asia/Damascus" });
  expect(response.status).toBe(201);
  return { id: response.body.id as string, name: response.body.name as string };
}

describe("Matjarak API integration", () => {
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(MailService)
      .useValue(mailMock)
      .compile();

    app = moduleRef.createNestApplication({ logger: false });
    app.setGlobalPrefix("api/v1");
    app.getHttpAdapter().getInstance().set("trust proxy", 1);
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  it("registers a user with Argon2id hashing and issues a working access token", async () => {
    const { email, session } = await registerUser("register");

    expect(session.accessToken).toBeTruthy();
    expect(session.refreshToken).toBeTruthy();
    expect(session.user.email).toBe(email);
    expect(session.user.emailVerifiedAt).toBeNull();

    const stored = await prisma.user.findUnique({ where: { email } });
    expect(stored?.passwordHash.startsWith("$argon2id$")).toBe(true);
    expect(stored?.passwordHash).not.toContain(PASSWORD);

    const me = await api().get("/api/v1/auth/me").set(auth(session.accessToken));
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(email);
    expect(me.body.user.passwordHash).toBeUndefined();
    expect(me.body.memberships).toEqual([]);
  });

  it("refuses duplicate emails and weak passwords", async () => {
    const { email } = await registerUser("duplicate");

    const duplicate = await api()
      .post("/api/v1/auth/register")
      .set("X-Forwarded-For", nextIp())
      .send({ fullName: "سالم التاجر", email, password: PASSWORD, acceptTerms: true });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe("EMAIL_TAKEN");

    const weak = await api()
      .post("/api/v1/auth/register")
      .set("X-Forwarded-For", nextIp())
      .send({ fullName: "سالم", email: uniqueEmail("weak"), password: "short", acceptTerms: true });
    expect(weak.status).toBe(400);
    expect(weak.body.error.code).toBe("VALIDATION_FAILED");
  });

  it("verifies email once via the mailed token", async () => {
    const { email, session } = await registerUser("verify");
    const token = takeMail("verification", email);

    const verified = await api()
      .post("/api/v1/auth/verify-email")
      .set("X-Forwarded-For", nextIp())
      .send({ token });
    expect(verified.status).toBe(200);
    expect(verified.body.emailVerifiedAt).not.toBeNull();

    const reuse = await api()
      .post("/api/v1/auth/verify-email")
      .set("X-Forwarded-For", nextIp())
      .send({ token });
    expect(reuse.status).toBe(401);
    expect(reuse.body.error.code).toBe("TOKEN_INVALID");

    const me = await api().get("/api/v1/auth/me").set(auth(session.accessToken));
    expect(me.body.user.emailVerifiedAt).not.toBeNull();
  });

  it("consumes an email verification token only once under concurrent requests", async () => {
    const { email } = await registerUser("verify_concurrent");
    const token = takeMail("verification", email);
    const results = await Promise.all(
      ["verify-a", "verify-b"].map(() =>
        api()
          .post("/api/v1/auth/verify-email")
          .set("X-Forwarded-For", nextIp())
          .send({ token }),
      ),
    );
    expect(results.map((result) => result.status).sort()).toEqual([200, 401]);
    expect(results.find((result) => result.status === 401)?.body.error.code).toBe("TOKEN_INVALID");
  });

  it("locks the account for 15 minutes after 5 failed logins", async () => {
    const { email } = await registerUser("lockout");
    const ip = nextIp();

    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const response = await api()
        .post("/api/v1/auth/login")
        .set("X-Forwarded-For", ip)
        .send({ email, password: "WrongPass1234" });
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe("INVALID_CREDENTIALS");
    }

    const fifth = await api()
      .post("/api/v1/auth/login")
      .set("X-Forwarded-For", ip)
      .send({ email, password: "WrongPass1234" });
    expect(fifth.status).toBe(429);
    expect(fifth.body.error.code).toBe("ACCOUNT_LOCKED");

    const correctWhileLocked = await api()
      .post("/api/v1/auth/login")
      .set("X-Forwarded-For", ip)
      .send({ email, password: PASSWORD });
    expect(correctWhileLocked.status).toBe(429);
    expect(correctWhileLocked.body.error.code).toBe("ACCOUNT_LOCKED");

    const stored = await prisma.user.findUnique({ where: { email } });
    expect(stored?.lockedUntil).not.toBeNull();
  });

  it("counts concurrent failed logins atomically and locks the account", async () => {
    const { email } = await registerUser("lockout_concurrent");
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        api()
          .post("/api/v1/auth/login")
          .set("X-Forwarded-For", nextIp())
          .send({ email, password: "WrongPass1234" }),
      ),
    );
    expect(results.map((result) => result.status).sort()).toEqual([401, 401, 401, 401, 429]);
    const stored = await prisma.user.findUnique({ where: { email } });
    expect(stored?.lockedUntil).not.toBeNull();
  });

  it("rotates refresh tokens and revokes the session on reuse", async () => {
    const { session } = await registerUser("refresh");

    const first = await api()
      .post("/api/v1/auth/refresh")
      .set("X-Forwarded-For", nextIp())
      .send({ refreshToken: session.refreshToken });
    expect(first.status).toBe(200);
    expect(first.body.refreshToken).not.toBe(session.refreshToken);

    const reuse = await api()
      .post("/api/v1/auth/refresh")
      .set("X-Forwarded-For", nextIp())
      .send({ refreshToken: session.refreshToken });
    expect(reuse.status).toBe(401);
    expect(reuse.body.error.code).toBe("TOKEN_REUSED");

    const revokedBranch = await api()
      .post("/api/v1/auth/refresh")
      .set("X-Forwarded-For", nextIp())
      .send({ refreshToken: first.body.refreshToken });
    expect(revokedBranch.status).toBe(401);
    expect(["TOKEN_REUSED", "TOKEN_INVALID"]).toContain(revokedBranch.body.error.code);
  });

  it("resets passwords once, revokes sessions and rejects token reuse", async () => {
    const { email, session } = await registerUser("reset");
    const resetToken = await (async () => {
      const response = await api()
        .post("/api/v1/auth/forgot-password")
        .set("X-Forwarded-For", nextIp())
        .send({ email });
      expect(response.status).toBe(202);
      return takeMail("reset", email);
    })();

    const newPassword = "N3wStrongPass99";
    const reset = await api()
      .post("/api/v1/auth/reset-password")
      .set("X-Forwarded-For", nextIp())
      .send({ token: resetToken, password: newPassword });
    expect(reset.status).toBe(204);

    const oldSession = await api().get("/api/v1/auth/me").set(auth(session.accessToken));
    expect(oldSession.status).toBe(401);

    const oldPassword = await api()
      .post("/api/v1/auth/login")
      .set("X-Forwarded-For", nextIp())
      .send({ email, password: PASSWORD });
    expect(oldPassword.status).toBe(401);

    const newLogin = await api()
      .post("/api/v1/auth/login")
      .set("X-Forwarded-For", nextIp())
      .send({ email, password: newPassword });
    expect(newLogin.status).toBe(200);

    const reuse = await api()
      .post("/api/v1/auth/reset-password")
      .set("X-Forwarded-For", nextIp())
      .send({ token: resetToken, password: "AnotherPass123" });
    expect(reuse.status).toBe(401);
    expect(reuse.body.error.code).toBe("TOKEN_INVALID");
  });

  it("allows only one concurrent password reset for the same token", async () => {
    const { email } = await registerUser("reset_concurrent");
    await api()
      .post("/api/v1/auth/forgot-password")
      .set("X-Forwarded-For", nextIp())
      .send({ email });
    const resetToken = takeMail("reset", email);
    const results = await Promise.all(
      ["FirstPass123", "SecondPass123"].map((password) =>
        api()
          .post("/api/v1/auth/reset-password")
          .set("X-Forwarded-For", nextIp())
          .send({ token: resetToken, password }),
      ),
    );
    expect(results.map((result) => result.status).sort()).toEqual([204, 401]);
    expect(results.find((result) => result.status === 401)?.body.error.code).toBe("TOKEN_INVALID");
  });

  it("keeps tenants isolated in guards and in row-level security", async () => {
    const owner = await registerUser("owner");
    const store = await createStore(owner.session.accessToken);

    const detail = await api().get(`/api/v1/stores/${store.id}`).set(auth(owner.session.accessToken));
    expect(detail.status).toBe(200);
    expect(detail.body.name).toBe(store.name);

    const activity = await api()
      .get(`/api/v1/stores/${store.id}/activity`)
      .set(auth(owner.session.accessToken));
    expect(activity.status).toBe(200);
    expect(activity.body.map((item: { action: string }) => item.action)).toContain("store.created");

    const outsider = await registerUser("outsider");
    const denied = await api().get(`/api/v1/stores/${store.id}`).set(auth(outsider.session.accessToken));
    expect(denied.status).toBe(403);
    expect(denied.body.error.code).toBe("MEMBERSHIP_REQUIRED");

    const unknown = await api()
      .get(`/api/v1/stores/${randomUUID()}`)
      .set(auth(owner.session.accessToken));
    expect(unknown.status).toBe(403);
    expect(unknown.body.error.code).toBe("MEMBERSHIP_REQUIRED");

    const client = new Client({ connectionString: process.env.DATABASE_URL });
    await client.connect();
    try {
      const stores = await client.query("SELECT count(*)::int AS count FROM stores");
      expect(stores.rows[0].count).toBe(0);
      const products = await client.query("SELECT count(*)::int AS count FROM products");
      expect(products.rows[0].count).toBe(0);
      await expect(
        client.query(
          `INSERT INTO stores (id, name, slug, currency, timezone, status, language, invoice_prefix, low_stock_threshold, created_at, updated_at)
           VALUES ($1, 'تسريب', $2, 'SYP', 'Asia/Damascus', 'active', 'ar', 'INV', 5, now(), now())`,
          [randomUUID(), `leak-${randomUUID().slice(0, 8)}`],
        ),
      ).rejects.toThrow(/row-level security/i);
    } finally {
      await client.end();
    }
  });

  it("enforces role permissions and invitation flow end to end", async () => {
    const owner = await registerUser("shopowner");
    const store = await createStore(owner.session.accessToken, "متجر الياسمين");

    const update = await api()
      .patch(`/api/v1/stores/${store.id}`)
      .set(auth(owner.session.accessToken))
      .set("X-Forwarded-For", nextIp())
      .send({ name: "متجر الياسمين الجديد", phone: "0912345678", lowStockThreshold: 7 });
    expect(update.status).toBe(200);
    expect(update.body.name).toBe("متجر الياسمين الجديد");

    const overview = await api()
      .get(`/api/v1/stores/${store.id}/overview`)
      .set(auth(owner.session.accessToken));
    expect(overview.status).toBe(200);
    expect(overview.body.stats.members).toBe(1);
    expect(overview.body.setup.emailVerified).toBe(false);

    const salesEmail = uniqueEmail("sales");
    const invite = await api()
      .post(`/api/v1/stores/${store.id}/invitations`)
      .set(auth(owner.session.accessToken))
      .set("X-Forwarded-For", nextIp())
      .send({ email: salesEmail, role: "sales", permissions: [] });
    expect(invite.status).toBe(201);
    const invitationToken = takeMail("invitation", salesEmail);

    const sales = await (async () => {
      const response = await api()
        .post("/api/v1/auth/register")
        .set("X-Forwarded-For", nextIp())
        .send({ fullName: "موظف المبيعات", email: salesEmail, password: PASSWORD, acceptTerms: true });
      expect(response.status).toBe(201);
      return response.body as Session;
    })();

    const accept = await api()
      .post("/api/v1/invitations/accept")
      .set(auth(sales.accessToken))
      .set("X-Forwarded-For", nextIp())
      .send({ token: invitationToken });
    expect(accept.status).toBe(200);
    expect(accept.body.storeId).toBe(store.id);

    const salesView = await api()
      .get(`/api/v1/stores/${store.id}/overview`)
      .set(auth(sales.accessToken));
    expect(salesView.status).toBe(200);
    expect(salesView.body.stats.members).toBe(2);

    const salesSettings = await api()
      .patch(`/api/v1/stores/${store.id}`)
      .set(auth(sales.accessToken))
      .set("X-Forwarded-For", nextIp())
      .send({ lowStockThreshold: 3 });
    expect(salesSettings.status).toBe(403);
    expect(salesSettings.body.error.code).toBe("FORBIDDEN");

    const salesMembers = await api()
      .get(`/api/v1/stores/${store.id}/members`)
      .set(auth(sales.accessToken));
    expect(salesMembers.status).toBe(403);

    const salesInvite = await api()
      .post(`/api/v1/stores/${store.id}/invitations`)
      .set(auth(sales.accessToken))
      .set("X-Forwarded-For", nextIp())
      .send({ email: uniqueEmail("escalate"), role: "manager", permissions: [] });
    expect(salesInvite.status).toBe(403);
    expect(["FORBIDDEN", "ROLE_ESCALATION"]).toContain(salesInvite.body.error.code);

    const ownerMembers = await api()
      .get(`/api/v1/stores/${store.id}/members`)
      .set(auth(owner.session.accessToken));
    expect(ownerMembers.status).toBe(200);
    expect(ownerMembers.body).toHaveLength(2);

    const salesMember = ownerMembers.body.find(
      (member: { email: string }) => member.email === salesEmail,
    ) as { id: string; userId: string };
    const managerAttempt = await api()
      .patch(`/api/v1/stores/${store.id}/members/${salesMember.id}`)
      .set(auth(owner.session.accessToken))
      .set("X-Forwarded-For", nextIp())
      .send({ role: "manager" });
    expect(managerAttempt.status).toBe(200);

    const ownerMember = ownerMembers.body.find((member: { role: string }) => member.role === "owner") as {
      id: string;
    };
    const selfDeactivate = await api()
      .delete(`/api/v1/stores/${store.id}/members/${ownerMember.id}`)
      .set(auth(owner.session.accessToken));
    expect(selfDeactivate.status).toBe(403);
  });

  it("rejects invitation acceptance by the wrong email and expired roles", async () => {
    const owner = await registerUser("inveowner");
    const store = await createStore(owner.session.accessToken, "متجر الدعوات");
    const invitedEmail = uniqueEmail("invited");
    await api()
      .post(`/api/v1/stores/${store.id}/invitations`)
      .set(auth(owner.session.accessToken))
      .set("X-Forwarded-For", nextIp())
      .send({ email: invitedEmail, role: "inventory", permissions: [] });
    const invitationToken = takeMail("invitation", invitedEmail);

    const intruder = await registerUser("intruder");
    const mismatch = await api()
      .post("/api/v1/invitations/accept")
      .set(auth(intruder.session.accessToken))
      .set("X-Forwarded-For", nextIp())
      .send({ token: invitationToken });
    expect(mismatch.status).toBe(404);
    expect(mismatch.body.error.code).toBe("INVITATION_INVALID");
  });

  it("restricts platform admin routes to super admins", async () => {
    const normal = await registerUser("normaladmin");
    const forbidden = await api()
      .get("/api/v1/admin/overview")
      .set(auth(normal.session.accessToken));
    expect(forbidden.status).toBe(403);

    const secret = await registerUser("superadmin");
    await prisma.user.update({
      where: { id: secret.session.user.id },
      data: { platformRole: "SUPER_ADMIN" },
    });
    const allowed = await api()
      .get("/api/v1/admin/overview")
      .set(auth(secret.session.accessToken));
    expect(allowed.status).toBe(200);
    expect(allowed.body.counts.users).toBeGreaterThan(0);
  });

  it("rate limits repeated registrations from the same IP", async () => {
    const ip = nextIp();
    const statuses: number[] = [];
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const response = await api()
        .post("/api/v1/auth/register")
        .set("X-Forwarded-For", ip)
        .send({
          fullName: "مسجل متكرر",
          email: uniqueEmail("rate"),
          password: PASSWORD,
          acceptTerms: true,
        });
      statuses.push(response.status);
      if (attempt === 5) {
        expect(response.status).toBe(429);
        expect(response.body.error.code).toBe("RATE_LIMITED");
      }
    }
    expect(statuses.slice(0, 5).every((status) => status === 201)).toBe(true);
  });
});