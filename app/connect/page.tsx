"use client";
import { SocialConnections } from "@/components/connect/social-connections";
import { AuroraBackground } from "@/components/ui/aurora-background";

export default function HomePage() {
  return (
    <AuroraBackground>
      <MainContent />
    </AuroraBackground>
  );
}
      
function MainContent() {  
  return (
    <section className="z-100 w-full max-w-lg">
        <div className="flex flex-col items-center text-center gap-6">
          <header className="space-y-2">
            <h1 className="text-balance text-2xl font-semibold tracking-tight">
              Connect your accounts
            </h1>
            <p className="text-sm text-muted-foreground text-pretty">
              Please connect GitHub to continue
            </p>
          </header>
          <SocialConnections />

          <footer className="text-xs text-muted-foreground">
            Your data is only used to verify ownership of these accounts.
          </footer>
        </div>
      </section>
  );
}