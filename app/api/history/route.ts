// app/api/history/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/lib/authOptions';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '30');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Get user by email
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Fetch daily scores with pagination
    const [dailyScores, totalCount] = await Promise.all([
      prisma.dailyScore.findMany({
        where: { userId: user.id },
        orderBy: { date: 'desc' },
        take: limit,
        skip: offset,
        select: {
          id: true,
          date: true,
          score: true,
          breakdown: true,
          createdAt: true,
        },
      }),
      prisma.dailyScore.count({
        where: { userId: user.id },
      }),
    ]);

    // Calculate statistics
    const allScores = await prisma.dailyScore.findMany({
      where: { userId: user.id },
      select: { score: true, date: true },
      orderBy: { date: 'desc' },
    });

    // Calculate total points
    const totalPoints = allScores.reduce((sum, day) => sum + day.score, 0);

    // Calculate average daily score
    const averageScore = allScores.length > 0
      ? Math.round(totalPoints / allScores.length)
      : 0;

    // Find highest scoring day
    const highestDay = allScores.length > 0
      ? allScores.reduce((max, day) => (day.score > max.score ? day : max))
      : null;

    // Calculate activity by month
    const activityByMonth = calculateActivityByMonth(allScores);

    // Calculate activity by day of week
    const activityByDayOfWeek = calculateActivityByDayOfWeek(allScores);

    // Get streak information
    const currentStreak = await calculateCurrentStreak(allScores);
    const longestStreak = await calculateLongestStreak(allScores);

    return NextResponse.json({
      history: dailyScores.map((score) => ({
        id: score.id,
        date: score.date,
        score: score.score,
        breakdown: score.breakdown,
        createdAt: score.createdAt,
      })),
      pagination: {
        total: totalCount,
        limit,
        offset,
        hasMore: offset + limit < totalCount,
      },
      statistics: {
        totalPoints,
        averageScore,
        totalDays: allScores.length,
        highestDay: highestDay ? {
          date: highestDay.date,
          score: highestDay.score,
        } : null,
        currentStreak,
        longestStreak,
        activityByMonth,
        activityByDayOfWeek,
      },
    });
  } catch (error) {
    console.error('Error fetching history:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Helper function to calculate current streak
function calculateCurrentStreak(scores: { date: Date; score: number }[]): number {
  if (scores.length === 0) return 0;

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Sort by date descending
  const sortedScores = [...scores].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const currentDate = new Date(today);
  
  for (const score of sortedScores) {
    const scoreDate = new Date(score.date);
    scoreDate.setHours(0, 0, 0, 0);

    // Check if this score is for the current expected date
    if (scoreDate.getTime() === currentDate.getTime() && score.score > 0) {
      streak++;
      // Move to previous day
      currentDate.setDate(currentDate.getDate() - 1);
    } else if (scoreDate.getTime() < currentDate.getTime()) {
      // Gap found, break
      break;
    }
  }

  return streak;
}

// Helper function to calculate longest streak
function calculateLongestStreak(scores: { date: Date; score: number }[]): number {
  if (scores.length === 0) return 0;

  let maxStreak = 0;
  let currentStreak = 0;

  // Sort by date ascending
  const sortedScores = [...scores].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  let previousDate: Date | null = null;

  for (const score of sortedScores) {
    if (score.score === 0) {
      currentStreak = 0;
      previousDate = null;
      continue;
    }

    const currentDate = new Date(score.date);
    currentDate.setHours(0, 0, 0, 0);

    if (previousDate) {
      const daysDiff = Math.floor(
        (currentDate.getTime() - previousDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysDiff === 1) {
        currentStreak++;
      } else {
        currentStreak = 1;
      }
    } else {
      currentStreak = 1;
    }

    maxStreak = Math.max(maxStreak, currentStreak);
    previousDate = currentDate;
  }

  return maxStreak;
}

// Helper function to calculate activity by month
function calculateActivityByMonth(scores: { date: Date; score: number }[]) {
  const monthMap = new Map<string, { month: string; totalScore: number; days: number }>();

  scores.forEach((score) => {
    const date = new Date(score.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

    if (!monthMap.has(monthKey)) {
      monthMap.set(monthKey, { month: monthName, totalScore: 0, days: 0 });
    }

    const entry = monthMap.get(monthKey)!;
    entry.totalScore += score.score;
    entry.days += score.score > 0 ? 1 : 0;
  });

  return Array.from(monthMap.values())
    .sort((a, b) => b.month.localeCompare(a.month))
    .slice(0, 12); // Last 12 months
}

// Helper function to calculate activity by day of week
function calculateActivityByDayOfWeek(scores: { date: Date; score: number }[]) {
  const dayMap = new Map<string, { day: string; totalScore: number; count: number }>();
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  days.forEach((day) => {
    dayMap.set(day, { day, totalScore: 0, count: 0 });
  });

  scores.forEach((score) => {
    const date = new Date(score.date);
    const dayName = days[date.getDay()];
    const entry = dayMap.get(dayName)!;

    entry.totalScore += score.score;
    if (score.score > 0) entry.count++;
  });

  return Array.from(dayMap.values()).map((entry) => ({
    day: entry.day,
    averageScore: entry.count > 0 ? Math.round(entry.totalScore / entry.count) : 0,
    activeDays: entry.count,
  }));
}