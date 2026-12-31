const { loadEnvConfig } = require("@next/env");
const { neon } = require("@neondatabase/serverless");

loadEnvConfig(process.cwd());

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL belum terisi.");
  }

  const sql = neon(process.env.DATABASE_URL);
  const [status] = await sql`
    SELECT
      to_regclass('public.wishes') IS NOT NULL AS wishes_exists,
      to_regclass('public.wishes_created_at_id_idx') IS NOT NULL AS index_exists,
      to_regclass('drizzle.__drizzle_migrations') IS NOT NULL AS migration_log_exists
  `;

  console.log("Koneksi Neon: OK");
  console.log("Tabel wishes:", status.wishes_exists ? "OK" : "BELUM ADA");
  console.log("Index wishes:", status.index_exists ? "OK" : "BELUM ADA");
  console.log("Log migrasi:", status.migration_log_exists ? "OK" : "BELUM ADA");

  if (!status.wishes_exists || !status.index_exists || !status.migration_log_exists) {
    process.exitCode = 1;
    console.log("Jalankan npm run db:migrate untuk menyelesaikan migrasi.");
  }
}

main().catch(error => {
  console.error("Database belum dapat diverifikasi:", error.cause?.code || error.sourceError?.cause?.code || error.code || error.name);
  process.exitCode = 1;
});
