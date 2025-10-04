import { NextRequest, NextResponse } from 'next/server';
import { fetchAllUsersData, validateDailyStreaks } from '@/lib/github-utils';

// This endpoint will be called by an external cron job service
// Add your cron job secret to .env: CRON_SECRET=your-secret-key
export async function POST(request: NextRequest) {
  try {
    // Verify the request is from your cron job service
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
      console.error('CRON_SECRET is not configured');
      return NextResponse.json(
        { error: 'Cron job not configured' },
        { status: 500 }
      );
    }

    if (authHeader !== `Bearer ${cronSecret}`) {
      console.error('Unauthorized cron job attempt');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('\n' + '='.repeat(60));
    console.log('🕐 END OF DAY CRON JOB STARTED');
    console.log('⏰ Time:', new Date().toISOString());
    console.log('='.repeat(60) + '\n');

    // Step 1: Fetch latest GitHub data for all users
    const fetchResults = await fetchAllUsersData();

    // Step 2: Validate streaks based on final scores
    const streakResults = await validateDailyStreaks();

    console.log('='.repeat(60));
    console.log('✅ END OF DAY CRON JOB COMPLETED SUCCESSFULLY');
    console.log('='.repeat(60) + '\n');

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      results: {
        dataFetch: fetchResults,
        streakValidation: streakResults,
      },
    });
  } catch (error) {
    console.error('❌ Error in end-of-day cron job:', error);
    console.log('='.repeat(60) + '\n');
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

// GET method for testing (remove in production or add authentication)
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  return NextResponse.json({
    message: 'End of day cron endpoint is active',
    endpoint: '/api/cron/end-of-day',
    method: 'POST',
    timestamp: new Date().toISOString(),
  });
}