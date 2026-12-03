import { Injectable } from "@nestjs/common";
import { Logger } from "nestjs-pino";
import nodemailer, { type Transporter } from "nodemailer";
import { env, isProduction } from "../config/env";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function layout(title: string, body: string): string {
  return `<!doctype html><html dir="rtl" lang="ar"><body style="margin:0;background:#f8f6f1;font-family:'IBM Plex Sans Arabic',Tahoma,Arial,sans-serif;color:#0c2431">
  <div style="max-width:560px;margin:0 auto;padding:32px 20px">
    <div style="background:#0a2029;color:#fff;border-radius:16px 16px 0 0;padding:24px 28px;font-size:20px;font-weight:700">متجرَك</div>
    <div style="background:#ffffff;border:1px solid #e6e2d9;border-top:0;border-radius:0 0 16px 16px;padding:28px">
      <h1 style="font-size:22px;margin:0 0 16px">${escapeHtml(title)}</h1>
      ${body}
      <p style="color:#6b7c85;font-size:13px;margin-top:28px">إذا لم تطلب هذا البريد يمكنك تجاهله بأمان.</p>
    </div>
    <p style="color:#93a1a9;font-size:12px;text-align:center;margin-top:16px">متجرَك — إدارة متجرك كله بمكان واحد</p>
  </div></body></html>`;
}

function button(href: string, label: string): string {
  return `<p style="margin:24px 0"><a href="${escapeHtml(href)}" style="display:inline-block;background:#0b7f72;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600">${escapeHtml(label)}</a></p>
  <p style="color:#6b7c85;font-size:12px;word-break:break-all">${escapeHtml(href)}</p>`;
}

@Injectable()
export class MailService {
  private transporter: Transporter | null = null;

  constructor(private readonly logger: Logger) {
    if (env.MAIL_DRIVER === "smtp") {
      this.transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_SECURE,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
      });
    }
  }

  private async deliver(to: string, subject: string, html: string): Promise<void> {
    if (!this.transporter) {
      if (isProduction) {
        throw new Error("SMTP transport is not configured");
      }
      this.logger.debug({ to, subject }, "development email (console driver)");
      return;
    }
    await this.transporter.sendMail({ from: env.MAIL_FROM, to, subject, html });
  }

  async sendVerification(to: string, name: string, token: string): Promise<void> {
    const link = `${env.WEB_URL}/verify-email?token=${encodeURIComponent(token)}`;
    await this.deliver(
      to,
      "تأكيد بريدك في متجرَك",
      layout(
        `أهلاً ${name}`,
        `<p>لتأكيد بريدك الإلكتروني وتفعيل حسابك اضغط الزر التالي. الرابط صالح لمدة 24 ساعة.</p>${button(link, "تأكيد البريد")}`,
      ),
    );
  }

  async sendPasswordReset(to: string, name: string, token: string): Promise<void> {
    const link = `${env.WEB_URL}/reset-password?token=${encodeURIComponent(token)}`;
    await this.deliver(
      to,
      "إعادة تعيين كلمة المرور",
      layout(
        `أهلاً ${name}`,
        `<p>وصلنا طلب لإعادة تعيين كلمة المرور. الرابط صالح لمدة 30 دقيقة ويعمل مرة واحدة.</p>${button(link, "إعادة تعيين كلمة المرور")}`,
      ),
    );
  }

  async sendInvitation(to: string, storeName: string, inviterName: string, token: string): Promise<void> {
    const link = `${env.WEB_URL}/invitations/${encodeURIComponent(token)}`;
    await this.deliver(
      to,
      `دعوة للانضمام إلى ${storeName} على متجرَك`,
      layout(
        "دعوة للانضمام إلى فريق المتجر",
        `<p>دعاك ${escapeHtml(inviterName)} للانضمام إلى متجر <strong>${escapeHtml(storeName)}</strong> على منصة متجرَك.</p>
         <p>سجّل الدخول بنفس البريد الذي وصلتك عليه الدعوة ثم اقبل الانضمام. الدعوة صالحة لمدة 7 أيام.</p>${button(link, "عرض الدعوة")}`,
      ),
    );
  }
}