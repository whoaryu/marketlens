const puppeteer = require('puppeteer');

/**
 * Renders HTML content (including dynamic Chart.js scripts) to a PDF using Puppeteer.
 * @param {string} htmlContent - The complete HTML document string.
 * @returns {Promise<Buffer>} - The generated PDF buffer.
 */
async function generatePDF(htmlContent) {
  let browser;
  try {
    // Launch headless Chromium browser
    browser = await puppeteer.launch({
      headless: 'new', // compatible with newer puppeteer versions
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-web-security'
      ]
    });

    const page = await browser.newPage();

    // Set viewPort to match standard A4 aspects to prevent rendering scaling artifacts
    await page.setViewport({
      width: 794,  // A4 aspect ratio representation in pixels
      height: 1123,
      deviceScaleFactor: 2 // High resolution rendering
    });

    // Load HTML content
    await page.setContent(htmlContent, {
      waitUntil: 'networkidle0', // Wait for external assets like Google Fonts and Chart.js script to fetch
      timeout: 30000 // 30 seconds timeout
    });

    // Wait a brief moment to ensure Chart.js transitions/animations complete
    // We can also disable Chart.js animation in config, but a small delay guarantees rendering.
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Generate PDF matching A4 page layout exactly
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '0px',
        bottom: '0px',
        left: '0px',
        right: '0px'
      },
      preferCSSPageSize: true
    });

    return pdfBuffer;
  } catch (error) {
    throw new Error(`Failed to generate PDF: ${error.message}`);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

module.exports = {
  generatePDF
};
