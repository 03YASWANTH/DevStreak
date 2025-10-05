import NextAuth from "next-auth";
import { authOptions } from "@/lib/authOptions";
declare module "next-auth" {
  interface Session {
    user: {
      onboarded: boolean | undefined;
      id: string;
      name?: string | null;
      email?: string | null;
      avatarUrl?: string | null ;
      githubId?: string | null;
      githubAccessToken?: string;
      githubUsername?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    email?: string;
    githubId?: string;
    githubAccessToken?: string;
    onboarded?: boolean;
   url?: string | null;
  }
}


const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
