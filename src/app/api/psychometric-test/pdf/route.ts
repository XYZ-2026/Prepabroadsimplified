import { NextRequest, NextResponse } from 'next/server';
import { renderReportPdf } from '@/lib/report-pdf-render';
import { launchReportBrowser } from '@/lib/report-browser';
import { authorizeReport, buildReportHtml, parseReportRequest, reportErrorResponse, sampleLimit } from '@/lib/report-request';
import { createReportJob } from '@/lib/report-job-service';
import { runReportGenerationJob } from '@/lib/report-generator-runner';

export const maxDuration = 120;
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let browser: Awaited<ReturnType<typeof launchReportBrowser>> | null = null;
  try {
    const request = await parseReportRequest(req);
    const ownerUid = await authorizeReport(request);
    const limited = sampleLimit(req, request);
    if (limited) return limited;

    if (request.async) {
      const job = createReportJob({ reportType: request.executive ? 'executive' : 'full', resultId: request.resultId, ownerUid });
      runReportGenerationJob(job.id, request).catch((err) => console.error(`[PDF Route] Job ${job.id} failed:`, err));
      return NextResponse.json({ success: true, jobId: job.id, status: job.status, percent: job.percent, stage: job.stage, stageDetail: job.stageDetail, reportType: job.reportType });
    }

    const { html, fileName } = await buildReportHtml(request);
    browser = await launchReportBrowser();
    const page = await browser.newPage();
    page.setDefaultTimeout(120000);
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    const pdf = await renderReportPdf(page, html);
    await browser.close();
    browser = null;

    return new NextResponse(Buffer.from(pdf), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (error) {
    if (browser) await browser.close().catch(() => {});
    return reportErrorResponse(error);
  }
}
