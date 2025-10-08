import { PrismaClient } from "@prisma/client";
import { graphql } from "@octokit/graphql";

const prisma = new PrismaClient();

export interface GitHubData {
  commits: number;
  prsOpened: number;
  prsMerged: number;
  issuesOpened: number;
  codeReviews: number;
}

export interface ScoreBreakdown {
  commits: number;
  prsOpened: number;
  prsMerged: number;
  issuesOpened: number;
  codeReviews: number;
  commitScore: number;
  prOpenedScore: number;
  prMergedScore: number;
  issueScore: number;
  reviewScore: number;
  totalScore: number;
  [key: string]: number;
}

interface PullRequestNode {
  occurredAt: string;
  pullRequest: {
    title: string;
    state: string;
    merged: boolean;
    mergedAt: string | null;
    createdAt: string;
  };
}

interface IssueNode {
  occurredAt: string;
  issue: {
    title: string;
    createdAt: string;
  };
}

interface GitHubQueryResult {
  viewer: {
    login: string;
    contributionsCollection: {
      totalCommitContributions: number;
      totalPullRequestContributions: number;
      totalIssueContributions: number;
      totalPullRequestReviewContributions: number;
      commitContributionsByRepository: Array<{
        contributions: {
          totalCount: number;
          nodes: Array<{
            occurredAt: string;
            commitCount: number;
          }>;
        };
        repository: {
          name: string;
          owner: {
            login: string;
          };
        };
      }>;
      pullRequestContributions: {
        totalCount: number;
        nodes: PullRequestNode[];
      };
      issueContributions: {
        totalCount: number;
        nodes: IssueNode[];
      };
      pullRequestReviewContributions: {
        totalCount: number;
        nodes: Array<{
          occurredAt: string;
          pullRequest: {
            title: string;
          };
        }>;
      };
    };
  };
}

// Helper function to get IST date at midnight
function getISTDateAtMidnight(date: Date = new Date()): Date {
  // Convert to IST (UTC+5:30)
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istTime = new Date(date.getTime() + istOffset);
  
  // Set to midnight IST
  const year = istTime.getUTCFullYear();
  const month = istTime.getUTCMonth();
  const day = istTime.getUTCDate();
  
  // Create date at midnight IST (stored as UTC)
  return new Date(Date.UTC(year, month, day, 0, 0, 0, 0) - istOffset);
}

// Helper function to get UTC date range for today in IST
function getISTDayInUTC(): { start: Date; end: Date } {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  
  // Get current time in IST
  const istNow = new Date(now.getTime() + istOffset);
  
  // Get today's date in IST
  const year = istNow.getUTCFullYear();
  const month = istNow.getUTCMonth();
  const day = istNow.getUTCDate();
  
  // Create IST midnight boundaries in UTC
  const istMidnightStart = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
  const istMidnightEnd = new Date(Date.UTC(year, month, day, 23, 59, 59, 999));
  
  // Convert to UTC (subtract IST offset)
  const utcStart = new Date(istMidnightStart.getTime() - istOffset);
  const utcEnd = new Date(istMidnightEnd.getTime() - istOffset);
  
  return { start: utcStart, end: utcEnd };
}

// Fetch GitHub activity for a specific user
export async function fetchGitHubData(
  accessToken: string
): Promise<GitHubData> {
  const graphqlWithAuth = graphql.defaults({
    headers: {
      authorization: `token ${accessToken}`,
    },
  });

  // Get today's date range in UTC (covering IST today)
  const { start: todayStart, end: todayEnd } = getISTDayInUTC();
  const todayStartISO = todayStart.toISOString();
  const todayEndISO = todayEnd.toISOString();

  try {
    const query = `
      query($from: DateTime!, $to: DateTime!) {
        viewer {
          login
          contributionsCollection(from: $from, to: $to) {
            totalCommitContributions
            totalPullRequestContributions
            totalIssueContributions
            totalPullRequestReviewContributions
            commitContributionsByRepository {
              contributions(first: 100) {
                totalCount
                nodes {
                  occurredAt
                  commitCount
                }
              }
              repository {
                name
                owner {
                  login
                }
              }
            }
            pullRequestContributions(first: 100) {
              totalCount
              nodes {
                occurredAt
                pullRequest {
                  title
                  state
                  merged
                  mergedAt
                  createdAt
                }
              }
            }
            issueContributions(first: 100) {
              totalCount
              nodes {
                occurredAt
                issue {
                  title
                  createdAt
                }
              }
            }
            pullRequestReviewContributions(first: 100) {
              totalCount
              nodes {
                occurredAt
                pullRequest {
                  title
                }
              }
            }
          }
        }
      }
    `;

    const result: GitHubQueryResult = await graphqlWithAuth(query, {
      from: todayStartISO,
      to: todayEndISO,
    });

    const contributions = result.viewer.contributionsCollection;

    let commits = 0;
    for (const repo of contributions.commitContributionsByRepository) {
      for (const contribution of repo.contributions.nodes) {
        commits += contribution.commitCount;
      }
    }

    const prsOpened = contributions.pullRequestContributions.nodes.filter(
      (pr: PullRequestNode) => {
        const createdAt = new Date(pr.pullRequest.createdAt);
        return createdAt >= todayStart && createdAt <= todayEnd;
      }
    ).length;

    const prsMerged = contributions.pullRequestContributions.nodes.filter(
      (pr: PullRequestNode) => {
        if (!pr.pullRequest.merged || !pr.pullRequest.mergedAt) return false;
        const mergedAt = new Date(pr.pullRequest.mergedAt);
        return mergedAt >= todayStart && mergedAt <= todayEnd;
      }
    ).length;

    const issuesOpened = contributions.issueContributions.nodes.filter(
      (issue: IssueNode) => {
        const createdAt = new Date(issue.issue.createdAt);
        return createdAt >= todayStart && createdAt <= todayEnd;
      }
    ).length;

    const codeReviews = contributions.pullRequestReviewContributions.totalCount;

    return { commits, prsOpened, prsMerged, issuesOpened, codeReviews };
  } catch (error) {
    console.error("Error fetching GitHub data:", error);
    return {
      commits: 0,
      prsOpened: 0,
      prsMerged: 0,
      issuesOpened: 0,
      codeReviews: 0,
    };
  }
}

