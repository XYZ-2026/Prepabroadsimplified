import { NextRequest, NextResponse } from 'next/server';
import { verifySessionCookie } from '@/lib/auth';
import { canAccessJob, getReportJobBuffer } from '@/lib/report-job-service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const jobId = new URL(req.url).searchParams.get('jobId');
    if (!jobId) {
      return NextResponse.json({ success: false, error: 'Missing required query parameter: jobId' }, { status: 400 });
    }

    const { buffer, job } = getReportJobBuffer(jobId);
    const claims = await verifySessionCookie();
    if (!job || !canAccessJob(job, claims?.uid)) {
      return NextResponse.json({ success: false, error: 'PDF payload not found or expired from cache.' }, { status: 404 });
    }
    if (!buffer || buffer.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: job.status === 'running'
            ? 'PDF generation is currently in progress. Please poll status until complete.'
            : 'PDF payload not found or expired from cache.',
        },
        { status: 404 },
      );
    }

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${job.fileName || `Clarvo_Psychometric_Report_${jobId.slice(-6)}.pdf`}"`,
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (error) {
    console.error('[PDF Download API] Error serving PDF download:', error);
    return NextResponse.json({ success: false, error: 'Failed to serve PDF download' }, { status: 500 });
  }
}
