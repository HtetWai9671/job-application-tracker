import "server-only";

import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { db } from "@/lib/db";
import { signInSchema } from "@/lib/validations";

/** Compared when the email is unknown so login timing does not reveal whether the account exists. */
const DUMMY_HASH = "$2b$12$NqWYxApXueaRG0xYXsESGeIaa04sBqB.qfL9CVSKeERuJe1.XPUUi";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  pages: { signIn: "/sign-in" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const parsed = signInSchema.safeParse(credentials);
        const email = parsed.success ? parsed.data.email : "invalid@example.com";
        const password = parsed.success ? parsed.data.password : "invalid";
        const user = parsed.success ? await db.user.findUnique({ where: { email } }) : null;
        const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

        if (!parsed.success || !user || !matches) return null;

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
