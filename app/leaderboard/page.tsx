"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Flame, Trophy, Medal, Award, Github } from "lucide-react";
import { NavBar } from "@/components/Navbar";


interface LeaderboardUser {
  rank: number;
  name: string;
  githubname: string;
  streak: number;
  score: number;
  userId?: string;
  isCurrentUser?: boolean;
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
    },
  },
};

const slideInVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.3,
    },
  },
};

const getRankIcon = (rank: number) => {
  switch (rank) {
    case 1:
      return { icon: Trophy, color: "text-yellow-400", bgColor: "bg-yellow-50 dark:bg-yellow-900/20" };
    case 2:
      return { icon: Medal, color: "text-muted-foreground", bgColor: "bg-muted dark:bg-muted/20" };
    case 3:
      return { icon: Medal, color: "text-orange-400", bgColor: "bg-orange-50 dark:bg-orange-900/20" };
    default:
      return { icon: Award, color: "text-blue-500", bgColor: "" };
  }
};

export default function Leaderboard() {
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch("/api/leaderboard");
      const data = await response.json();
      setLeaderboardData(data);
    } catch (err) {
      setError("Failed to load leaderboard data");
      console.error("Error fetching leaderboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGithubClick = (username: string) => {
    window.open(`https://github.com/${username}`, "_blank", "noopener,noreferrer");
  };

  if (error) {
    return (
      <motion.div variants={itemVariants} initial="hidden" animate="visible">
        <Card className="p-8 border-border">
          <div className="text-center py-12">
            <p className="text-red-500 dark:text-red-400">{error}</p>
            <button
              onClick={fetchLeaderboard}
              className="mt-4 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
            >
              Retry
            </button>
          </div>
        </Card>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <NavBar />
      <motion.div 
        variants={itemVariants} 
        initial="hidden" 
        animate="visible" 
        className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
      >
        <div>
          <div className="mb-6 sm:mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Leaderboard</h2>
            <p className="text-sm sm:text-base text-muted-foreground">Top performers ranked by their coding streaks and scores</p>
          </div>

          <div className="space-y-2 sm:space-y-3">
            {leaderboardData.map((user, index) => {
              const { icon: RankIcon, color, bgColor } = getRankIcon(user.rank);
              
              return (
                <motion.div
                  key={user.userId || index}
                  variants={slideInVariants}
                  initial="hidden"
                  animate="visible"
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  className={`rounded-xl transition-all duration-200 ${
                    user.isCurrentUser
                      ? "bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-300 dark:border-blue-600"
                      : user.rank <= 3
                      ? `${bgColor} border-2 border-${color.split('-')[1]}-200 dark:border-${color.split('-')[1]}-800`
                      : "bg-card/60 hover:bg-card/80 border border-border"
                  }`}
                >
                  {/* Mobile Layout (< 640px) */}
                  <div className="sm:hidden p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <RankIcon className={`h-6 w-6 ${color}`} />
                          {user.rank <= 3 && (
                            <div className="absolute -bottom-1 -right-1 bg-white dark:bg-gray-900 rounded-full px-1.5 py-0.5 text-xs font-bold border border-gray-200 dark:border-gray-700">
                              {user.rank}
                            </div>
                          )}
                        </div>
                        {user.rank > 3 && (
                          <span className="font-bold text-lg text-foreground">
                            #{user.rank}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex gap-3">
                        <div className="text-right">
                          <div className="flex items-center gap-1.5 justify-end">
                            <Flame className="h-4 w-4 text-orange-500" />
                            <span className="font-bold text-lg text-foreground">
                              {user.streak}
                            </span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            streak
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="font-bold text-lg text-foreground">
                            {user.score.toLocaleString()}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            points
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="ml-9">
                      <div className="font-semibold text-base text-foreground mb-1">
                        {user.name}
                      </div>
                      <button
                        onClick={() => handleGithubClick(user.githubname)}
                        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors group"
                      >
                        <Github className="h-3.5 w-3.5 group-hover:text-purple-500" />
                        <span className="group-hover:underline">@{user.githubname}</span>
                      </button>
                    </div>
                  </div>

                  {/* Desktop Layout (>= 640px) */}
                  <div className="hidden sm:flex items-center justify-between p-4 md:p-5">
                    <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
                      <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
                        <div className="relative">
                          <RankIcon className={`h-6 w-6 md:h-7 md:w-7 ${color}`} />
                          {user.rank <= 3 && (
                            <div className="absolute -bottom-1 -right-1 bg-white dark:bg-gray-900 rounded-full px-1.5 py-0.5 text-xs font-bold border border-gray-200 dark:border-gray-700">
                              {user.rank}
                            </div>
                          )}
                        </div>
                        {user.rank > 3 && (
                          <span className="font-bold text-lg md:text-xl text-foreground w-6 md:w-8">
                            #{user.rank}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-base md:text-lg text-foreground truncate">
                          {user.name}
                        </div>
                        <button
                          onClick={() => handleGithubClick(user.githubname)}
                          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors group"
                        >
                          <Github className="h-3.5 w-3.5 flex-shrink-0 group-hover:text-purple-500" />
                          <span className="group-hover:underline truncate">@{user.githubname}</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 md:gap-6 flex-shrink-0">
                      <div className="text-right">
                        <div className="flex items-center gap-1.5 md:gap-2 justify-end">
                          <Flame className="h-4 w-4 md:h-5 md:w-5 text-orange-500" />
                          <span className="font-bold text-xl md:text-2xl text-foreground">
                            {user.streak}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground whitespace-nowrap">
                          day streak
                        </div>
                      </div>

                      <div className="text-right min-w-[60px] md:min-w-[80px]">
                        <div className="font-bold text-xl md:text-2xl text-foreground">
                          {user.score.toLocaleString()}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          points
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
}