// Calculate score based on activity
export function calculateScore(githubData: GitHubData): ScoreBreakdown {
  const commitScore = githubData.commits * 0.5;
  const prOpenedScore = githubData.prsOpened * 2;
  const prMergedScore = githubData.prsMerged * 5;
  const issueScore = githubData.issuesOpened * 1;
  const reviewScore = githubData.codeReviews * 3;

  const totalScore =
    commitScore + prOpenedScore + prMergedScore + issueScore + reviewScore;

  return {
    commits: githubData.commits,
    prsOpened: githubData.prsOpened,
    prsMerged: githubData.prsMerged,
    issuesOpened: githubData.issuesOpened,
    codeReviews: githubData.codeReviews,
    commitScore,
    prOpenedScore,
    prMergedScore,
    issueScore,
    reviewScore,
    totalScore,
  };
}

// Update or create daily score for today
export async function updateDailyScore(userId: string, breakdown: ScoreBreakdown) {
  // Get today's date at midnight in IST
  const today = getISTDateAtMidnight();

  console.log(`Upserting score for user ${userId} on date: ${today.toISOString()}`);

  return await prisma.dailyScore.upsert({
    where: {
      userId_date: {
        userId,
        date: today,
      },
    },
    update: {
      score: Math.round(breakdown.totalScore),
      breakdown: breakdown,
      updatedAt: new Date(),
    },
    create: {
      userId,
      date: today,
      score: breakdown.totalScore,
      breakdown: breakdown,
    },
  });
}

// Update user's streak activity - NOW HANDLES REAL-TIME STREAK UPDATES
export async function updateUserStreak(userId: string, currentScore: number) {
  const today = getISTDateAtMidnight();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  // Get existing streak
  const existingStreak = await prisma.streak.findUnique({
    where: { userId },
  });

  // Calculate cumulative score
  const cumulativeScore = existingStreak
    ? existingStreak.currentScore + Math.round(currentScore)
    : Math.round(currentScore);

  // Check if user has activity today (score > 0)
  const hasActivityToday = Math.round(currentScore) > 0;

  let newStreakCount = existingStreak?.streakCount || 0;
  let newBestDays = existingStreak?.bestDays || 0;

  // Only update streak if user has activity AND streak hasn't been set today
  if (hasActivityToday) {
    // Check yesterday's score to determine if streak continues
    const yesterdayScore = await prisma.dailyScore.findUnique({
      where: {
        userId_date: {
          userId,
          date: yesterday,
        },
      },
    });

    // Get today's score to check if we already processed streak today
    const todayScore = await prisma.dailyScore.findUnique({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
    });

    // Only update streak if:
    // 1. This is the first activity of the day (todayScore doesn't exist or was 0)
    // 2. OR we're in the cron job and need to finalize
    const shouldUpdateStreak = !existingStreak?.streakCount || 
                               (existingStreak.streakCount === 0) ||
                               (!todayScore || todayScore.score === 0);

    if (shouldUpdateStreak) {
      if (yesterdayScore && yesterdayScore.score > 0 && existingStreak && existingStreak.streakCount > 0) {
        // Continue existing streak
        newStreakCount = existingStreak.streakCount + 1;
        console.log(`✅ User ${userId}: Streak continued (${newStreakCount} days)`);
      } else {
        // Start new streak
        newStreakCount = 1;
        console.log(`🆕 User ${userId}: New streak started`);
      }

      // Update best days
      newBestDays = Math.max(newStreakCount, existingStreak?.bestDays || 0);
    } else {
      // Keep existing streak count (already set today)
      newStreakCount = existingStreak?.streakCount || 0;
      newBestDays = existingStreak?.bestDays || 0;
      console.log(`📊 User ${userId}: Updating score, keeping streak at ${newStreakCount} days`);
    }
  }

  return await prisma.streak.upsert({
    where: { userId },
    update: {
      currentScore: cumulativeScore,
      streakCount: newStreakCount,
      bestDays: newBestDays,
      lastActive: today,
      updatedAt: new Date(),
    },
    create: {
      userId,
      currentScore: Math.round(currentScore),
      streakCount: newStreakCount,
      bestDays: newBestDays,
      lastActive: today,
    },
  });
}

