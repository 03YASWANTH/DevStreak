import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import emailService from '@/lib/services/email-service';

const prisma = new PrismaClient();

interface EmailStats {
  email: string;
  name: string | null;
  streakCount: number;
  messageId?: string;
  error?: string;
  streakId?: number;
  bestDays?: number;
  currentScore?: number;
  bestScore?: number;
  totalContributions?: number;
  lastContributionDate?: Date | null;
}

interface ResponseData {
  success: boolean;
  timestamp: string;
  message: string;
  stats: {
    totalUsers: number;
    usersWithContributions: number;
    remindersToSend: number;
    successfullySent: number;
    failed: number;
  };
  details: {
    sent: EmailStats[];
    failed: EmailStats[];
  };
}

export async function POST(request: NextRequest) {
  return handleReminders(request);
}

export async function GET(request: NextRequest) {
  return handleReminders(request);
}

async function handleReminders(request: NextRequest) {
  try {
    // Security: Verify cron job authorization
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized access' },
        { status: 401 }
      );
    }

    console.log('🔍 Starting streak reminder check...');

    // Get today's date at midnight (start of day)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get tomorrow's date at midnight (end of today)
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    console.log(`📅 Checking for contributions on: ${today.toISOString()}`);

    // Find all onboarded users with GitHub connected
    const allUsers = await prisma.user.findMany({
      where: {
        onboarded: true,
        githubId: { 
          not: null 
        },
      },
      include: {
        streak: true,
        dailyScores: {
          where: {
            date: {
              gte: today,
              lt: tomorrow,
            },
          },
        },
      },
    });

    console.log(`👥 Total active users: ${allUsers.length}`);

    // Filter users who have NO daily score for today and have a streak to maintain
    const usersWithoutContribution = allUsers.filter((user) => {
      const hasStreakToMaintain = user.streak && user.streak.streakCount > 0;
      const hasNoScoreToday = user.dailyScores.length === 0;

      return hasStreakToMaintain && hasNoScoreToday;
    });

    console.log(`📧 Users needing reminders: ${usersWithoutContribution.length}`);

    // If no users need reminders
    if (usersWithoutContribution.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No users need reminders today',
        timestamp: new Date().toISOString(),
        stats: {
          totalUsers: allUsers.length,
          usersWithContributions: allUsers.length,
          remindersToSend: 0,
          successfullySent: 0,
          failed: 0,
        },
        details: {
          sent: [],
          failed: [],
        },
      });
    }

    // Send email reminders
    const results: {
      sent: EmailStats[];
      failed: EmailStats[];
    } = {
      sent: [],
      failed: [],
    };

    for (const user of usersWithoutContribution) {
      if (!user.streak) continue; // TypeScript guard

      try {
        console.log(
          `📨 Sending reminder to: ${user.email} (Streak: ${user.streak.streakCount})`
        );

        const emailResult = await emailService.sendStreakReminder(
          user,
          user.streak
        );

        if (emailResult.success) {
          results.sent.push({
            email: user.email,
            name: user.name,
            streakCount: user.streak.streakCount,
            messageId: emailResult.messageId,
          });
          console.log(`✅ Successfully sent to ${user.email}`);
        } else {
          results.failed.push({
            email: user.email,
            name: user.name,
            streakCount: user.streak.streakCount,
            error: emailResult.error,
          });
          console.error(`❌ Failed to send to ${user.email}: ${emailResult.error}`);
        }

        // Add small delay to avoid rate limiting
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        results.failed.push({
          email: user.email,
          name: user.name,
          streakCount: user.streak.streakCount,
          error: errorMessage,
        });
        console.error(`❌ Error sending to ${user.email}:`, errorMessage);
      }
    }

    // Prepare response
    const response: ResponseData = {
      success: true,
      timestamp: new Date().toISOString(),
      message: `Sent ${results.sent.length} reminders, ${results.failed.length} failed`,
      stats: {
        totalUsers: allUsers.length,
        usersWithContributions: allUsers.length - usersWithoutContribution.length,
        remindersToSend: usersWithoutContribution.length,
        successfullySent: results.sent.length,
        failed: results.failed.length,
      },
      details: {
        sent: results.sent,
        failed: results.failed,
      },
    };

    console.log('\n📊 Summary:');
    console.log(`✅ Successfully sent: ${results.sent.length}`);
    console.log(`❌ Failed: ${results.failed.length}`);

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('💥 Critical error:', errorMessage);

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}