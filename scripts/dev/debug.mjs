import { chromium, devices } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ ...devices['Pixel 7'] });
const p = await ctx.newPage();
await p.addInitScript(() => localStorage.setItem('mw:view-mode', JSON.stringify('simple')));
await p.goto('http://127.0.0.1:4173/');
await p.waitForTimeout(2500);
for (let i = 0; i < 3; i++) {
  const r = await p.evaluate(() => {
    const btn = document.querySelector('[aria-label="Open menu"]');
    const rc = btn.getBoundingClientRect();
    const top = document.elementFromPoint(rc.x + rc.width / 2, rc.y + rc.height / 2);
    return { rc: [rc.x, rc.y, rc.width, rc.height], top: top?.outerHTML.slice(0, 120), sy: scrollY, vw: innerWidth, sw: document.documentElement.scrollWidth };
  });
  console.log(JSON.stringify(r));
  await p.waitForTimeout(300);
}
await b.close();
