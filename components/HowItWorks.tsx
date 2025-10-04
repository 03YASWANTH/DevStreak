"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion, Variants } from "framer-motion";
import { LucideIcon } from "lucide-react";
import {
  UserPlus,
  Activity,
  Trophy,
  Github,
  Linkedin,
  Twitter,
  Zap,
  CheckCircle,
  ArrowRight,
  Star,
  Flame,
  Crown,
  Medal,
  Target,
} from "lucide-react";

// Step interface
interface Step {
  step: number;
  title: string;
  description: string;
  icon: LucideIcon;
  details: string[];
  gradient: string;
  platforms?: { name: string; icon: LucideIcon; color: string }[];
}

const steps: Step[] = [
  {
    step: 1,
    title: "Sign Up & Connect",
    description: "Create your account and link your developer platforms",
    icon: UserPlus,
    details: [
      "Quick signup with email or GitHub",
      "Connect GitHub, LinkedIn, and X (Twitter)",
      "Secure OAuth authentication",
      "One-time setup process"
    ],
    gradient: "bg-white/5",
    platforms: [
      { name: "GitHub", icon: Github, color: "text-gray-800 dark:text-gray-200" },
      { name: "LinkedIn", icon: Linkedin, color: "text-blue-600 dark:text-blue-400" },
      { name: "X", icon: Twitter, color: "text-gray-800 dark:text-gray-200" }
    ]
  },
  {
    step: 2,
    title: "Daily Activities",
    description: "Complete your daily developer activities across platforms",
    icon: Activity,
    details: [
      "Make GitHub commits or contributions",
      "Share tech insights on LinkedIn",
      "Post developer content on X",
      "Engage with the dev community"
    ],
    gradient: "bg-gradient-to-br from-orange-50 to-red-100/50 dark:from-orange-900/20 dark:to-red-800/30 "
  },
  {
    step: 3,
    title: "Build Your Streak",
    description: "Maintain consistency and watch your streak grow",
    icon: Flame,
    details: [
      "Track daily progress automatically",
      "Get notifications for streak reminders",
      "Use grace periods for missed days",
      "Unlock streak milestones and badges"
    ],
    gradient: "bg-gradient-to-br from-orange-50 to-red-100/50 dark:from-orange-900/20 dark:to-red-800/30"
  },
  {
    step: 4,
    title: "Climb the Leaderboard",
    description: "Compete with developers worldwide and earn recognition",
    icon: Trophy,
    details: [
      "Real-time global leaderboard",
      "Weekly and monthly rankings",
      "Team competitions and challenges",
      "Showcase your developer consistency"
    ],
    gradient: "bg-gradient-to-br from-blue-50/80 to-blue-100/50 dark:from-blue-900/10 dark:to-blue-800/30"
  }
];

const leaderboardData = [
  { rank: 1, name: "Alex Chen", streak: 247, icon: Crown, color: "text-yellow-500" },
  { rank: 2, name: "Sarah Kim", streak: 198, icon: Medal, color: "text-gray-400" },
  { rank: 3, name: "Mike Torres", streak: 156, icon: Medal, color: "text-amber-600" },
  { rank: 4, name: "Lisa Zhang", streak: 134, icon: Star, color: "text-blue-500" },
  { rank: 5, name: "You", streak: 89, icon: Target, color: "text-green-500" },
];

// Animation variants
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.1,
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

const slideInVariants: Variants = {
  hidden: { opacity: 0, x: -50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.6, ease: "easeOut" }
  }
};

