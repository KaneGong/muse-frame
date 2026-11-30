const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

(async () => {
  const url = readFileSync(0, 'utf8').trim();
  const browser = await chromium.launch({headless:true});
  try {
    const page = await browser.newPage({locale:'zh-CN', viewport:{width:1440,height:920}});
    let lastStage;
    page.on('response', async r => {
      if (!new URL(r.url()).pathname.startsWith('/api/museFrameStudio/')) return;
      const payload = await r.json().catch(() => ({}));
      const value = payload.result?.value;
      const stage = value?.message || value?.phase || payload.result?.error?.code;
      if (stage && lastStage !== stage) console.log('Studio progress:', stage);
      lastStage = stage;
    });
    await page.goto(url);
    const sidebar = page.getByRole('button', {name:'Muse Frame',exact:true});
    await sidebar.waitFor({timeout:20000});
    const welcome = page.getByRole('button', {name:/^(继续|Continue)$/});
    await welcome.first().waitFor({timeout:3500}).catch(() => {});
    if (await welcome.first().isVisible()) await welcome.first().click();
    try {
      await sidebar.click({timeout:16000});
    } catch (error) {
      const dialogs = await page.getByRole('dialog').allTextContents();
      console.error('New QA profile dialogs:', dialogs.map(text => text.slice(0,380)));
      throw error;
    }
    const studio = page.frameLocator('iframe[title="Muse Frame 摄影工作台"]');
    const action = name => studio.locator('[data-action="'+name+'"]').first();
    try {
      await action('connections').waitFor({timeout:130000});
    } catch(error) {
      console.error('Panel status:',(await page.locator('body').innerText()).slice(-1100));
      throw error;
    }
    await action('connections').click();
    const sheet = studio.locator('#sheet');
    for (const provider of ['lovart','libtv','ark']) {
      await sheet.locator('[data-action="native-platform"][data-id="'+provider+'"]').waitFor();
    }
    await sheet.locator('footer [data-action="close"]').click();
    for (const kind of ['outfit','pose','scene']) {
      const choose = page.waitForEvent('filechooser');
      await action('upload-'+kind+'-reference').click();
      await (await choose).setFiles(path.join(__dirname,'../design/muse-frame-04/assets/generated/plan-weekend-reading.webp'));
      assert((await studio.locator('#'+kind+'-note').inputValue()).length > 100);
      await sheet.locator('footer [data-action="close"]').click();
      await action('studio-home').click();
    }
    await page.screenshot({path:'dsh-studio-home.jpg',type:'jpeg'});
  } finally {
    await browser.close();
  }
})().catch(error => {
  const sanitized = String(error.message).replace(/https?:\/\/[^\s)]+/g,'[URL]');
  console.error(sanitized); process.exitCode=1;
});
