import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

async function run() {
  const videoDir = path.resolve('./recordings');
  if (!fs.existsSync(videoDir)) fs.mkdirSync(videoDir, { recursive: true });

  console.log('Launching browser with video recording enabled...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: videoDir,
      size: { width: 1280, height: 720 }
    }
  });

  const page = await context.newPage();

  console.log('1. Starting at Home page...');
  await page.goto('http://localhost:3000/');
  await page.waitForTimeout(2000);

  console.log('2. Clicking Projects link (valid URL -> UFO beam transit)...');
  await page.click('nav a[href="/projects"]');
  await page.waitForTimeout(3000);

  console.log('3. Navigating to invalid 404 URL (triggers UFO tailspin and crash)...');
  await page.goto('http://localhost:3000/corrupted-galaxy-coords');
  
  // Wait through the crash sequence and introductory dialogue
  console.log('4. Observing UFO crash, PK tumble, and Papa/Beta dialogue...');
  await page.waitForTimeout(8000);

  // Advance dialogue quickly or click next
  const chip = page.locator('#pk-chip, #papa-chip, #beta-chip');
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('KeyN');
    await page.waitForTimeout(1200);
  }

  // Beta climbs to roof, HUD appears
  console.log('5. Waiting for roof climb and antenna HUD...');
  await page.waitForSelector('#tunerHud:not([hidden])', { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(2000);

  console.log('6. Interacting with antenna tuning controls...');
  // Adjust antenna angle
  const antenna = page.locator('#antenna');
  await antenna.fill('15');
  await page.waitForTimeout(1000);

  // Whack mast against wind
  console.log('7. Whacking mast...');
  await page.keyboard.press('KeyS');
  await page.waitForTimeout(1500);

  // Use Assist to tune to green zone cleanly
  console.log('8. Clicking Assist to snap to green lock zone...');
  await page.click('#assistBtn');
  await page.waitForTimeout(2000);

  // Clamp bolt (T)
  console.log('9. Clamping the bolt (T)...');
  await page.keyboard.press('KeyT');
  await page.waitForTimeout(3500);

  // Click Beam Me Home
  console.log('10. Clicking Beam Me Home...');
  const beamBtn = page.locator('#lockedHomeBtn');
  if (await beamBtn.isVisible()) {
    await beamBtn.click();
    await page.waitForTimeout(3000);
  }

  console.log('Closing browser and finalizing video...');
  await page.close();
  await context.close();
  await browser.close();

  const files = fs.readdirSync(videoDir).filter(f => f.endsWith('.webm'));
  if (files.length > 0) {
    const finalVideo = path.join(videoDir, 'hack404-udan-khatola-demo.webm');
    const sourceVideo = path.join(videoDir, files[0]);
    if (fs.existsSync(finalVideo)) fs.unlinkSync(finalVideo);
    fs.renameSync(sourceVideo, finalVideo);
    console.log(`SUCCESS: Video saved to ${finalVideo} (${(fs.statSync(finalVideo).size / (1024 * 1024)).toFixed(2)} MB)`);
  }
}

run().catch(err => {
  console.error('Recording error:', err);
  process.exit(1);
});
