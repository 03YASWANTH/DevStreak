"use client";
import { Hero } from "@/components/Hero";
import { BentoFeatures } from "@/components/BentoFeatures";
import { Footer } from "@/components/Footer";
import HowItWorksSection from "@/components/HowItWorks";
import { Navigation } from "@/components/Navigation";
import { cn } from "@/lib/utils";

const Index = () => {
  return (
    <div
      className={cn(
        "bg-[length:20px_20px]",
        "bg-[radial-gradient(#d4d4d4_1px,transparent_1px)]",
        "dark:bg-[radial-gradient(rgba(255,255,255,0.15)_1px,transparent_1px)]",
        "min-h-screen text-foreground"
      )}
    >
      <div className="relative z-50">
        <Navigation />
        <Hero />
        <BentoFeatures />
        <HowItWorksSection />
        <Footer />
      </div>
    </div>
  );
};

export default Index;
