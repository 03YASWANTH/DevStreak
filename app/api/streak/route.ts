// app/api/streak/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/lib/authOptions';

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
          take: 7, // Last 7 days for week view
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Calculate weekly data
    const weekData = user.dailyScores.reverse().map((score) => {
      const date = new Date(score.createdAt);
      return {
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        active: score.score > 0,
        score: score.score,
        date: score.date,
      };
    });

    // Calculate weekly average to 1-decimal precision
    const weeklyAverage = weekData.length > 0
      ? Math.round((weekData.reduce((sum, day) => sum + day.score, 0) / weekData.length) * 10) / 10
      : 0;

    return NextResponse.json({
      streak: {
        currentScore: user.streak?.currentScore || 0,
        streakCount: user.streak?.streakCount || 0,
        bestDays: user.streak?.bestDays || 0,
        lastActive: user.streak?.lastActive || new Date(),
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