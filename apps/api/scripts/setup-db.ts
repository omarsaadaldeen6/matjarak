import { Client } from "pg";

async function main(): Promise<void> {
  const directUrl = process.env.DIRECT_URL;
  const role = process.env.APP_DB_ROLE ?? "matjarak_app";
  const password = process.env.APP_DB_PASSWORD;

  if (!directUrl) throw new Error("DIRECT_URL is required");
  if (!password) throw new Error("APP_DB_PASSWORD is required");
  if (!/^[a-z_][a-z0-9_]{0,62}$/.test(role)) throw new Error("APP_DB_ROLE must be a simple lowercase identifier");

  const escapedPassword = password.replace(/'/g, "''");

  const client = new Client({ connectionString: directUrl });
  await client.connect();

  try {
    const existing = await client.query("SELECT 1 FROM pg_roles WHERE rolname = $1", [role]);
    if (existing.rowCount === 0) {
      await client.query(
        `CREATE ROLE "${role}" LOGIN PASSWORD '${escapedPassword}' NOSUPERUSER NOCREATEDB NOCREATEROLE`,
      );
      console.log(`Created role ${role}`);
    } else {
      await client.query(
        `ALTER ROLE "${role}" WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD '${escapedPassword}'`,
      );
      console.log(`Updated role ${role}`);
    }

    await client.query("BEGIN");
    await client.query(`GRANT USAGE ON SCHEMA public TO "${role}"`);
    await client.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO "${role}"`);
    await client.query(
      `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO "${role}"`,
    );

    // Append-only and non-deletable business records.
    await client.query(
      `REVOKE DELETE ON audit_logs, inventory_movements, payments, invoices, invoice_items, expenses, orders, order_items FROM "${role}"`,
    );
    await client.query(`REVOKE UPDATE ON audit_logs, inventory_movements FROM "${role}"`);
    await client.query(`GRANT SELECT ON roles, permissions, role_permissions, plans TO "${role}"`);
    await client.query(`REVOKE INSERT, UPDATE, DELETE ON roles, permissions, role_permissions FROM "${role}"`);
    await client.query("COMMIT");

    console.log("Database grants applied.");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    await client.end();
  }
}

void main();