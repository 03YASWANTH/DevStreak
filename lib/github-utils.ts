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

// Get IST midnight for a given date (stored as IST)
function getISTMidnight(date: Date = new Date()): Date {
  const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30
  const istTime = new Date(date.getTime() + istOffset);
  
  const year = istTime.getUTCFullYear();
  const month = istTime.getUTCMonth();
  const day = istTime.getUTCDate();
  
  // Create midnight IST as a regular Date object
  return new Date(year, month, day, 0, 0, 0, 0);
}

// Get IST date range for today (for GitHub API query)
function getTodayISTRange(): { start: string; end: string } {
  const now = new Date();

  // IST offset (UTC+5:30)
  const istOffset = 5.5 * 60 * 60 * 1000;

  // Convert current UTC time → IST
  const istNow = new Date(now.getTime() + istOffset);

  const year = istNow.getUTCFullYear();
  const month = istNow.getUTCMonth();
  const day = istNow.getUTCDate();

  // Create start and end times in IST
  const istStart = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
  const istEnd = new Date(Date.UTC(year, month, day, 23, 59, 59, 999));

  // Return as ISO strings with IST timezone
  return {
    start: istStart.toISOString().replace("Z", "+05:30"),
    end: istEnd.toISOString().replace("Z", "+05:30"),
  };
}

console.log(getTodayISTRange());


