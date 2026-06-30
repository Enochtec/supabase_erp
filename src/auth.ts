import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, schools } from "@/db/schema";
import { getUserPermissions } from "@/lib/rbac";
import { createAuditLog } from "@/lib/audit";
import { authConfig } from "@/auth.config";

declare module "next-auth" {
  interface User {
    schoolId: string;
    schoolName: string;
    roleId: string;
    roleSlug: string;
    permissions: string[];
  }

  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      schoolId: string;
      schoolName: string;
      roleId: string;
      roleSlug: string;
      permissions: string[];
    };
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    schoolId: string;
    schoolName: string;
    roleId: string;
    roleSlug: string;
    permissions: string[];
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = credentials.email as string;
        const password = credentials.password as string;

        const user = await db.query.users.findFirst({
          where: eq(users.email, email),
          with: { role: true },
        });

        if (!user || user.status !== "active") return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        const [permissions, school] = await Promise.all([
          getUserPermissions(user.roleId),
          db.query.schools.findFirst({ where: eq(schools.id, user.schoolId) }),
        ]);

        await db
          .update(users)
          .set({ lastLoginAt: new Date() })
          .where(eq(users.id, user.id));

        await createAuditLog({
          schoolId: user.schoolId,
          userId: user.id,
          action: "login",
          entity: "users",
          entityId: user.id,
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          schoolId: user.schoolId,
          schoolName: school?.name ?? "",
          roleId: user.roleId,
          roleSlug: user.role.slug,
          permissions,
        };
      },
    }),
  ],
});
