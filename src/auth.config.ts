import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe auth config shared by middleware and the full auth handler.
 * No DB / bcrypt imports — keeps middleware compilation lean.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },
  trustHost: true,
  providers: [],
  callbacks: {
    async jwt({ token, user, trigger, session: updateData }) {
      if (user) {
        token.schoolId = user.schoolId;
        token.schoolName = user.schoolName;
        token.roleId = user.roleId;
        token.roleSlug = user.roleSlug;
        token.permissions = user.permissions;
      }
      if (trigger === "update" && updateData?.schoolName) {
        token.schoolName = updateData.schoolName;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
        session.user.schoolId = token.schoolId as string;
        session.user.schoolName = token.schoolName as string;
        session.user.roleId = token.roleId as string;
        session.user.roleSlug = token.roleSlug as string;
        session.user.permissions = (token.permissions as string[]) ?? [];
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
