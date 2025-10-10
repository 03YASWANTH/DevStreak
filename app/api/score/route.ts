import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';

import {
  fetchGitHubData,
  calculateScore,
  updateDailyScore,
  updateUserStreak,
  prisma,
} from '@/lib/github-utils';

// Helper to get IST midnight (consistent with github-utils.ts)
function getISTMidnight(date: Date = new Date()): Date {
  const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30
  const istTime = new Date(date.getTime() + istOffset);
  
  const year = istTime.getUTCFullYear();
  const month = istTime.getUTCMonth();
  const day = istTime.getUTCDate();
  
  return new Date(Date.UTC(year, month, day, 0, 0, 0, 0) - istOffset);
}

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    if (!user.githubAcessToken) {
      return NextResponse.json(
        { error: 'GitHub token not found. Please reconnect your GitHub account.' },
        { status: 400 }
      );
    }
    
    console.log(`\n🔄 User ${user.email} is fetching their score...`);
    
    // Fetch GitHub data for today (IST)
    const githubData = await fetchGitHubData(user.githubAcessToken);
    const breakdown = calculateScore(githubData);
    
    const today = getISTMidnight();
    
    // Get previous daily score to show what changed
    const previousDailyScore = await prisma.dailyScore.findUnique({
      where: {
        userId_date: {
          userId: user.id,
          date: today,
        },
      },
    });
    
    const previousScore = previousDailyScore?.score || 0;
    const scoreDifference = breakdown.totalScore - previousScore;
    
    console.log(`📊 Score update for ${user.email}:`);
    console.log(`   Previous: ${previousScore}`);
    console.log(`   New: ${breakdown.totalScore}`);
    console.log(`   Difference: ${scoreDifference > 0 ? '+' : ''}${scoreDifference}`);
    console.log(`   Date (IST): ${today.toISOString()}`);
    
    // Update daily score (OVERRIDE)
    const dailyScore = await updateDailyScore(user.id, breakdown);
    
    // Update streak (only if user has activity)
    const streak = await updateUserStreak(user.id);
    
    return NextResponse.json({
      success: true,
      data: {
        dailyScore,
        streak,
        breakdown,
        scoreDifference,
        previousScore,
      },
    });
  } catch (error) {
    console.error('Error calculating daily score:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const today = getISTMidnight();

    const dailyScore = await prisma.dailyScore.findUnique({
      where: {
        userId_date: {
          userId: user.id,
          date: today,
        },
      },
    });

    const streak = await prisma.streak.findUnique({
      where: { userId: user.id },
    });

    return NextResponse.json({
      success: true,
      data: {
        dailyScore: dailyScore || null,
        streak: streak || null,
      },
    });
  } catch (error) {
    console.error('Error fetching daily score:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}