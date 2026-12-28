import { NextRequest, NextResponse } from 'next/server';
import { createReportJob } from '@/lib/report-job-service';
import { runReportGenerationJob } from '@/lib/report-generator-runner';
import { authorizeReport, parseReportRequest, reportErrorResponse, sampleLimit } from '@/lib/report-request';

export const maxDuration = 120;
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const request = await parseReportRequest(req);
    const ownerUid = await authorizeReport(request);
    const limited = sampleLimit(req, request);
    if (limited) return limited;

    const job = createReportJob({ reportType: request.executive ? 'executive' : 'full', resultId: request.resultId, ownerUid });
    runReportGenerationJob(job.id, request).catch((err) => console.error(`[PDF Job API] Job ${job.id} failed:`, err));

    return NextResponse.json({
      success: true,
      jobId: job.id,
      status: job.status,
      reportType: job.reportType,
      percent: job.percent,
      stage: job.stage,
      stageDetail: job.stageDetail,
    });
  } catch (error) {
    return reportErrorResponse(error);
  }
}
