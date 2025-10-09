"use client";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import Image from "next/image";
import { LogOut, User, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useEffect, useState } from "react";

export const NavBar = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateScrolled = () => {
      const threshold = window.innerWidth; // 100vw in pixels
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

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  const navigateTo = (path: string) => {
    router.push(path);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <nav className={`relative z-10 ${scrolled ? "bg-white" : "bg-transparent"} backdrop-blur-xl border-b border-border/50 transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20">
            {/* Logo */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="relative">
                <Image
                  src="/Logo.png"
                  alt="🔥"
                  width={40}
                  height={40}
                  className="w-8 h-8 sm:w-10 sm:h-10"
                />
              </div>
              <div>
                <span className="text-xl sm:text-2xl font-bold text-foreground">
                  DevStreak
                </span>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-6">
              <div className="flex items-center space-x-4">
                <ThemeToggle />
                <button
                  className="px-5 py-2.5 text-muted-foreground hover:text-foreground font-medium transition-colors"
                  onClick={() => router.push("/dashboard")}
                >
                  Dashboard
                </button>
                <button
                  className="px-5 py-2.5 text-muted-foreground hover:text-foreground font-medium transition-colors"
                  onClick={() => router.push("/history")}
                >
                  History
                </button>
                <button
                  className="px-5 py-2.5 text-muted-foreground hover:text-foreground font-medium transition-colors"
                  onClick={() => router.push("/leaderboard")}
                >
                  Leaderboard
                </button>
              </div>

              <div className="flex items-center space-x-3 pl-6 border-l border-border">
                {/* Profile Image */}
                <button className="relative group">
                  {session?.user?.avatarUrl ? (
                    <Image
                      src={session.user.avatarUrl}
                      alt="Profile"
                      width={40}
                      height={40}
                      className="rounded-full border-2 border-border hover:border-blue-400 transition-all"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-muted to-muted flex items-center justify-center border-2 border-border hover:border-blue-400 transition-all">
                      <User className="w-5 h-5 text-muted-foreground" />
                    </div>
                  )}
                </button>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="p-2.5 text-muted-foreground hover:text-destructive hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Mobile Menu Button & Profile */}
            <div className="flex lg:hidden items-center space-x-2 sm:space-x-3">
              <ThemeToggle />

              {/* Profile Image - Mobile */}
              <button className="relative group">
                {session?.user?.avatarUrl ? (
                  <Image
                    src={session.user.avatarUrl}
                    alt="Profile"
                    width={32}
                    height={32}
                    className="rounded-full border-2 border-border"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-muted to-muted flex items-center justify-center border-2 border-border">
                    <User className="w-4 h-4 text-muted-foreground" />
                  </div>
                )}
              </button>

              {/* Hamburger Menu */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-all"
              >
                {mobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Menu Slide-out */}
      <div
        className={`fixed top-0 right-0 bottom-0 z-50 w-64 sm:w-80 bg-card shadow-2xl border-l border-border transform transition-transform duration-300 ease-in-out lg:hidden ${
          mobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Mobile Menu Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center space-x-3">
              {session?.user?.avatarUrl ? (
                <Image
                  src={session.user.avatarUrl}
                  alt="Profile"
                  width={48}
                  height={48}
                  className="rounded-full border-2 border-border"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-muted to-muted flex items-center justify-center border-2 border-border">
                  <User className="w-6 h-6 text-muted-foreground" />
                </div>
              )}
              <div>
                <div className="font-semibold text-foreground">
                  {session?.user?.name || "Developer"}
                </div>
                <div className="text-xs text-muted-foreground">
                  {session?.user?.email}
                </div>
              </div>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Mobile Menu Links */}
          <div className="flex-1 overflow-y-auto py-6 px-4">
            <div className="space-y-2">
              <button
                onClick={() => navigateTo("/dashboard")}
                className="w-full text-left px-4 py-3 text-muted-foreground hover:text-foreground hover:bg-muted rounded-xl font-medium transition-all"
              >
                Dashboard
              </button>
              <button
                onClick={() => navigateTo("/history")}
                className="w-full text-left px-4 py-3 text-muted-foreground hover:text-foreground hover:bg-muted rounded-xl font-medium transition-all"
              >
                History
              </button>
              <button
                onClick={() => navigateTo("/leaderboard")}
                className="w-full text-left px-4 py-3 text-muted-foreground hover:text-foreground hover:bg-muted rounded-xl font-medium transition-all"
              >
                Leaderboard
              </button>
            </div>
          </div>

          {/* Mobile Menu Footer */}
          <div className="border-t border-border p-4">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 text-destructive hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl font-medium transition-all"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
