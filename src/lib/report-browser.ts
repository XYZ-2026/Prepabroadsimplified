/** Headless Chromium for printing reports, shared by the instant PDF route and the background job. */
export async function launchReportBrowser() {
  const puppeteer = (await import('puppeteer')).default;
  return puppeteer.launch({
    headless: true,
    ...(process.env.PUPPETEER_EXECUTABLE_PATH && { executablePath: process.env.PUPPETEER_EXECUTABLE_PATH }),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--font-render-hinting=none'],
  });
}