// Fetch and update scores for all users
export async function fetchAllUsersData() {
  console.log("🔄 Starting to fetch GitHub data for all users...");

  const users = await prisma.user.findMany({
    where: {
      githubAcessToken: {
        not: null,
      },
    },
    select: {
      id: true,
      email: true,
      githubAcessToken: true,
    },
  });

  let successCount = 0;
  let failCount = 0;

  for (const user of users) {
    try {
      if (!user.githubAcessToken) continue;

      console.log(`Fetching data for user: ${user.email}`);

      const githubData = await fetchGitHubData(user.githubAcessToken);
      const breakdown = calculateScore(githubData);

      await updateDailyScore(user.id, breakdown);
      await updateUserStreak(user.id, breakdown.totalScore);

      successCount++;
      console.log(
        `✅ Updated data for ${user.email} - Score: ${breakdown.totalScore}`
      );
    } catch (error) {
      failCount++;
      console.error(`❌ Failed to fetch data for ${user.email}:`, error);
    }
  }

  console.log(
    `\n📊 Data Fetch Summary: ${successCount} succeeded, ${failCount} failed out of ${users.length} total users\n`
  );

  return { successCount, failCount, totalUsers: users.length };
}

// Validate streaks for all users - RUNS AT END OF DAY
export async function validateDailyStreaks() {
  console.log("🔍 Starting daily streak validation...");

  const today = getISTDateAtMidnight();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  console.log(`Today (IST): ${today.toISOString()}`);
  console.log(`Yesterday (IST): ${yesterday.toISOString()}`);

  const allStreaks = await prisma.streak.findMany();

  let maintainedCount = 0;
  let brokenCount = 0;
  let alreadySetCount = 0;

  for (const userStreak of allStreaks) {
    try {
      const todayScore = await prisma.dailyScore.findUnique({
        where: {
          userId_date: {
            userId: userStreak.userId,
            date: today,
          },
        },
      });

      const yesterdayScore = await prisma.dailyScore.findUnique({
        where: {
          userId_date: {
            userId: userStreak.userId,
            date: yesterday,
          },
        },
      });

      // If user has activity today and streak already set (> 0), don't change it
      if (todayScore && todayScore.score > 0 && userStreak.streakCount > 0) {
        alreadySetCount++;
        await prisma.streak.update({
          where: { userId: userStreak.userId },
          data: {
            streakCount: userStreak.streakCount+1,
            currentScore: 0,
            updatedAt: new Date(),
          },
        });
        console.log(
          `✅ User ${userStreak.userId}: Streak already set (${userStreak.streakCount} days) - keeping it`
        );
        continue;
      }

      // If user has no activity today, break the streak
      if (!todayScore || todayScore.score === 0) {
        if (userStreak.streakCount > 0) {
          brokenCount++;
          console.log(
            `❌ User ${userStreak.userId}: Streak broken (was ${userStreak.streakCount} days)`
          );
        }

        await prisma.streak.update({
          where: { userId: userStreak.userId },
          data: {
            streakCount: 0,
            currentScore: 0,
            updatedAt: new Date(),
          },
        });
      } else {
        // User has activity but streak not set yet (edge case)
        let newStreakCount = 1;
        if (yesterdayScore && yesterdayScore.score > 0 && userStreak.streakCount > 0) {
          newStreakCount = userStreak.streakCount + 1;
          maintainedCount++;
        }

        const newBestDays = Math.max(newStreakCount, userStreak.bestDays || 0);

        await prisma.streak.update({
          where: { userId: userStreak.userId },
          data: {
            streakCount: newStreakCount,
            bestDays: newBestDays,
            updatedAt: new Date(),
          },
        });

        console.log(
          `🔧 User ${userStreak.userId}: Streak finalized at end of day (${newStreakCount} days)`
        );
      }
    } catch (error) {
      console.error(
        `Error validating streak for user ${userStreak.userId}:`,
        error
      );
    }
  }

  console.log(`\n📊 Streak Validation Summary:`);
  console.log(`   ✅ Already Set (Kept): ${alreadySetCount}`);
  console.log(`   🔧 Finalized: ${maintainedCount}`);
  console.log(`   ❌ Broken: ${brokenCount}`);
  console.log(`   📝 Total Processed: ${allStreaks.length}\n`);

  return {
    alreadySetCount,
    finalizedCount: maintainedCount,
    brokenCount,
    totalProcessed: allStreaks.length,
  };
}

export { prisma };