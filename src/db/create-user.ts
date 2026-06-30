import "dotenv/config";
import { db } from "./index";
import { users, roles } from "./schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const [, , roleSlug = "finance", email = "bursar@school.local", password = "bursar123", name = "School Bursar"] = process.argv;

async function run() {
  const school = await db.query.schools.findFirst();
  if (!school) throw new Error("No school found — run db:seed first");

  const role = await db.query.roles.findFirst({ where: eq(roles.slug, roleSlug) });
  if (!role) throw new Error(`Role '${roleSlug}' not found`);

  const hash = await bcrypt.hash(password, 12);

  const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (existing) {
    await db.update(users).set({ passwordHash: hash, name, roleId: role.id }).where(eq(users.id, existing.id));
  } else {
    await db.insert(users).values({ schoolId: school.id, roleId: role.id, email, passwordHash: hash, name, status: "active" });
  }

  console.log(`✅ User ready: ${email} / ${password} (role: ${role.name})`);
  process.exit(0);
}

run().catch((e) => { console.error("❌", e.message); process.exit(1); });
