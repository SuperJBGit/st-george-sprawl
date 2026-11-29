// Save the same two maps shown by coverage.html. Start Vite before running this tool.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { localUrl, withCapturePage } from './capture-page.mjs';

const base = localUrl(process.argv[2] ?? 5173, '/coverage.html');
if (!(await fetch(base)).ok) throw Error('Start the game dev server first.');
await withCapturePage(async ({ page, navigate, evaluate, waitFor }) => {
  const output = fileURLToPath(new URL('../.renders/', import.meta.url));
  await mkdir(output, {recursive:true});
  const setSize = height => page('Emulation.setDeviceMetricsOverride', {
    width:1480, height, deviceScaleFactor:2, mobile:false,
  });
  for (const [query, file] of [['?overview','campus-progress-map.png'], ['?overview=engineering','campus-progress-engineering.png']]) {
    await setSize(1030);
    await navigate(base + query);
    await waitFor("document.readyState === 'complete' && document.querySelector('#map')?.hasAttribute('viewBox') && document.querySelectorAll('#legend .keyRow').length > 3",
      'Map failed to draw at ' + query);
    const notice = await evaluate("document.querySelector('#notice')?.textContent?.trim()");
    if (notice) throw Error(notice);
    const extra = await evaluate("document.querySelector('aside').scrollHeight - document.querySelector('aside').clientHeight");
    if (extra > 0) await setSize(1030 + extra + 4);
    await evaluate("document.fonts.ready.then(() => new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))");
    const image = await page('Page.captureScreenshot', {format:'png'});
    await writeFile(join(output, file), Buffer.from(image.data, 'base64'));
    console.log(file);
  }
});
