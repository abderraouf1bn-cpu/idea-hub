import bcrypt from "bcryptjs";
import pg from "pg";

const [username, email, password] = process.argv.slice(2);

if (!username || !email || !password) {
  console.error(
    "Usage: node --env-file=.env.local scripts/create-admin.mjs <username> <email> <password>"
  );
  process.exit(1);
}
const pool = new pg.Pool();
const hash = await bcrypt.hash(password, 10);

await pool.query(
  `INSERT INTO users (username, email, password_hash, role)
   VALUES ($1, $2, $3, 'admin')
   ON CONFLICT (email) DO UPDATE SET role = 'admin'`,
  [username, email.toLowerCase(), hash]
);

console.log("Admin ready");
await pool.end();