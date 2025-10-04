import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRight, Github } from "lucide-react";

export const Hero = () => {
  return (
    <div className="relative min-h-screen p-6 flex items-center justify-center overflow-hidden ">
      <div
        className={cn(
          "absolute inset-0 -z-8",
          "[background-size:20px_20px]",
          "[background-image:radial-gradient(#d4d4d4_1px,transparent_1px)]",
          "dark:[background-image:radial-gradient(#d4d4d4__1px,transparent_1px)]",
          "dark:hidden"
        )}
      />

      {/* Content */}
      <div className="relative container mx-auto my-24 p-8 text-center">
        <div className="absolute -z-5 inset-0 flex items-center justify-center">
          <div className="absolute inset-0 bg-grid-pattern opacity-5 dark:opacity-10"></div>

          {/* Fire 1 */}
          <div className="absolute -top-16 text-[230px] blur-xs opacity-100 dark:opacity-30">
            🔥
          </div>
        </div>

        <div className="relative z-20 mt-8">
          <h1 className=" font-extrabold  text-3xl md:text-5xl lg:text-7xl mb-4 leading-tight ">
            <span className="border-2  border-amber-400 bg-amber-50/40 dark:bg-amber-500/20 dark:border-amber-300">
              Build Your
            </span>
            <br />
            <span className="">
              <div className="font-extrabold">Developer Streak</div>
            </span>
          </h1>

          <p className="text-xl  text-muted-foreground max-w-3xl mx-auto mb-12 leading-relaxed">
            Stay consistent with coding, posting, and learning daily.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-40">
            <Button
              size="lg"
              className="px-8 py-6 text-lg font-medium bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 shadow-glow-blue group"
            >
              Start Your Streak
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="px-8 py-6 text-lg font-medium border-primary/20 text-foreground hover:bg-primary/5"
            >
              View Demo
            </Button>
          </div>

          {/* Platform icons */}
          <div className="flex justify-end items-center gap-8 text-muted-foreground mb-36 ">
            <div className="flex items-center gap-2">
              <Github className="h-8 w-8" />
              <span className="text-sm font-medium">GitHub</span>
            </div>
          </div>

          {/* Stats */}
          {/* <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-2xl mx-auto">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary mb-2">1000+</div>
            <div className="text-sm text-muted-foreground">Active Developers</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary mb-2">50K+</div>
            <div className="text-sm text-muted-foreground">Streaks Completed</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary mb-2">95%</div>
            <div className="text-sm text-muted-foreground">Success Rate</div>
          </div>
        </div> */}
        </div>
      </div>
    </div>
  );
};
