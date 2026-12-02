import { chromium, devices } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ ...devices['Pixel 7'] });
const p = await ctx.newPage();
await p.addInitScript(() => localStorage.setItem('mw:view-mode', JSON.stringify(process.env.MODE || 'simple')));
await p.goto('http://127.0.0.1:4173/');
await p.waitForTimeout(2500);
console.log(await p.evaluate(() => {
  const out = [];
  const clipped = (el) => { for (let a = el.parentElement; a; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.overflowX !== 'visible' && a !== document.documentElement && a !== document.body) return true; if (cs.position === 'fixed') return true; } return false; };
  document.querySelectorAll('body *').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.right > 413 && r.width > 0 && getComputedStyle(el).position !== 'fixed' && !clipped(el)) out.push(el.tagName + '.' + (el.className?.baseVal ?? el.className).toString().slice(0, 80) + ' right=' + Math.round(r.right) + ' id=' + el.id);
  });
  return out.slice(0, 15).join('\n');
}));
await b.close();
