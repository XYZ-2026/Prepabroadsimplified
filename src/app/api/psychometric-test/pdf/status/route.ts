import { NextRequest, NextResponse } from 'next/server';
import { verifySessionCookie } from '@/lib/auth';
import { canAccessJob, getReportJob } from '@/lib/report-job-service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const jobId = new URL(req.url).searchParams.get('jobId');
    if (!jobId) {
      return NextResponse.json({ success: false, error: 'Missing required query parameter: jobId' }, { status: 400 });
    }

    const job = await getReportJob(jobId);
    const claims = await verifySessionCookie();
    if (!job || !canAccessJob(job, claims?.uid)) {
      return NextResponse.json({ success: false, error: 'Report job not found or expired' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      job: {
        id: job.id,
        status: job.status,
        stage: job.stage,
        percent: job.percent,
        stageDetail: job.stageDetail,
        reportType: job.reportType,
        resultId: job.resultId,
        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
        error: job.error || null,
        resultUrl: job.resultUrl || null,
        fileName: job.fileName,
      },
    });
  } catch (error) {
    console.error('[PDF Status API] Error retrieving job status:', error);
    return NextResponse.json({ success: false, error: 'Failed to retrieve job status' }, { status: 500 });
  }
}
