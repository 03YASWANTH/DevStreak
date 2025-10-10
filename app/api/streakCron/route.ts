import { NextRequest, NextResponse } from 'next/server';
import { fetchAllUsersData } from '@/lib/github-utils';

// This endpoint will be called by an external cron job service at 11:59 PM IST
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
    console.log('🕐 END OF DAY CRON JOB STARTED (11:59 PM IST)');
    console.log('⏰ Time:', new Date().toISOString());
    console.log('='.repeat(60) + '\n');

    // Fetch latest GitHub data for all users and update streaks
    // This function handles both data fetching and streak validation
    const results = await fetchAllUsersData();

    console.log('='.repeat(60));
    console.log('✅ END OF DAY CRON JOB COMPLETED SUCCESSFULLY');
    console.log(`📊 Final Results: ${results.successCount} succeeded, ${results.failCount} failed`);
    console.log('='.repeat(60) + '\n');

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      results: {
        successCount: results.successCount,
        failCount: results.failCount,
        totalUsers: results.totalUsers,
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
    schedule: '11:59 PM IST daily',
    description: 'Fetches GitHub data for all users and validates/updates streaks',
    timestamp: new Date().toISOString(),
  });
}