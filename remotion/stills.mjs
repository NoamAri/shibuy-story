// Render a few stills from one bundle: node stills.mjs 90 300 ...  -> out/f<frame>.jpg
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const opts = { serveUrl, id: process.env.COMP || 'ComeHome', browserExecutable: process.env.CHROME_PATH || null, chromiumOptions: { gl: 'swangle' } };
const composition = await selectComposition(opts);
for (const f of process.argv.slice(2).map(Number)) {
  await renderStill({ ...opts, composition, frame: f, output: `out/f${f}.jpg`, imageFormat: 'jpeg', jpegQuality: 85 });
  console.log('still', f);
}
