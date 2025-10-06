import { type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,

  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
      authorization: {
        params: {
          scope: "read:user user:email repo",
        },
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 60 * 60, // 1 hour in seconds
  },

  jwt: {
    maxAge: 60 * 60, // 1 hour in seconds
  },

  callbacks: {
    async jwt({ token, user, account, trigger }) {
      if (user) {
        let dbUser = null;

        if (user.email) {
          dbUser = await prisma.user.findUnique({
            where: { email: user.email },
          });
        }

        if (dbUser) {
          token.id = dbUser.id;
          token.email = dbUser.email;
          token.onboarded = dbUser.onboarded;
          token.githubId = dbUser.githubId ?? undefined;
          token.url = dbUser.avatarUrl;
        }
      }

      if (account?.provider === "github") {
        token.githubAccessToken = account.access_token;
      }

      if (trigger === "update" && token.id) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
        });

        if (dbUser) {
          token.onboarded = dbUser.onboarded;
          token.githubId = dbUser.githubId ?? undefined;
        }
      }

      return token;
    },

    async signIn({ user, account }) {
      try {
        let existingUser = null;

        // Google Sign in/Signup
        if (account?.provider === "google") {
          if (!user.email) {
            console.error("Email not provided by Google");
            return false;
          }

          existingUser = await prisma.user.findUnique({
            where: { email: user.email },
          });

          if (!existingUser) {
            await prisma.user.create({
              data: {
                name: user.name ?? null,
                email: user.email,
                avatarUrl: user.image ?? null,
                googleId: account.providerAccountId,
              },
            });
            console.log("✅ New user created with Google");
          }
          return true;
        }

        // GitHub Linking
        if (account?.provider === "github") {
        
          if (user.email) {
            existingUser = await prisma.user.findUnique({
              where: { email: user.email },
            });
          }

          if (!existingUser) {
            existingUser = await prisma.user.findFirst({
              where: { githubId: account.providerAccountId },
            });
          }

          if (!existingUser) {
            console.error(
              "Cannot link GitHub. Please sign in with Google first."
            );
            return "/";
          }

          let githubUsername = null;
          if (account.access_token) {
            try {
              const response = await fetch("https://api.github.com/user", {
                headers: {
                  Authorization: `Bearer ${account.access_token}`,
                },
              });
              const githubData = await response.json();
              githubUsername = githubData.login; // This is the username
            } catch (error) {
              console.error("Failed to fetch GitHub username:", error);
            }
          }

          if (existingUser.githubId !== account.providerAccountId) {
            await prisma.user.update({
              where: { id: existingUser.id },
              data: {
                githubId: account.providerAccountId,
                githubAcessToken: account.access_token ?? null,
                githubUsername: githubUsername ?? null,
                onboarded: true,
              },
            });
            console.log("✅ GitHub linked successfully");
          }

          return true;
        }

        return false;
      } catch (error) {
        console.error("❌ Error in signIn callback:", error);
        return false;
      }
    },

    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
        session.user.githubId = token.githubId as string | null | undefined;
        session.user.onboarded = token.onboarded;
        session.user.avatarUrl = token.url as string | undefined;
      }
      return session;
    },
  },
};