export default function HowItWorksSection() {
  return (
    <section className="py-24 px-4 bg-gradient-to-tl from-background to-blue-500/30 dark:to-blue-950/30" id="how-it-works">
      <div className="container mx-auto">
        {/* Header */}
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
            How It Works
          </Badge>
          <h2 className="font-bold text-4xl md:text-6xl mb-6 text-foreground">
            <span>Start Building Your</span>
            <br />
            <span className="bg-blue-600 bg-clip-text text-transparent">
              Developer Streak Today
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Four simple steps to transform your daily coding into a powerful career-building habit
          </p>
        </motion.div>

        {/* Steps */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto mb-20"
        >
          {steps.map((step, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{
                scale: 1.02,
                transition: { duration: 0.2 },
              }}
              className={index === 1 || index === 2 ? "lg:mt-12" : ""}
            >
              <Card className={`bg-white/50 backdrop-blur-md dark:bg-card/50 p-8 border-border  dark:hover:border-blue-600 transition-all duration-300 group h-full  relative overflow-hidden hover:shadow-xl hover:shadow-blue-500/20 dark:hover:shadow-blue-500/10 hover:inset-shadow-2xs inset-shadow-blue-500 dark:shadow-inner-blue/10`}>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{
                    background: "radial-gradient(600px circle at var(--mouse-x) var(--mouse-y), rgba(59, 130, 246, 0.1), transparent 40%)",
                  }}
                />
                
                <div className="relative z-10">
                  {/* Step header */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center group-hover:bg-blue-200 dark:group-hover:bg-blue-800/50 transition-colors">
                      <step.icon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-1">
                        Step {step.step}
                      </div>
                      <h3 className="font-bold text-xl text-foreground">
                        {step.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-muted-foreground mb-6">
                    {step.description}
                  </p>

                  {/* Platforms for step 1 */}
                  {step.platforms && (
                    <div className="flex gap-3 mb-6">
                      {step.platforms.map((platform, idx) => (
                        <motion.div
                          key={idx}
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          className="flex items-center gap-2 px-3 py-2 bg-white/60 dark:bg-gray-800/60 rounded-lg border border-gray-200/50 dark:border-gray-700/50"
                        >
                          <platform.icon className={`h-4 w-4 ${platform.color}`} />
                          <span className="text-sm font-medium text-foreground">
                            {platform.name}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {/* Details */}
                  <ul className="space-y-2">
                    {step.details.map((detail, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Arrow for connection */}
                  {index < steps.length - 1 && (
                    <div className="hidden lg:block absolute -right-4 top-1/2 transform -translate-y-1/2">
                      <motion.div
                        animate={{ x: [0, 5, 0] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shadow-lg"
                      >
                        <ArrowRight className="h-4 w-4 text-white" />
                      </motion.div>
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Leaderboard Preview */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-4xl mx-auto"
        >
          <motion.div variants={itemVariants} className="text-center mb-12">
            <h3 className="font-bold text-3xl mb-4 text-foreground">
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Global Leaderboard
              </span>
            </h3>
            <p className="text-lg text-muted-foreground">
              See where you stand among the world&apos;s most consistent developers
            </p>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="bg-gradient-to-br from-purple-50 to-pink-100/50 dark:from-purple-900/20 dark:to-pink-800/30 dark:bg-card/50 p-8 border-border">
              <div className="space-y-4">
                {leaderboardData.map((user, index) => (
                  <motion.div
                    key={index}
                    variants={slideInVariants}
                    whileHover={{ scale: 1.02 }}
                    className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 ${
                      user.name === "You" 
                        ? "bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-300 dark:border-blue-600" 
                        : "bg-white/60 dark:bg-gray-800/60 hover:bg-white/80 dark:hover:bg-gray-800/80"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <user.icon className={`h-5 w-5 ${user.color}`} />
                        <span className="font-bold text-lg text-foreground">#{user.rank}</span>
                      </div>
                      <div>
                        <div className="font-semibold text-foreground">{user.name}</div>
                        <div className="text-sm text-muted-foreground">Consistent Developer</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <Flame className="h-5 w-5 text-orange-500" />
                        <span className="font-bold text-xl text-foreground">{user.streak}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">day streak</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* CTA */}
          <motion.div variants={itemVariants} className="text-center mt-12">
            <Button 
              size="lg" 
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-6 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
            >
              Start Your Streak Today
              <Zap className="ml-2 h-5 w-5" />
            </Button>
            <p className="text-sm text-muted-foreground mt-3">
              Join thousands of developers building their careers one day at a time
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}