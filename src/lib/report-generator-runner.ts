/**
 * Background PDF generation with progress checkpoints:
 * load profile 5% · scoring 15% · AI text 40% · page rendering 40–90% · assemble 100%.
 * Access is checked by the caller (authorizeReport) before the job is created.
 */
import { buildReportHtml, ReportError, type ReportRequest } from '@/lib/report-request';
import { launchReportBrowser } from '@/lib/report-browser';
import { checkReportRender, loadReportHtml, REPORT_PDF_OPTIONS } from '@/lib/report-pdf-render';
import { updateReportJob } from '@/lib/report-job-service';

export async function runReportGenerationJob(jobId: string, request: ReportRequest): Promise<void> {
  let browser: Awaited<ReturnType<typeof launchReportBrowser>> | null = null;
  try {
    updateReportJob(jobId, { status: 'running', stage: 'load_profile', percent: 5, stageDetail: 'Loading your assessment answers and profile...' });
    updateReportJob(jobId, { stage: 'ai_editorial', percent: 15, stageDetail: 'Writing the personalised sections of your report...' });
    const { html, fileName } = await buildReportHtml(request);

    updateReportJob(jobId, { stage: 'page_rendering', percent: 40, stageDetail: 'Laying out the report pages...' });
    browser = await launchReportBrowser();
    const page = await browser.newPage();
    page.setDefaultTimeout(120000);
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 2 });
    await loadReportHtml(page, html);
    const { pages } = await checkReportRender(page);

    updateReportJob(jobId, { stage: 'page_rendering', percent: 70, stageDetail: `Printing all ${pages} pages...` });
    await page.emulateMediaType('print');
    const pdf = Buffer.from(await page.pdf(REPORT_PDF_OPTIONS));
    await browser.close();
    browser = null;

    updateReportJob(
      jobId,
      {
        status: 'done',
        percent: 100,
        stage: 'assemble_upload',
        stageDetail: 'Report ready for download',
        resultUrl: `/api/psychometric-test/pdf/download?jobId=${jobId}`,
        fileName,
      },
      pdf,
    );
  } catch (error) {
    if (browser) await browser.close().catch(() => {});
    console.error(`[Report Runner] Job ${jobId} failed:`, error);
    updateReportJob(jobId, {
      status: 'failed',
      error: error instanceof ReportError ? error.message : 'The report could not be created. Please try again.',
      stageDetail: 'Generation failed',
    });
  }
}
