"use client";
import React, { useState, useEffect } from "react";
import {
  Flame,
  Share2,
  TrendingUp,
  Calendar,
  Award,
  Zap,
  Clock,
  Loader2,
} from "lucide-react";
import { NavBar } from "@/components/Navbar";
import { ShareModal } from "@/components/ShareModal";
import Image from "next/image";
import axios from "axios";

interface StreakData {
  currentScore: number;
  streakCount: number;
  bestDays: number;
  lastActive: string | Date;
}

interface WeekDayData {
  day: string;
  active: boolean;
  score: number;
  date?: string;
}

interface UserData {
  name: string;
  email: string;
  avatarUrl: string | null;
  githubUsername: string ;
}

interface DashboardData {
  streak: StreakData;
  weekData: WeekDayData[];
  weeklyAverage: number;
  user: UserData;
}

export default function Dashboard() {
  const [showShareModal, setShowShareModal] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
  const fetchScore = async () => {
    try {
      const response = await axios.post("/api/score");
      console.log("Score fetched:", response.data);
    } catch (err) {
      console.error("Error fetching score:", err);
    }
  };

  const fetchStreakData = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/streak");

      if (!response.ok) {
        throw new Error("Failed to fetch streak data");
      }

      const result = await response.json();
      setData(result);

      // ✅ Call fetchScore AFTER streak data is ready
     
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      console.error("Error fetching streak data:", err);
    } finally {
      setLoading(false);
    }
  };
  // Ensure score is calculated before fetching streak to avoid first-login refresh
  (async () => {
    await fetchScore();
    await fetchStreakData();
  })();
 
}, []);

 

 

  const achievements = [
    {
      id: 1,
      title: "Week Warrior",
      desc: "7 day streak",
      icon: Flame,
      color: "from-orange-400 to-red-500",
      unlocked: (data?.streak.streakCount || 0) >= 7,
    },
    {
      id: 2,
      title: "Month Master",
      desc: "30 day streak",
      icon: Zap,
      color: "from-yellow-400 to-orange-500",
      unlocked: (data?.streak.streakCount || 0) >= 30,
    },
    {
      id: 3,
      title: "Consistency King",
      desc: "90 day streak",
      icon: Award,
      color: "from-purple-400 to-pink-500",
      unlocked: (data?.streak.streakCount || 0) >= 90,
    },
    {
      id: 4,
      title: "Year Legend",
      desc: "365 day streak",
      icon: TrendingUp,
      color: "from-green-400 to-emerald-500",
      unlocked: (data?.streak.streakCount || 0) >= 365,
    },
  ];

  const developerQuotes = [
    {
      text: "En vazhi, thani vazhi..",
      author: "Rajinikanth",
    },
    {
      text: "First, solve the problem. Then, write the code.",
      author: "John Johnson",
    },
    {
      text: "The best error message is the one that never shows up.",
      author: "Thomas Fuchs",
    },
    { text: "Make it work, make it right, make it fast.", author: "Kent Beck" },
    { text: "Simplicity is the soul of efficiency.", author: "Austin Freeman" },
  ];

  const todayQuote =
    developerQuotes[new Date().getDay() % developerQuotes.length];

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your streak data...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen w-full bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-destructive text-xl mb-2">⚠️</div>
          <p className="text-muted-foreground">{error || "Failed to load data"}</p>
        </div>
      </div>
    );
  }

  const consistencyRate = Math.round((data.streak.streakCount / 25) * 100);

  return (
    <div className="min-h-screen w-full bg-background relative overflow-hidden">
      <div
        className="absolute inset-0 z-0"
        style={{
          background: "transparent",
          backgroundImage: `radial-gradient(circle at top center, color-mix(in oklch, var(--primary) 30%, transparent), transparent 70%)`,
        }}
      />

      <div className="relative z-10">
        <NavBar />

        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
          {/* Welcome Section */}
          <div className="mb-12">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-5xl font-bold text-foreground mb-3">
                  Good evening, {data.user.name || "Developer"} 👋
                </h1>
                <p className="sm:text-lg lg:text-xl text-muted-foreground">
                  You&apos;re on fire! Keep up the amazing work.
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground mb-1">Current Time</div>
                <div className="text-2xl font-bold text-foreground">
                  {new Date().toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-12 gap-6 mb-6">
            {/* Streak Card - Large */}
            <div className="col-span-12 lg:col-span-8">
              {/* Gradient glow "shadow" + glassmorphic card */}
              <div className="relative rounded-xl">
                {/* Subtle theme-matched gradient shadow behind card */}
                <div
                  className="pointer-events-none absolute -inset-3 -z-10 rounded-2xl blur-lg opacity-50"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, color-mix(in oklch, var(--primary) 28%, transparent) 0%, color-mix(in oklch, var(--primary) 14%, transparent) 55%, transparent 100%)",
                  }}
                />
                {/* Glass card */}
                <div className="rounded-xl bg-white/10 dark:bg-white/5 backdrop-blur-md border border-gray-200/20 text-foreground p-10 relative">
                  <div className="relative z-10">
                  <div className="flex items-start justify-between mb-12">
                    <div>
                  <div className="flex items-center space-x-2 text-muted-foreground text-sm mb-3">
                        <Flame className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">CURRENT STREAK</span>
                      </div>
                      <div className="flex items-baseline space-x-4">
                        <span className="text-4xl lg:text-8xl font-bold">
                          {data.streak.streakCount}
                        </span>
                        <span className="text-3xl text-muted-foreground">days</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowShareModal(true)}
                      className="px-6 py-3 bg-white/10 backdrop-blur-sm hover:bg-white/20 rounded-xl flex items-center space-x-2 transition-all"
                    >
                      <Share2 className="w-5 h-5" />
                      <span className="font-medium text-xs md:text-base">
                        Share
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="rounded-2xl p-6 border border-gray-700/20 bg-white/10 dark:bg-white/5 backdrop-blur-sm">
                      <Flame className="w-8 h-8 mb-3 text-foreground" />
                      <div className="text-xl md:text-3xl font-bold mb-1 text-foreground">
                        {data.streak.bestDays}
                      </div>
                      <div className="text-muted-foreground text-sm">Best Streak</div>
                    </div>
                    <div className="rounded-2xl p-6 border border-gray-700/20 bg-white/10 dark:bg-white/5 backdrop-blur-sm">
                      <Zap className="w-8 h-8 mb-3 text-foreground" />
                      <div className="text-xl md:text-3xl  font-bold mb-1 text-foreground">
                        {data.streak.currentScore}
                      </div>
                      <div className="text-muted-foreground text-sm">Total Score</div>
                    </div>
                    <div className="rounded-2xl p-6 border border-gray-700/20 bg-white/10 dark:bg-white/5 backdrop-blur-sm">
                      <Clock className="w-8 h-8 mb-3 text-foreground" />
                      <div className="text-xl md:text-3xl  font-bold mb-1 text-foreground">
                        Top 5%
                      </div>
                      <div className="text-muted-foreground text-sm">Global Rank</div>
                    </div>
                  </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Activity This Week */}
            <div className="col-span-12 lg:col-span-4">
              <div className="bg-card/70 dark:bg-card/60 rounded-3xl p-8 shadow-xl border border-border h-full">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-foreground">This Week</h3>
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                </div>

                <div className="space-y-3 mb-6">
                  {data.weekData.map((day, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between"
                    >
                      <span className="text-sm font-medium text-muted-foreground w-12">
                        {day.day}
                      </span>
                      <div className="flex-1 mx-3 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all"
                          style={{ width: `${(day.score / 30) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-bold text-foreground w-8 text-right">
                        {day.score}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t border-border/70">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Weekly Average
                    </span>
                    <span className="text-2xl font-bold text-foreground">
                      {data.weeklyAverage}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Grid */}
          <div className="grid grid-cols-12 gap-6">
            {/* Achievements */}
            <div className="col-span-12 lg:col-span-8">
              <div className="bg-card/70 dark:bg-card/60 rounded-3xl p-8 shadow-xl border border-border">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-foreground">
                      Achievements
                    </h3>
                    <p className="text-muted-foreground text-sm mt-1">
                      Unlock badges as you build your streak
                    </p>
                  </div>
                  <Award className="w-6 h-6 text-muted-foreground" />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {achievements.map((achievement) => {
                    const IconComponent = achievement.icon;
                    return (
                      <div
                        key={achievement.id}
                        className={`relative rounded-2xl p-6 text-center transition-all ${
                          achievement.unlocked
                            ? "bg-gradient-to-br from-blue-50/70 to-indigo-50/70 dark:from-blue-900/10 dark:to-indigo-900/10 border-2 border-blue-200 dark:border-blue-900/40"
                            : "bg-muted border-2 border-border opacity-80"
                        }`}
                      >
                        <div
                          className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${achievement.color} mb-3`}
                        >
                          <IconComponent className="w-7 h-7 text-white" />
                        </div>
                        <div className="font-bold text-foreground text-sm mb-1">
                          {achievement.title}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {achievement.desc}
                        </div>
                        {achievement.unlocked && (
                          <div className="absolute top-2 right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs">✓</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="relative group perspective-1000">
                <div
                  className="relative rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:-translate-y-1 mt-5"
                  style={{
                    transformStyle: "preserve-3d",
                    minHeight: "200px", 
                  }}
                >
                 
                  <div className="absolute inset-0">
                    <Image
                      src="/deva.jpg"
                      alt="Code background"
                      className="w-full h-full object-cover"
                      width={1200}
                      height={300}
                    />
                    {/* Subtle gradient overlay for text readability */}
                    <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-black/20 to-black/30"></div>
                  </div>

                  {/* Content */}
                  <div className="absolute z-10 p-10 text-white right-0 top-0 max-w-md text-right">
                    <div className="text-xl font-light leading-relaxed mb-4 italic drop-shadow-lg">
                      &quot;{todayQuote.text}&quot;
                    </div>
                    <div className="flex items-center justify-end">
                      <span className="text-sm text-gray-200 drop-shadow">
                        — {todayQuote.author}
                      </span>
                    </div>
                  </div>
                  {/* 3D Border Effect */}
                  <div className="absolute inset-0 rounded-2xl border border-white/10 pointer-events-none"></div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
              {/* Developer Quote Card */}

              {/* Streak Milestone */}
              <div className="bg-gradient-to-br from-blue-500 to-pink-500 rounded-2xl p-8 text-white shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <Flame className="w-10 h-10" />
                  <span className="text-sm bg-white/20 px-3 py-1 rounded-full">
                    Next Goal
                  </span>
                </div>
                <div className="text-4xl font-bold mb-2">30 Days</div>
                <div className="text-purple-100 mb-4">
                  Unlock &quot;Month Master&quot; Badge
                </div>
                <div className="w-full bg-white/20 rounded-full h-2">
                  <div
                    className="bg-white h-2 rounded-full"
                    style={{
                      width: `${Math.min(
                        (data.streak.streakCount / 30) * 100,
                        100
                      )}%`,
                    }}
                  ></div>
                </div>
                <div className="text-sm text-purple-100 mt-2">
                  {Math.max(30 - data.streak.streakCount, 0)} days to go!
                </div>
              </div>

              {/* Consistency Score */}
              <div className="bg-card/70 dark:bg-card/60 rounded-2xl p-8 shadow-xl border border-border">
                <div className="flex items-center justify-between mb-4">
                  <TrendingUp className="w-10 h-10 text-green-500" />
                  <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1 rounded-full font-semibold">
                    Excellent
                  </span>
                </div>
                <div className="text-4xl font-bold text-foreground mb-2">
                  {consistencyRate}%
                </div>
                <div className="text-muted-foreground mb-4">Consistency Rate</div>
                <p className="text-sm text-muted-foreground">
                  You&apos;ve been active {data.streak.streakCount} out of 25
                  days this month
                </p>
              </div>
            </div>
          </div>
        </div>

        {showShareModal && (
          <ShareModal
            streak={data.streak}
            userName={data.user.githubUsername}
            onClose={() => setShowShareModal(false)}
          />
        )}
      </div>
    </div>
  );
}
