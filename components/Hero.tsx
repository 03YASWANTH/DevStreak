import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRight, Github } from "lucide-react";

export const Hero = () => {
  return (
    <div className="relative min-h-screen p-6 flex items-center justify-center overflow-hidden bg-background text-foreground">
      {/* Dotted background pattern */}
      <div
        className={cn(
          "absolute inset-0 z-0",
          "bg-[length:20px_20px]",
          "bg-[radial-gradient(#d4d4d4_1px,transparent_1px)]",
          "dark:bg-[radial-gradient(rgba(255,255,255,0.15)_1px,transparent_1px)]"
        )}
      />

      {/* Content */}
      <div className="relative container mx-auto my-24 p-8 text-center z-10">
        {/* Fire emoji background */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 pointer-events-none z-0">
          <div className="text-[230px] blur-[2px] opacity-70 dark:opacity-50 text-orange-500 dark:text-orange-400">
            🔥
          </div>
        </div>

        <div className="relative z-10 mt-8">
          <h1 className="font-extrabold text-3xl md:text-5xl lg:text-7xl mb-4 leading-tight text-foreground">
            <span className="border-2 border-amber-400 bg-amber-50/60 dark:bg-amber-500/10 dark:border-amber-300 text-foreground px-2">
              Build Your
            </span>
            <br />
            <span className="text-foreground">
              <div className="font-extrabold">Developer Streak</div>
            </span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-12 leading-relaxed">
            Stay consistent with coding, posting, and learning daily.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-40">
            <Button
              size="lg"
              className="px-8 py-6 text-lg font-medium bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 shadow-glow-blue group text-white"
            >
              Start Your Streak
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="px-8 py-6 text-lg font-medium border-primary/20 text-foreground hover:bg-primary/5 dark:hover:bg-primary/10"
            >
              View Demo
            </Button>
          </div>

          {/* Platform icons */}
          <div className="flex justify-end items-center gap-8 text-muted-foreground mb-36">
            <div className="flex items-center gap-2">
              <Github className="h-8 w-8" />
              <span className="text-sm font-medium">GitHub</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};