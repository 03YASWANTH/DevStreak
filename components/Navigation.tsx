"use client";
import { Button } from "@/components/ui/button";
import { Flame } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export const Navigation = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateScrolled = () => {
      const threshold = window.innerWidth; // 100vw in px
      setScrolled(window.scrollY > threshold);
    };
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
    window.addEventListener("resize", updateScrolled);
    return () => {
      window.removeEventListener("scroll", updateScrolled);
      window.removeEventListener("resize", updateScrolled);
    };
  }, []);

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      if (session.user.onboarded) {
        router.push("/dashboard");
      } else {
        router.push("/connect");
      }
    }
  }, [status, session, router]);

  const handleSignIn = () => {

    signIn("google", {
      prompt: "select_account",
    });
  };

  const handleSignUp = () => {
    
    signIn("google");
  };


  // If authenticated, they'll be redirected by useEffect above
  if (status === "authenticated") {
    return (
      <nav className={`fixed top-0 w-full z-50 ${scrolled ? "bg-white dark:bg-background" : "bg-transparent"} backdrop-blur-md border-b border-border/50 transition-colors duration-300`}>
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-gradient rounded-lg flex items-center justify-center">
              <Flame className="h-5 w-5 text-orange-500" />
            </div>
            <span className="font-display font-bold text-xl text-foreground">
              DevStreak
            </span>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button
              onClick={() => router.push(session.user.onboarded ? "/dashboard" : "/connect")}
              size="sm"
              className="bg-primary hover:bg-primary/90 text-sm font-medium"
            >
              {session.user.onboarded ? "Go to Dashboard" : "Complete Setup"}
            </Button>
          </div>
        </div>
      </nav>
    );
  }

  // Default view for unauthenticated users
  return (
    <nav className={`fixed top-0 w-full z-10 ${scrolled ? "bg-white border-b backdrop-blur-md dark:bg-background" : ""} `}>
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-gradient rounded-lg flex items-center justify-center">
            <Flame className="h-5 w-5 text-orange-500" />
          </div>
          <span className="font-display font-bold text-xl text-foreground">
            DevStreak
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-8">
            <ThemeToggle />
            <a
              href="#how-it-works"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              How it Works
            </a>
            <a
              href="#features"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Features
            </a>
          </div>

          <Button
            onClick={handleSignIn}
            variant="ghost"
            size="sm"
            className="text-sm font-medium"
          >
            Sign In
          </Button>
          <Button
            onClick={handleSignUp}
            size="sm"
            className="bg-primary hover:bg-primary/90 text-sm font-medium"
          >
            Sign Up
          </Button>
        </div>
      </div>
    </nav>
  );
};