// Fetch GitHub activity for today (IST)
export async function fetchGitHubData(
  accessToken: string
): Promise<GitHubData> {
  const graphqlWithAuth = graphql.defaults({
    headers: {
      authorization: `token ${accessToken}`,
    },
  });

  const { start: todayStart, end: todayEnd } = getTodayISTRange();
  const todayStartISO = todayStart;
  const todayEndISO = todayEnd;
  
  console.log(`Fetching GitHub data from ${todayStartISO} to ${todayEndISO}`);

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

    const commits = contributions.totalCommitContributions;

    const prsOpened = contributions.pullRequestContributions.nodes.filter(
      (pr: PullRequestNode) => {
        const createdAt = new Date(pr.pullRequest.createdAt);
        return createdAt >= new Date(todayStart) && createdAt <= new Date(todayEnd);
      }
    ).length;

    const prsMerged = contributions.pullRequestContributions.nodes.filter(
      (pr: PullRequestNode) => {
        if (!pr.pullRequest.merged || !pr.pullRequest.mergedAt) return false;
        const mergedAt = new Date(pr.pullRequest.mergedAt);
        return mergedAt >= new Date(todayStart) && mergedAt <= new Date(todayEnd);
      }
    ).length;

    const issuesOpened = contributions.issueContributions.nodes.filter(
      (issue: IssueNode) => {
        const createdAt = new Date(issue.issue.createdAt);
        return createdAt >= new Date(todayStart) && createdAt <= new Date(todayEnd);
      }
    ).length;

    const codeReviews = contributions.pullRequestReviewContributions.totalCount;

    console.log(`📊 GitHub Activity: ${commits} commits, ${prsOpened} PRs opened, ${prsMerged} PRs merged, ${issuesOpened} issues, ${codeReviews} reviews`);

    return { commits, prsOpened, prsMerged, issuesOpened, codeReviews };
  } catch (error) {
    console.error("Error fetching GitHub data:", error);
    return { commits: 0, prsOpened: 0, prsMerged: 0, issuesOpened: 0, codeReviews: 0 };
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

// Normalize score to 1-decimal precision
function normalizeScore(value: number): number {
  return Math.round(value * 10) / 10;
}

// Update or create daily score for today (ALWAYS OVERRIDE)
export async function updateDailyScore(userId: string, breakdown: ScoreBreakdown) {
  const today = getISTMidnight();
  const newScore = normalizeScore(breakdown.totalScore);

  console.log(`📝 Updating daily score for user ${userId} on ${today.toISOString()}: ${newScore}`);

  return await prisma.dailyScore.upsert({
    where: {
      userId_date: {
        userId,
        date: today,
      },
    },
    update: {
      score: newScore, // OVERRIDE, not add
      breakdown: breakdown,
      updatedAt: new Date(),
    },
    create: {
      userId,
      date: today,
      score: newScore,
      breakdown: breakdown,
    },
  });
}

// Calculate current score (sum of all daily scores during active streak)
async function calculateCurrentScore(userId: string): Promise<number> {
  const userStreak = await prisma.streak.findUnique({
    where: { userId },
    select: { streakCount: true, lastActive: true },
  });

  if (!userStreak || userStreak.streakCount === 0) {
    return 0;
  }

  // Get all daily scores from the streak period
  const streakStartDate = new Date(userStreak.lastActive!);
  streakStartDate.setDate(streakStartDate.getDate() - userStreak.streakCount + 1);

  const dailyScores = await prisma.dailyScore.findMany({
    where: {
      userId,
      date: {
        gte: streakStartDate,
        lte: userStreak.lastActive!,
      },
    },
    select: { score: true },
  });

  const total = dailyScores.reduce((sum, ds) => sum + ds.score, 0);
  return normalizeScore(total);
}

// Update user's streak (REAL-TIME on user login)
export async function updateUserStreak(userId: string) {
  const today = getISTMidnight();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  console.log(`🔄 Checking streak for user ${userId}`);

  // Get today's score
  const todayScore = await prisma.dailyScore.findUnique({
    where: {
      userId_date: {
        userId,
        date: today,
      },
    },
  });

  // If no activity today or score is 0, don't update streak (they might work later)
  if (!todayScore || todayScore.score === 0) {
    console.log(`⏳ User ${userId}: No activity yet, not updating streak`);
    return null;
  }

  // Get existing streak
  const existingStreak = await prisma.streak.findUnique({
    where: { userId },
  });

  // Check if streak already updated today
  const streakAlreadyUpdatedToday = existingStreak?.lastActive &&
    existingStreak.lastActive.getTime() === today.getTime();

  if (streakAlreadyUpdatedToday) {
    // Streak already updated, just recalculate current score
    const currentScore = await calculateCurrentScore(userId);
    
    await prisma.streak.update({
      where: { userId },
      data: {
        currentScore,
        updatedAt: new Date(),
      },
    });

    console.log(`📊 User ${userId}: Score updated, streak unchanged (${existingStreak.streakCount} days)`);
    return existingStreak;
  }

  // First activity of the day - update streak
  const yesterdayScore = await prisma.dailyScore.findUnique({
    where: {
      userId_date: {
        userId,
        date: yesterday,
      },
    },
  });

  let newStreakCount = 1;

  // Check if continuing an existing streak
  if (yesterdayScore && yesterdayScore.score > 0 && existingStreak && existingStreak.streakCount > 0) {
    newStreakCount = existingStreak.streakCount + 1;
    console.log(`✅ User ${userId}: Streak continued (${newStreakCount} days)`);
  } else {
    console.log(`🆕 User ${userId}: New streak started`);
  }

  const newBestDays = Math.max(newStreakCount, existingStreak?.bestDays || 0);
  const currentScore = await calculateCurrentScore(userId);

  return await prisma.streak.upsert({
    where: { userId },
    update: {
      currentScore,
      streakCount: newStreakCount,
      bestDays: newBestDays,
      lastActive: today,
      updatedAt: new Date(),
    },
    create: {
      userId,
      currentScore,
      streakCount: newStreakCount,
      bestDays: newBestDays,
      lastActive: today,
    },
  });
}

// Fetch and update scores for all users (EOD CRON JOB at 11:59 PM IST)
export async function fetchAllUsersData() {
  console.log("🕛 EOD CRON: Fetching GitHub data for all users...");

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

  const today = getISTMidnight();
  let successCount = 0;
  let failCount = 0;

  for (const user of users) {
    try {
      if (!user.githubAcessToken) continue;

      console.log(`\n👤 Processing user: ${user.email}`);

      // Fetch GitHub data
      const githubData = await fetchGitHubData(user.githubAcessToken);
      const breakdown = calculateScore(githubData);

      // Update daily score (OVERRIDE)
      await updateDailyScore(user.id, breakdown);

      // Check if streak needs to be updated
      const existingStreak = await prisma.streak.findUnique({
        where: { userId: user.id },
      });

      const streakAlreadyUpdatedToday = existingStreak?.lastActive &&
        existingStreak.lastActive.getTime() === today.getTime();

      if (breakdown.totalScore > 0) {
        if (!streakAlreadyUpdatedToday) {
          // Streak not yet updated today, update it now
          const yesterday = new Date(today);
          yesterday.setDate(yesterday.getDate() - 1);

          const yesterdayScore = await prisma.dailyScore.findUnique({
            where: {
              userId_date: {
                userId: user.id,
                date: yesterday,
              },
            },
          });

          let newStreakCount = 1;
          if (yesterdayScore && yesterdayScore.score > 0 && existingStreak && existingStreak.streakCount > 0) {
            newStreakCount = existingStreak.streakCount + 1;
            console.log(`✅ EOD: Streak increased to ${newStreakCount} days`);
          } else {
            console.log(`🆕 EOD: New streak started`);
          }

          const newBestDays = Math.max(newStreakCount, existingStreak?.bestDays || 0);
          const currentScore = await calculateCurrentScore(user.id);

          await prisma.streak.upsert({
            where: { userId: user.id },
            update: {
              currentScore,
              streakCount: newStreakCount,
              bestDays: newBestDays,
              lastActive: today,
              updatedAt: new Date(),
            },
            create: {
              userId: user.id,
              currentScore,
              streakCount: newStreakCount,
              bestDays: newBestDays,
              lastActive: today,
            },
          });
        } else {
          // Streak already updated, just recalculate current score
          const currentScore = await calculateCurrentScore(user.id);
          await prisma.streak.update({
            where: { userId: user.id },
            data: {
              currentScore,
              updatedAt: new Date(),
            },
          });
          console.log(`📊 EOD: Score updated, streak unchanged (${existingStreak.streakCount} days)`);
        }
      } else {
        // No activity for the day - BREAK STREAK
        if (existingStreak && existingStreak.streakCount > 0) {
          console.log(`❌ EOD: Streak broken (was ${existingStreak.streakCount} days)`);
        }

        await prisma.streak.upsert({
          where: { userId: user.id },
          update: {
            streakCount: 0,
            currentScore: 0,
            updatedAt: new Date(),
          },
          create: {
            userId: user.id,
            currentScore: 0,
            streakCount: 0,
            bestDays: existingStreak?.bestDays || 0,
            lastActive: today,
          },
        });
      }

      successCount++;
      console.log(`✅ Completed for ${user.email} - Score: ${breakdown.totalScore}`);
    } catch (error) {
      failCount++;
      console.error(`❌ Failed for ${user.email}:`, error);
    }
  }

  console.log(
    `\n📊 EOD Summary: ${successCount} succeeded, ${failCount} failed out of ${users.length} total users\n`
  );

  return { successCount, failCount, totalUsers: users.length };
}

export { prisma };