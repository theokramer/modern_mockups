import { NextResponse } from 'next/server';

/**
 * Health check endpoint for monitoring
 * Use this endpoint to verify the service is running
 */
export async function GET() {
  const healthCheck = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    uptime: process.uptime(),
  };

  // Check if critical services are available
  const checks: Record<string, boolean> = {
    apiKeyConfigured: !!process.env.ANTHROPIC_API_KEY,
  };

  // Determine overall health
  const allHealthy = Object.values(checks).every(v => v);
  
  if (!allHealthy) {
    return NextResponse.json(
      {
        ...healthCheck,
        status: 'degraded',
        checks,
      },
      { status: 503 }
    );
  }

  return NextResponse.json({
    ...healthCheck,
    checks,
  });
}

