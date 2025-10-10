// app/api/streak/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/lib/authOptions';

// Helper to get IST midnight
function getISTMidnight(date: Date = new Date()): Date {
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istTime = new Date(date.getTime() + istOffset);
  
  const year = istTime.getUTCFullYear();
  const month = istTime.getUTCMonth();
  const day = istTime.getUTCDate();
  
  return new Date(Date.UTC(year, month, day, 0, 0, 0, 0) - istOffset);
}

// Get last 7 days in IST
function getLast7DaysIST(): Date[] {
  const days: Date[] = [];
  const today = getISTMidnight();
  
  for (let i = 6; i >= 0; i--) {
    const day = new Date(today);
    day.setDate(day.getDate() - i);
    days.push(day);
  }
  
  return days;
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user by email
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        streak: true,
        dailyScores: {
          orderBy: { date: 'desc' },
          take: 7, // Last 7 days
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Get last 7 days in IST
    const last7Days = getLast7DaysIST();

    // Create a map of daily scores by date string for easy lookup
    const scoresMap = new Map(
      user.dailyScores.map(score => [
        score.date.toISOString().split('T')[0],
        score
      ])
    );

    // Build week data with all 7 days (fill missing days with 0)
    const weekData = last7Days.map((date) => {
      const dateKey = date.toISOString().split('T')[0];
      const score = scoresMap.get(dateKey);
      
      // Convert to IST for display
      const istOffset = 5.5 * 60 * 60 * 1000;
      const istDate = new Date(date.getTime() + istOffset);
      
      return {
        day: istDate.toLocaleDateString('en-US', { weekday: 'short' }),
        active: score ? score.score > 0 : false,
        score: score ? score.score : 0,
        date: date,
      };
    });

    // Calculate weekly average (only count days with scores)
    const daysWithScores = weekData.filter(day => day.score > 0);
    const weeklyAverage = daysWithScores.length > 0
      ? Math.round((daysWithScores.reduce((sum, day) => sum + day.score, 0) / daysWithScores.length) * 10) / 10
      : 0;

    return NextResponse.json({
      streak: {
        currentScore: user.streak?.currentScore || 0,
        streakCount: user.streak?.streakCount || 0,
        bestDays: user.streak?.bestDays || 0,
        lastActive: user.streak?.lastActive || null,
      },
      weekData,
      weeklyAverage,
      user: {
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        githubUsername: user.githubUsername,
      },
    });
  } catch (error) {
    console.error('Error fetching streak:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}