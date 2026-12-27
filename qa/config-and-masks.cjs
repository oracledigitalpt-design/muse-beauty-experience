const assert = require('node:assert/strict');
const { chromium, devices } = require('playwright');
const url = process.argv[2] || 'http://127.0.0.1:8779/';
const proxy = process.env.MUSE_PROXY ? { server: process.env.MUSE_PROXY } : undefined;

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.MUSE_CHROMIUM, args: ['--no-sandbox'], proxy });
  try {
    const independent = await browser.newPage({ ...devices['iPhone SE'], ignoreHTTPSErrors: Boolean(proxy) });
    const requested = [];
    independent.on('request', request => requested.push(request.url()));
    await independent.route(/\/config\.js\?v=/, async route => {
      const response = await route.fetch();
      const code = await response.text();
      await route.fulfill({ response, body: code.replace(/active: \[[^\]]+\]/, "active: ['nail']") });
    });
    await independent.goto(url);
    await independent.locator('#categories button').waitFor();
    assert.equal(await independent.locator('#categories button').allTextContents().then(all => all.join(',')), 'Unhas');
    await independent.waitForFunction(() => document.querySelector('#hero').src.endsWith('/almond.webp'));
    assert.equal(requested.some(request => /\/soft\.webp|\/makeup\.js|\/hair-waves\.webp/.test(request)), false);
    await independent.close();

    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: Boolean(proxy) });
    await page.goto(url);
    await page.getByRole('button', { name: 'Cereja', exact: true }).click();
    await page.locator('#look').waitFor();
    async function compare() {
      return page.locator('#look').evaluate(canvas => {
        const original = document.createElement('canvas');
        original.width = canvas.width;
        original.height = canvas.height;
        const drawing = original.getContext('2d');
        drawing.drawImage(document.querySelector('#hero'), 0, 0, canvas.width, canvas.height);
        const first = drawing.getImageData(0,0,canvas.width,canvas.height).data;
        const second = canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
        let edits = 0;
        let exterior = 0;
        for (let offset=0;offset<first.length;offset+=4) {
          if (Math.abs(first[offset]-second[offset])+Math.abs(first[offset+1]-second[offset+1])+Math.abs(first[offset+2]-second[offset+2]) < 4) continue;
          edits++;
          const x = (offset/4) % canvas.width;
          if (x > canvas.width * .9) exterior++;
        }
        return { edited: edits/(first.length/4), exterior };
      });
    }
    const lipstick = await compare();
    assert(lipstick.edited > .002 && lipstick.edited < .03 && lipstick.exterior === 0, JSON.stringify(lipstick));
    await page.locator('#categories').getByRole('button', { name:'Unhas' }).click();
    await page.getByRole('button', { name:'Burgundy', exact:true }).click();
    await page.waitForFunction(() => !document.querySelector('#look').hidden && document.querySelector('#hero').src.endsWith('/almond.webp'));
    const polish = await compare();
    assert(polish.edited > .01 && polish.edited < .1 && polish.exterior === 0, JSON.stringify(polish));
    console.log('Configuração Nail-only, máscara de batom e máscara de verniz OK', lipstick, polish);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
