"use client";
import { Navigation } from "@/components/Navigation";
import { Hero } from "@/components/Hero";
import { BentoFeatures } from "@/components/BentoFeatures";
import { Footer } from "@/components/Footer";
import HowItWorksSection from "@/components/HowItWorks";

const Index = () => {
 
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <Hero />
      <BentoFeatures />
      <HowItWorksSection />
      <Footer />
    </div>
  );
};

export default Index;