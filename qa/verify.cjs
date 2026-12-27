const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium, webkit, devices } = require('playwright');
const url = process.argv[2] || 'http://127.0.0.1:8779/';
const output = process.env.MUSE_QA || '/tmp/muse-qa';
fs.mkdirSync(output, { recursive: true });

async function verify(browser, options, name) {
  const page = await browser.newPage({ ...options, ignoreHTTPSErrors: Boolean(process.env.MUSE_PROXY) });
  page.setDefaultTimeout(7500);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()); });
  page.on('response', r => { if (r.url().startsWith(url) && r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  const button = (label) => page.getByRole('button', { name: label, exact: true });
  const category = (label) => page.locator('#categories').getByRole('button', { name: label, exact: true });
  const snap = async (label) => {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: output + '/' + name + '-' + label + '.png', animations: 'disabled', fullPage: false });
  };
  const waitImage = (asset) => page.waitForFunction((expected) => {
    const photo = document.querySelector('#hero');
    return photo.complete && photo.naturalWidth && (!expected || photo.src.endsWith('/' + expected + '.webp'));
  }, asset);
  const picture = () => page.locator('#look').evaluate(canvas => canvas.toDataURL());
  const noOverflow = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);

  const response = await page.goto(url);
  assert.equal(response.status(), 200);
  await page.waitForFunction(() => document.querySelectorAll('#categories button').length === 7);
  await waitImage('soft');
  await snap('01-entrada');
  await noOverflow();

  const rack = page.locator('#rack');
  await rack.scrollIntoViewIfNeeded();
  const box = await rack.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height * .45;
  const dx = box.width * (options.isMobile ? .46 : .23);
  if (options.hasTouch && browser.browserType().name() === 'chromium') {
    const client = await page.context().newCDPSession(page);
    await client.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{x,y}] });
    for (let step=1;step<=8;step++) await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-dx*step/8,y}]});
    await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await client.detach();
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - dx, y, { steps: 12 });
    await page.mouse.up();
  }
  assert.notEqual(await page.locator('#service-name').textContent(), 'Soft Glam');
  await rack.focus();
  for (let i=0;i<5;i++) await page.keyboard.press('ArrowLeft');
  assert.equal(await page.locator('#service-name').textContent(), 'Natural Glow');
  assert.equal(await page.locator('#prev').isDisabled(), true);
  await page.locator('#next').click();
  assert.equal(await page.locator('#service-name').textContent(), 'Soft Glam');
  await waitImage('soft');
  await button('Cereja').click();
  await page.locator('#look').waitFor();
  const cherry = await picture();
  await button('Bordeaux').click();
  await page.waitForFunction((previous) => document.querySelector('#look').toDataURL() !== previous, cherry);
  await button('Ameixa').click();
  await button('Pêssego').click();
  await button('Mate').click();
  await snap('02-maquilhagem');
  await page.locator('#add').click();

  await category('Unhas').click();
  await waitImage('almond');
  await button('Burgundy').click();
  await page.locator('#look').waitFor();
  const firstNail = await picture();
  await button('Cromado').click();
  await page.waitForFunction((previous) => document.querySelector('#look').toDataURL() !== previous, firstNail);
  await button('Ponta dourada').click();
  await button('Oval').click();
  await waitImage('oval');
  await button('Quadrado').click();
  await waitImage('square');
  await button('Amendoado').click();
  await waitImage('almond');
  await page.locator('#look').waitFor();
  await page.evaluate(() => window.scrollTo(0,0));
  await snap('03-unhas');
  await page.locator('#add').click();
  await page.locator('#bag-button').click();
  assert.equal(await page.locator('.bag-row').count(), 2);
  assert.match(await page.locator('#total').textContent(), /53,00/);
  assert.equal(await page.locator('#minutes').textContent(), '70 min');
  assert.match(await page.locator('.bag-row').last().textContent(), /Cromado.*Ponta dourada/);
  await snap('04-bag');
  await page.locator('#checkout').click();
  await page.locator('.liveon-receipt[open]').waitFor();
  assert.equal(await page.locator('.lr-line').count(), 2);
  assert.match(await page.locator('.lr-meta').textContent(), /70 min/);
  assert.match(await page.locator('.lr-total strong').textContent(), /53,00/);
  await snap('05-talao');
  await page.locator('.lr-send').click();
  assert.match(await page.locator('.lr-status').textContent(), /Simulação concluída/);
  await page.locator('.lr-back').click();
  assert.equal(await page.locator('#bag-count').textContent(), '0');

  await category('Cabelo').click();
  await waitImage('hair-bob');
  await button('Caracóis').click();
  await waitImage('hair-curls');
  await category('Pestanas').click();
  await waitImage('lash-natural');
  await button('Cat Eye').last().click();
  await waitImage('lash-cat');
  await category('Sobrancelhas').click();
  await waitImage('brow');
  await button('Laminado').click();
  await waitImage('brow-lamination');
  await category('Rosto').click();
  await waitImage('face');
  await category('Corpo').click();
  await waitImage('body');
  await page.locator('#add').click();
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#bag-count').textContent === '1');
  await page.locator('#bag-button').click();
  await button('Remover Massagem de bem-estar').click();
  assert.equal(await page.locator('#bag-count').textContent(), '0');
  await page.locator('#close').click();
  await noOverflow();
  assert.deepEqual(errors, []);
  console.log(name + ' OK');
  await page.close();
}

(async () => {
  const proxy = process.env.MUSE_PROXY ? { server: process.env.MUSE_PROXY } : undefined;
  const chrome = await chromium.launch({ executablePath: process.env.MUSE_CHROMIUM, args: ['--no-sandbox'], proxy });
  let safari;
  try { safari = await webkit.launch({ proxy }); } catch { console.log('WebKit unavailable'); }
  try {
    const results = await Promise.allSettled([
      verify(chrome, { viewport: { width: 1440, height: 900 } }, 'desktop'),
      verify(safari || chrome, devices['iPhone 13'], 'iphone'),
      verify(chrome, devices['Pixel 7'], 'android')
    ]);
    for (const result of results) if (result.status === 'rejected') { console.error(result.reason); process.exitCode = 1; }
  } finally { await chrome.close(); if (safari) await safari.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
