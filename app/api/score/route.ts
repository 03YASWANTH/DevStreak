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
    
    const githubData = await fetchGitHubData(user.githubAcessToken);
    const breakdown = calculateScore(githubData);
    
    // Get today's date at midnight
    const today = getISTDateAtMidnight();
    
    // Get previous daily score to calculate difference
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
    
    // Update daily score and user streak with only the difference
    const [dailyScore, streak] = await Promise.all([
      updateDailyScore(user.id, breakdown),
      updateUserStreak(user.id, scoreDifference), // Pass difference instead of total
    ]);
    
    return NextResponse.json({
      success: true,
      data: {
        dailyScore,
        streak,
        breakdown,
        scoreDifference, // Optional: include this for debugging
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

    // Use IST midnight to be consistent with POST upserts
    const today = getISTDateAtMidnight();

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
        dailyScore,
        streak,
      },
    });
  } catch (error) {
    console.error('Error fetching daily score:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}