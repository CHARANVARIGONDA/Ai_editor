import NextAuth from "next-auth"
import { DrizzleAdapter } from "@auth/drizzle-adapter"
import Google from "next-auth/providers/google"
import Resend from "next-auth/providers/resend"
import CredentialsProvider from "next-auth/providers/credentials"
import { db } from "./db"
import { users } from "./db/schema"
import { eq } from "drizzle-orm"

type UserWithPlan = {
  plan?: string | null;
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db),
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Resend({
      from: "noreply@reelforge.com",
    }),
    CredentialsProvider({
      name: "Test Account",
      credentials: {},
      async authorize() {
        let dbUser = await db.query.users.findFirst({
           where: eq(users.email, "test@reelforge.com")
        });
        if (!dbUser) {
           const [newDbUser] = await db.insert(users).values({
             email: "test@reelforge.com",
             name: "Test User",
             plan: "free"
           }).returning();
           dbUser = newDbUser;
        }
        return { id: dbUser.id, name: dbUser.name, email: dbUser.email, plan: dbUser.plan };
      }
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.plan = (user as UserWithPlan).plan;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token) {
        session.user.id = token.id as string;
        (session.user as typeof session.user & UserWithPlan).plan = token.plan as string | undefined;
      }
      return session;
    },
  },
})
