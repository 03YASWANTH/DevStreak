"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion, Variants } from "framer-motion";
import {
  Zap,
  Target,
  TrendingUp,
  Users,
  BarChart3,
  GitBranch,
  Award,
  Lightbulb,
  Shield,
  Sparkles,
  LucideIcon,
} from "lucide-react";

// ✅ Define a type for features
interface Feature {
  title: string;
  description: string;
  icon: LucideIcon;
  className: string;
  gradient: string;
  glow?: boolean;
}

const features: Feature[] = [
  {
    title: "Multi-Platform Tracking",
    description:
      "Track your coding streaks across GitHub, LinkedIn, Twitter, and Stack Overflow automatically.",
    icon: GitBranch,
    className: "md:col-span-2 md:row-span-2",
    gradient: "bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-800/30",
    glow: true,
  },
  {
    title: "Smart Analytics",
    description: "Get insights into your productivity patterns and career growth.",
    icon: BarChart3,
    className: "md:col-span-1 md:row-span-1",
    gradient: "bg-gradient-to-br from-blue-50/80 to-blue-100/30 dark:from-blue-900/10 dark:to-blue-800/20",
  },
  {
    title: "Grace Periods",
    description: "Missed a day? Complete micro-tasks to preserve your streak.",
    icon: Shield,
    className: "md:col-span-1 md:row-span-1",
    gradient: "bg-gradient-to-br from-blue-100/30 to-blue-50/80 dark:from-blue-800/20 dark:to-blue-900/10",
  },
  {
    title: "Team Competitions",
    description:
      "Form squads and compete with fellow developers in weekly challenges.",
    icon: Users,
    className: "md:col-span-1 md:row-span-2",
    gradient: "bg-gradient-to-br from-blue-50/80 to-blue-100/50 dark:from-blue-900/10 dark:to-blue-800/30",
    glow: true,
  },
  {
    title: "AI Suggestions",
    description: "Get personalized recommendations for trending repos and topics.",
    icon: Lightbulb,
    className: "md:col-span-2 md:row-span-1",
    gradient: "bg-gradient-to-br from-blue-50/70 to-blue-100/60 dark:from-blue-900/15 dark:to-blue-800/25",
  },
  {
    title: "Achievement System",
    description: "Unlock badges and milestones as you build your developer career.",
    icon: Award,
    className: "md:col-span-1 md:row-span-1",
    gradient: "bg-gradient-to-br from-blue-100/40 to-blue-50/80 dark:from-blue-800/25 dark:to-blue-900/15",
  },
];

// ✅ Variants with proper typing
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 30,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: [0.23, 1, 0.32, 1],
    },
  },
};

const statsVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      staggerChildren: 0.1,
    },
  },
};

export const BentoFeatures = () => {
  return (
    <section className="py-24 px-4 bg-background" id="features">
      <div className="container mx-auto">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <Badge
            variant="secondary"
            className="px-4 py-2 text-sm font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800 mb-4"
          >
            Features
          </Badge>
          <h2 className="font-bold text-4xl md:text-6xl mb-6 text-foreground">
            <span>Everything You Need to</span>
            <br />
            <span className="bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
              Build Your Developer Brand
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            DevStreak combines streak-based gamification with real developer
            productivity tools to help you stay consistent and grow your career.
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl mx-auto"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{
                scale: 1.02,
                transition: { duration: 0.2 },
              }}
              className={feature.className}
            >
              <Card
                className={`${feature.gradient} dark:bg-card/50 p-6 border-border hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-300 group h-full relative overflow-hidden hover:shadow-xl hover:shadow-blue-500/20 dark:hover:shadow-blue-500/10 ${
                  feature.glow
                    ? "hover:shadow-2xl hover:shadow-blue-500/30 dark:hover:shadow-blue-500/20"
                    : ""
                }`}
                style={{
                  backdropFilter: "blur(10px)",
                }}
              >
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{
                    background:
                      "radial-gradient(600px circle at var(--mouse-x) var(--mouse-y), rgba(59, 130, 246, 0.1), transparent 40%)",
                  }}
                />

                <div className="flex flex-col h-full relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                    <motion.div
                      whileHover={{ rotate: 5, scale: 1.1 }}
                      transition={{ duration: 0.2 }}
                      className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center group-hover:bg-blue-200 dark:group-hover:bg-blue-800/50 transition-colors"
                    >
                                              <feature.icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </motion.div>
                    <h3 className="font-semibold text-lg text-foreground">
                      {feature.title}
                    </h3>
                  </div>
                  <p className="text-muted-foreground flex-1">{feature.description}</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom stats */}
        <motion.div
          variants={statsVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto"
        >
          {[
            { icon: Zap, value: "5+", label: "Platforms" },
            { icon: Target, value: "24/7", label: "Tracking" },
            { icon: TrendingUp, value: "AI", label: "Powered" },
            { icon: Sparkles, value: "Free", label: "To Start" },
          ].map((stat, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{
                scale: 1.05,
                transition: { duration: 0.2 },
              }}
              className="text-center"
            >
              <stat.icon className="h-8 w-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
