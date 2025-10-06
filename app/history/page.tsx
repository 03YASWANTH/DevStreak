"use client";
import React, { useState, useEffect } from 'react';
import { Flame, Github, Calendar, TrendingUp, Filter, Download, Search, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { NavBar } from "@/components/Navbar";

interface DailyScoreBreakdown {
  commits?: number;
  pullRequests?: number;
  prs?: number;
  issues?: number;
  reviews?: number;
  discussions?: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

interface DailyScore {
  id: string;
  date: string;
  score: number;
  breakdown: DailyScoreBreakdown;
  createdAt: string;
}

interface HighestDay {
  date: string;
  score: number;
}

interface MonthActivity {
  month: string;
  totalScore: number;
  days: number;
}

interface DayOfWeekActivity {
  day: string;
  averageScore: number;
  activeDays: number;
}

interface Statistics {
  totalPoints: number;
  averageScore: number;
  totalDays: number;
  highestDay: HighestDay | null;
  currentStreak: number;
  longestStreak: number;
  activityByMonth: MonthActivity[];
  activityByDayOfWeek: DayOfWeekActivity[];
}

interface HistoryData {
  history: DailyScore[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
  statistics: Statistics;
}

export default function History() {
  const [searchTerm, setSearchTerm] = useState('');
  const [data, setData] = useState<HistoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const pageSize = 30;

  useEffect(() => {
    fetchHistory(currentPage * pageSize);
  }, [currentPage]);

  const fetchHistory = async (offset: number) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/history?limit=${pageSize}&offset=${offset}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch history data');
      }
      
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching history:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric'
    });
  };

  const handlePreviousPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (data?.pagination.hasMore) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Calculate total stats from breakdown
  const calculateTotalStats = () => {
    if (!data) return {
      totalScore: 0,
      totalCommits: 0,
      totalPRs: 0,
      totalIssues: 0,
      totalReviews: 0,
      totalDiscussions: 0,
    };

    return data.history.reduce((acc, day) => ({
      totalScore: acc.totalScore + day.score,
      totalCommits: acc.totalCommits + (day.breakdown.commits || 0),
      totalPRs: acc.totalPRs + (day.breakdown.prs || day.breakdown.pullRequests || 0),
      totalIssues: acc.totalIssues + (day.breakdown.issues || 0),
      totalReviews: acc.totalReviews + (day.breakdown.reviews || 0),
      totalDiscussions: acc.totalDiscussions + (day.breakdown.discussions || 0),
    }), {
      totalScore: 0,
      totalCommits: 0,
      totalPRs: 0,
      totalIssues: 0,
      totalReviews: 0,
      totalDiscussions: 0,
    });
  };

  // Filter history by search term
  const filteredHistory = data?.history.filter(day => 
    formatDate(day.date).toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const totalStats = calculateTotalStats();

  if (loading && !data) {
    return (
      <div className="min-h-screen w-full bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your history...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen w-full bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-destructive text-xl mb-2">⚠️</div>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-background relative overflow-hidden">
      <div
        className="absolute inset-0 z-0"
        style={{
          background: "transparent",
          backgroundImage: `radial-gradient(circle at top center, color-mix(in oklch, var(--primary) 30%, transparent), transparent 70%)`
        }}
      />
      
      <div className="relative z-10">
        <NavBar />
        
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-5xl font-bold text-foreground mb-3">Daily History</h1>
            <p className="text-xl text-muted-foreground">Your complete activity breakdown</p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            <div className="bg-card rounded-2xl p-5 shadow-lg border border-border">
              <div className="text-sm text-muted-foreground mb-1">Total Score</div>
              <div className="text-3xl font-bold text-foreground">{data?.statistics.totalPoints || 0}</div>
            </div>
            <div className="bg-card rounded-2xl p-5 shadow-lg border border-border">
              <div className="text-sm text-muted-foreground mb-1">Commits</div>
              <div className="text-3xl font-bold text-blue-600">{totalStats.totalCommits}</div>
            </div>
            <div className="bg-card rounded-2xl p-5 shadow-lg border border-border">
              <div className="text-sm text-muted-foreground mb-1">PRs</div>
              <div className="text-3xl font-bold text-green-600">{totalStats.totalPRs}</div>
            </div>
            <div className="bg-card rounded-2xl p-5 shadow-lg border border-border">
              <div className="text-sm text-muted-foreground mb-1">Issues</div>
              <div className="text-3xl font-bold text-purple-600">{totalStats.totalIssues}</div>
            </div>
            <div className="bg-card rounded-2xl p-5 shadow-lg border border-border">
              <div className="text-sm text-muted-foreground mb-1">Reviews</div>
              <div className="text-3xl font-bold text-orange-600">{totalStats.totalReviews}</div>
            </div>
            <div className="bg-card rounded-2xl p-5 shadow-lg border border-border">
              <div className="text-sm text-muted-foreground mb-1">Discussions</div>
              <div className="text-3xl font-bold text-pink-600">{totalStats.totalDiscussions}</div>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="flex items-center justify-between mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by date..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-card border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground placeholder:text-muted-foreground/70"
              />
            </div>
            <div className="flex items-center space-x-3 ml-4">
              <button className="px-4 py-3 bg-card border border-border rounded-xl hover:bg-muted transition-colors flex items-center space-x-2">
                <Filter className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium text-foreground">Filter</span>
              </button>
              <button className="px-4 py-3 bg-card border border-border rounded-xl hover:bg-muted transition-colors flex items-center space-x-2">
                <Download className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium text-foreground">Export</span>
              </button>
            </div>
          </div>

          {/* History Table */}
          <div className="bg-card rounded-3xl shadow-xl border border-border overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted border-b border-border">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Date</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-foreground">Score</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Breakdown</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredHistory.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="px-6 py-12 text-center text-muted-foreground">
                            No activity found for the selected period
                          </td>
                        </tr>
                      ) : (
                        filteredHistory.map((day) => (
                          <tr key={day.id} className="hover:bg-muted/50 transition-colors">
                            <td className="px-6 py-5">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                                  <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-300" />
                                </div>
                                <span className="font-medium text-foreground">{formatDate(day.date)}</span>
                              </div>
                            </td>
                            <td className="px-6 py-5 text-center">
                              <span className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl font-bold text-lg shadow-lg shadow-blue-500/30">
                                {day.score}
                              </span>
                            </td>
                            <td className="px-6 py-5">
                              <div className="flex flex-wrap gap-2">
                                {(day.breakdown.commits || 0) > 0 && (
                                  <span className="inline-flex items-center px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium">
                                    <span className="w-2 h-2 bg-blue-500 dark:bg-blue-400 rounded-full mr-2"></span>
                                    commits: {day.breakdown.commits}
                                  </span>
                                )}
                                {((day.breakdown.prs || day.breakdown.pullRequests) || 0) > 0 && (
                                  <span className="inline-flex items-center px-3 py-1.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg text-sm font-medium">
                                    <span className="w-2 h-2 bg-green-500 dark:bg-green-400 rounded-full mr-2"></span>
                                    PRs: {day.breakdown.prs || day.breakdown.pullRequests}
                                  </span>
                                )}
                                {(day.breakdown.issues || 0) > 0 && (
                                  <span className="inline-flex items-center px-3 py-1.5 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-lg text-sm font-medium">
                                    <span className="w-2 h-2 bg-purple-500 dark:bg-purple-400 rounded-full mr-2"></span>
                                    issues: {day.breakdown.issues}
                                  </span>
                                )}
                                {(day.breakdown.reviews || 0) > 0 && (
                                  <span className="inline-flex items-center px-3 py-1.5 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 rounded-lg text-sm font-medium">
                                    <span className="w-2 h-2 bg-orange-500 dark:bg-orange-400 rounded-full mr-2"></span>
                                    reviews: {day.breakdown.reviews}
                                  </span>
                                )}
                                {(day.breakdown.discussions || 0) > 0 && (
                                  <span className="inline-flex items-center px-3 py-1.5 bg-pink-50 dark:bg-pink-900/20 text-pink-700 dark:text-pink-300 rounded-lg text-sm font-medium">
                                    <span className="w-2 h-2 bg-pink-500 dark:bg-pink-400 rounded-full mr-2"></span>
                                    discussions: {day.breakdown.discussions}
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer */}
                <div className="bg-muted px-6 py-4 border-t border-border">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      Showing <span className="font-semibold text-foreground">
                        {(data?.pagination.offset ?? 0) + 1}
                      </span> to <span className="font-semibold text-foreground">
                        {Math.min((data?.pagination.offset ?? 0) + pageSize, data?.pagination.total || 0)}
                      </span> of <span className="font-semibold text-foreground">
                        {data?.pagination.total || 0}
                      </span> days
                    </p>
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={handlePreviousPage}
                        disabled={currentPage === 0}
                        className="px-4 py-2 bg-card border border-border rounded-lg hover:bg-muted transition-colors text-sm font-medium text-foreground disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Previous</span>
                      </button>
                      <button 
                        onClick={handleNextPage}
                        disabled={!data?.pagination.hasMore}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Additional Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className="bg-card rounded-3xl p-8 shadow-xl border border-border">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-foreground">Activity Trend</h3>
                <TrendingUp className="w-6 h-6 text-green-500" />
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Average Score</span>
                  <span className="text-2xl font-bold text-foreground">
                    {data?.statistics.averageScore || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Highest Score</span>
                  <span className="text-2xl font-bold text-green-600">
                    {data?.statistics.highestDay?.score || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Most Active Day</span>
                  <span className="text-lg font-bold text-blue-600">
                    {data?.statistics.highestDay ? formatDate(data.statistics.highestDay.date) : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <span className="text-muted-foreground">Current Streak</span>
                  <span className="text-2xl font-bold text-orange-600 flex items-center">
                    <Flame className="w-6 h-6 mr-1" />
                    {data?.statistics.currentStreak || 0}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-8 shadow-xl text-white">
              <div className="flex items-center space-x-3 mb-6">
                <Github className="w-8 h-8" />
                <h3 className="text-xl font-bold">Contribution Stats</h3>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="text-4xl font-bold mb-1">{totalStats.totalCommits}</div>
                  <div className="text-blue-100 text-sm">Total Commits</div>
                </div>
                <div>
                  <div className="text-4xl font-bold mb-1">{totalStats.totalPRs}</div>
                  <div className="text-blue-100 text-sm">Pull Requests</div>
                </div>
                <div>
                  <div className="text-4xl font-bold mb-1">{totalStats.totalReviews}</div>
                  <div className="text-blue-100 text-sm">Code Reviews</div>
                </div>
                <div>
                  <div className="text-4xl font-bold mb-1">{totalStats.totalIssues}</div>
                  <div className="text-blue-100 text-sm">Issues Created</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}