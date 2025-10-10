// app/api/streak/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/lib/authOptions';

// Helper to get IST midnight (stored as IST, not UTC)
function getISTMidnight(date: Date = new Date()): Date {
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istTime = new Date(date.getTime() + istOffset);
  
  const year = istTime.getUTCFullYear();
  const month = istTime.getUTCMonth();
  const day = istTime.getUTCDate();
  
  // Return IST midnight directly
  return new Date(year, month, day, 0, 0, 0, 0);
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

// Format date for comparison (YYYY-MM-DD)
function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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
    // Use local date formatting since dates are already in IST
    const scoresMap = new Map(
      user.dailyScores.map(score => [
        formatDateKey(score.date),
        score
      ])
    );

    console.log('🔍 Scores Map:', Array.from(scoresMap.entries()));
    console.log('📅 Last 7 Days:', last7Days.map(d => formatDateKey(d)));

    // Build week data with all 7 days (fill missing days with 0)
    const weekData = last7Days.map((date) => {
      const dateKey = formatDateKey(date);
      const score = scoresMap.get(dateKey);
      
      console.log(`Checking ${dateKey}:`, score ? `Found score ${score.score}` : 'Not found');
      
      return {
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        active: score ? score.score > 0 : false,
        score: score ? score.score : 0,
        date: dateKey,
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