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

    // Get the current date in UTC, then normalize to just the date part
    const now = new Date();
    const todayUTC = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    
    console.log(`📅 Checking for contributions on: ${todayUTC.toISOString()}`);
    console.log(`🕐 Current time: ${now.toISOString()}`);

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
          orderBy: {
            date: 'desc'
          },
          take: 1, // Get only the most recent daily score
        },
      },
    });

    console.log(`👥 Total active users: ${allUsers.length}`);

    // Log all users and their streak status
    allUsers.forEach(user => {
      console.log(`👤 User: ${user.email}`);
      console.log(`   Streak Count: ${user.streak?.streakCount ?? 'No streak'}`);
      console.log(`   Daily Scores: ${user.dailyScores.length}`);
      if (user.dailyScores.length > 0) {
        console.log(`   Last Score Date: ${user.dailyScores[0].date}`);
        console.log(`   Last Score Value: ${user.dailyScores[0].score}`);
      }
    });

    // Filter users who need reminders
    const usersWithoutContribution = allUsers.filter((user) => {
      // If user has no daily scores at all, send reminder
      if (user.dailyScores.length === 0) {
        console.log(`⚠️  ${user.email}: No daily scores at all - needs reminder`);
        return true;
      }

      const lastScore = user.dailyScores[0];
      const createdAtDate = new Date(lastScore.createdAt);
      
      // Normalize the createdAt date to UTC date only (ignore time)
      const createdAtDateUTC = new Date(Date.UTC(
        createdAtDate.getUTCFullYear(), 
        createdAtDate.getUTCMonth(), 
        createdAtDate.getUTCDate()
      ));

      const isSameDay = createdAtDateUTC.getTime() === todayUTC.getTime();
      
      console.log(`📊 ${user.email}:`);
      console.log(`   Created At: ${lastScore.createdAt} (normalized: ${createdAtDateUTC.toISOString()})`);
      console.log(`   Score Date: ${lastScore.date}`);
      console.log(`   Today UTC: ${todayUTC.toISOString()}`);
      console.log(`   Same day: ${isSameDay}`);
      console.log(`   Score: ${lastScore.score}`);
      
      // Check if they have a score record for today
      if (isSameDay) {
        // If they have a record for today but score is 0, send reminder
        if (lastScore.score === 0) {
          console.log(`   ⚠️  Has score record for today but score is 0 - needs reminder`);
          return true;
        }
        // If they have a record for today with score > 0, no reminder needed
        console.log(`   ✅ Already has score > 0 for today - no reminder needed`);
        return false;
      }
      
      // No score record for today at all, send reminder
      console.log(`   ⚠️  No score for today - needs reminder`);
      return true;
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
      // Skip users without streak record
      if (!user.streak) {
        console.log(`⚠️  ${user.email}: No streak record - skipping`);
        continue;
      }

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