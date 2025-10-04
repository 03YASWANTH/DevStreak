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

export interface GitHubData {
  commits: number;
  prsOpened: number;
  prsMerged: number;
  issuesOpened: number;
  codeReviews: number;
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

  const now = new Date();
  const todayStart = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      0,
      0,
      0,
      0
    )
  );
  const todayEnd = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      23,
      59,
      59,
      999
    )
  );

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
  const today = new Date();
  today.setHours(0, 0, 0, 0);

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
      score: Math.round(breakdown.totalScore),
     breakdown: breakdown,
    },
  });
}

// Update user's streak activity
export async function updateUserStreak(userId: string, currentScore: number) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get existing streak to add to current score
  const existingStreak = await prisma.streak.findUnique({
    where: { userId },
  });

  // Calculate cumulative score
  const cumulativeScore = existingStreak
    ? existingStreak.currentScore + Math.round(currentScore)
    : Math.round(currentScore);

  return await prisma.streak.upsert({
    where: { userId },
    update: {
      currentScore: cumulativeScore, // Changed: now cumulative
      lastActive: today,
      updatedAt: new Date(),
    },
    create: {
      userId,
      currentScore: Math.round(currentScore),
      streakCount: 0,
      bestDays: 0,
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

// Validate streaks for all users
export async function validateDailyStreaks() {
  console.log("🔍 Starting daily streak validation...");

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const allStreaks = await prisma.streak.findMany();

  let maintainedCount = 0;
  let brokenCount = 0;
  let newStreaksCount = 0;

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

      let newStreakCount = 0;
      let newBestDays = userStreak.bestDays || 0;

      if (todayScore && todayScore.score > 0) {
        if (
          yesterdayScore &&
          yesterdayScore.score > 0 &&
          userStreak.streakCount > 0
        ) {
          newStreakCount = userStreak.streakCount + 1;
          maintainedCount++;
          console.log(
            `✅ User ${userStreak.userId}: Streak continued (${newStreakCount} days)`
          );
        } else {
          newStreakCount = 1;
          newStreaksCount++;
          console.log(`🆕 User ${userStreak.userId}: New streak started`);
        }

        newBestDays = Math.max(newStreakCount, userStreak.bestDays || 0);

        await prisma.streak.update({
          where: { userId: userStreak.userId },
          data: {
            streakCount: newStreakCount,
            bestDays: newBestDays,
            updatedAt: new Date(),
          },
        });
      } else {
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
            currentScore: 0, // Add this line - reset cumulative score when streak breaks
            updatedAt: new Date(),
          },
        });
      }
    } catch (error) {
      console.error(
        `Error validating streak for user ${userStreak.userId}:`,
        error
      );
    }
  }

  console.log(`\n📊 Streak Validation Summary:`);
  console.log(`   ✅ Maintained: ${maintainedCount}`);
  console.log(`   🆕 New Streaks: ${newStreaksCount}`);
  console.log(`   ❌ Broken: ${brokenCount}`);
  console.log(`   📝 Total Processed: ${allStreaks.length}\n`);

  return {
    maintainedCount,
    newStreaksCount,
    brokenCount,
    totalProcessed: allStreaks.length,
  };
}

export { prisma };
