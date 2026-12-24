// M27 27a: checks the three mocks and shoots every state. node check.mjs <this folder> <src/app/fonts> <out folder> a-desk.html b-poster.html c-shelf.html
import path from "node:path";
import { chromium } from "@playwright/test";
const [dir, fonts, out, ...files] = process.argv.slice(2);
const STATES = ['front', 'night', 'today', 'today-night', '3', 'none'];
{
  // CHROMIUM names a browser when Playwright's own is not installed (the cloud container).
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM }); let bad = 0;
  for (const f of files) for (const [n, w, h] of [['phone', 390, 844], ['desktop', 1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    await ctx.route('**/fonts/*', r => r.fulfill({ path: path.join(fonts, path.basename(new URL(r.request().url()).pathname)) }));
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    for (const s of STATES) {
      await p.goto('file://' + path.join(dir, f) + '#' + s); await p.reload(); await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: path.join(out, `${f[0]}-${s}-${n}.png`), fullPage: true });
      const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (wide > 0) { bad++; console.log(`FAIL ${f} ${s} ${n}: page scrolls sideways by ${wide}px`); }
      if (s === 'front') {
        const y = await p.evaluate(() => { const e = document.querySelector('.view-front .primary'); return e ? e.getBoundingClientRect().bottom + scrollY : -1; });
        if (y < 0 || y > h) { bad++; console.log(`FAIL ${f} ${n}: main button bottom at ${y}, below the first screen ${h}`); } else console.log(`ok ${f} ${n}: main button within first screen (${Math.round(y)} of ${h})`);
        const moving = await p.evaluate(() => [...document.querySelectorAll('*')].filter(e => { const c = getComputedStyle(e); return c.animationName !== 'none' || (parseFloat(c.transitionDuration) > 0 && !e.matches('button, .btn, .row, [data-hover]')); }).length);
        if (moving) { bad++; console.log(`FAIL ${f} ${n}: ${moving} elements animate or transition that are not buttons or rows`); }
        for (const [id, good, wrong] of [['offbeat', 'penne', 'pizza'], ['fragments', 'rocks', 'rooks']]) {
          const pick = p.locator(`[data-box=${id}]`); if (await pick.count()) await pick.click();
          const box = p.locator(`.sample[data-sample=${id}]:visible`).first();
          await box.locator('input').fill(wrong); await box.locator('input').press('Enter');
          const r1 = await box.locator('.say').getAttribute('data-result');
          await box.locator('input').fill(good); await box.locator('input').press('Enter');
          const r2 = await box.locator('.say').getAttribute('data-result'); const n2 = await box.locator('.got li').count();
          if (r1 !== 'no' || r2 !== 'ok' || n2 !== 1) { bad++; console.log(`FAIL ${f} ${n} ${id}: wrong=${r1} good=${r2} accepted=${n2}`); } else console.log(`ok ${f} ${n} ${id}: "${wrong}" refused, "${good}" accepted`);
        }
        await p.screenshot({ path: path.join(out, `${f[0]}-played-${n}.png`), fullPage: true });
      }
    }
    if (errs.length) { bad++; console.log(`FAIL ${f} ${n}: ${errs.join(' | ')}`); }
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
}
