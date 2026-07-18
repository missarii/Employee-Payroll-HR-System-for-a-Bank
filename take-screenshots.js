const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000';
const SCREENSHOTS_DIR = path.join(__dirname, 'screenshots');

// Pages to capture
const pages = [
  { name: '01-home', path: '/' },
  { name: '02-dashboard', path: '/dashboard' },
  { name: '03-employees', path: '/employees' },
  { name: '04-payroll', path: '/payroll' },
  { name: '05-leave', path: '/leave' },
  { name: '06-attendance', path: '/attendance' },
  { name: '07-performance', path: '/performance' },
  { name: '08-reports', path: '/reports' }
];

async function captureScreenshots() {
  // Ensure screenshots directory exists
  if (!fs.existsSync(SCREENSHOTS_DIR)) {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  }

  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    for (const page of pages) {
      console.log(`Capturing ${page.name}...`);
      const pageInstance = await browser.newPage();
      
      // Set viewport
      await pageInstance.setViewport({ width: 1400, height: 900 });
      
      // Navigate to page
      await pageInstance.goto(`${BASE_URL}${page.path}`, {
        waitUntil: 'networkidle2',
        timeout: 10000
      });

      // Wait a bit for any dynamic content
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Take screenshot
      const screenshotPath = path.join(SCREENSHOTS_DIR, `${page.name}.png`);
      await pageInstance.screenshot({ 
        path: screenshotPath,
        fullPage: false
      });

      console.log(`✓ Saved ${page.name}.png`);
      await pageInstance.close();
    }

    console.log('\n✅ All screenshots captured successfully!');
    console.log(`Screenshots saved to: ${SCREENSHOTS_DIR}`);
  } catch (error) {
    console.error('Error capturing screenshots:', error);
  } finally {
    await browser.close();
  }
}

// Run the script
captureScreenshots().catch(console.error);