import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/authOptions';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch top 15 streaks
    const streaks = await prisma.streak.findMany({
      orderBy: [
        { streakCount: 'desc' },
        { currentScore: 'desc' },
      ],
      take: 15,
      include: {
        user: {
          select: {
            name: true,
            githubUsername: true,
          },
        },
      },
    });

    // Format with positions
    const leaderboard = streaks.map((s, index) => ({
      position: index + 1,
      name: s.user?.name || 'Anonymous',
      githubname: s.user?.githubUsername || 'N/A',
      streak: s.streakCount,
      score: s.currentScore,
    }));

    return NextResponse.json(leaderboard, { status: 200 });

  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
