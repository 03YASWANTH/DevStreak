import { Github, Linkedin, Twitter } from "lucide-react";
import Image from "next/image";

export const Footer = () => {
  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <Image src="/Logo.png" alt="DS" width={32} height={32}></Image>
              <span className="font-display font-bold text-xl text-foreground">
                DevStreak
              </span>
            </div>
            <p className="text-muted-foreground text-sm mb-4">
              Build your coding streak, boost productivity, and track your
              developer journey across multiple platforms.
            </p>
            <div className="flex gap-4">
              <a
                href="#"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Github className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-border mt-12 pt-8 text-center text-sm text-muted-foreground">
          <p>
            &copy; 2025 DevStreak. All rights reserved. Built for developers, by
            developers.
          </p>
        </div>
      </div>
    </footer>
  );
};
