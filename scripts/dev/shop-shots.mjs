import { chromium } from 'playwright';
const [w,h,out] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' });
await p.waitForFunction(() => !document.querySelector('[aria-label^="Loading MickieWorld"]'), null, { timeout: 90000 });
const ids=['shop','collection-grid','rail-food','builder','delivery','contact'];
for (const id of ids) {
  await p.evaluate((id)=>{const el=document.getElementById(id); window.scrollTo(0, el.getBoundingClientRect().top+window.scrollY-70);}, id);
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `${out}-${id}.png` });
}
// open product modal & cart
await p.evaluate(()=>{const el=document.getElementById('collection-grid'); window.scrollTo(0, el.getBoundingClientRect().top+window.scrollY);});
await p.waitForTimeout(800);
await p.locator('[data-testid=product-card] button:has-text("Add to Cart")').first().click();
await p.locator('[data-testid=product-card] h3 button').first().click();
await p.waitForTimeout(1200);
await p.screenshot({ path: `${out}-modal.png` });
await p.keyboard.press('Escape');
await p.getByTestId('cart-button').click();
await p.waitForTimeout(900);
await p.screenshot({ path: `${out}-cart.png` });
console.log(errs.length? 'ERR '+[...new Set(errs)].join('\n'):'no errors');
await b.close();
