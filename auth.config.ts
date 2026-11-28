import type { NextAuthConfig } from "next-auth";
import type { Role } from "@prisma/client";

const STAFF_ROLES: Role[] = ["ADMIN", "MANAGER", "VIEWER"];

/**
 * Edge/proxy-safe auth configuration. No database or bcrypt imports here.
 * The full credentials provider lives in `auth.ts`.
 */
export const authConfig = {
  pages: {
    signIn: "/admin/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = Boolean(auth?.user);
      const isStaff = isLoggedIn && STAFF_ROLES.includes(auth?.user?.role as Role);
      const isLoginPage = nextUrl.pathname === "/admin/login";

      if (isLoginPage) {
        if (isStaff) {
          return Response.redirect(new URL("/admin", nextUrl));
        }
        return true;
      }

      if (nextUrl.pathname.startsWith("/admin")) {
        return isStaff;
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
