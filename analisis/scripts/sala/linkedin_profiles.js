// Needs playwright-core and lib.js from the browser-cdp skill in the same folder, and the dedicated Chrome on port 9222 with a LinkedIn session.
// One account, one tab: never run two copies at once. Resumable: profiles already saved with the full scroll
// (scroll: "full") or found missing (status: 404) are skipped; older partial captures are fetched again.
// The profile scrolls inside <main>, not the window, and lazy-loads experience, education and skills while it
// scrolls, so the reader scrolls <main> step by step until its height stops growing.
// Read-only: open each person's LinkedIn profile (the link they gave on the event platform) at a human pace
// and save the visible text of the profile. Stops at the first login wall or checkpoint.
// Usage: node li_profiles.js <people.json> <outDir> <start> <count>
const fs = require('fs');
const [, , peopleFile, outDir, startArg, countArg] = process.argv;
const people = JSON.parse(fs.readFileSync(peopleFile, 'utf8')).filter(p => p.linkedin_url);
const start = +startArg, count = +countArg;
const sleep = ms => new Promise(r => setTimeout(r, ms));
require('./lib').run(async ({ page }) => {
  for (const p of people.slice(start, start + count)) {
    const out = `${outDir}/${p.id}.json`;
    if (fs.existsSync(out)) {
      const prev = JSON.parse(fs.readFileSync(out, 'utf8'));
      if (prev.scroll === 'full' || prev.status === 404) { console.log('skip (done):', p.id); continue; }
    }
    await page.goto(p.linkedin_url, { waitUntil: 'load' }).catch(e => console.log('goto error', e.message.slice(0, 80)));
    await page.waitForTimeout(3500);
    const url = page.url();
    if (/authwall|checkpoint|\/login|uas\/login|challenge/.test(url)) { console.log('STOP: wall at', url.slice(0, 90)); break; }
    if (/linkedin\.com\/404/.test(url)) {
      fs.writeFileSync(out, JSON.stringify({ id: p.id, name: p.name, requested_url: p.linkedin_url, final_url: url.split('?')[0], status: 404, fetched_at: new Date().toISOString() }, null, 2), 'utf8');
      console.log('404 ', p.id); await sleep(6000 + Math.floor(Math.random() * 6000)); continue;
    }
    const main = page.locator('main').first();
    await page.mouse.move(600, 500);
    let last = 0, stable = 0;
    for (let i = 0; i < 80 && stable < 5; i++) {
      await page.mouse.wheel(0, 700); await page.waitForTimeout(600);
      const m = await main.evaluate(el => ({ h: el.scrollHeight, end: el.scrollTop + el.clientHeight >= el.scrollHeight - 40 })).catch(() => ({ h: 0, end: true }));
      stable = (m.h === last && m.end) ? stable + 1 : 0; last = m.h;
    }
    const text = (await main.count()) ? await main.innerText() : '';
    const title = await page.title();
    const links = await page.locator('main a[href^="http"]').evaluateAll(els => [...new Set(els.map(a => a.href))]
      .filter(h => !/linkedin\.com|licdn\.com/.test(h) || /linkedin\.com\/(company|school)\//.test(h)).map(h => h.split('?')[0]).slice(0, 60));
    fs.writeFileSync(out, JSON.stringify({ id: p.id, name: p.name, requested_url: p.linkedin_url, final_url: url.split('?')[0], title, scroll: 'full', fetched_at: new Date().toISOString(), text, links: [...new Set(links)] }, null, 2), 'utf8');
    console.log('ok', p.id.slice(0, 28).padEnd(28), '| chars', String(text.length).padStart(6), '| links', links.length, '|', title.slice(0, 50).replace(/[^\x20-\x7e]/g, '?'));
    await sleep(6000 + Math.floor(Math.random() * 6000));
  }
}, { port: 9222, newPage: true });
