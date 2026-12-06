import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { audioManifest } from '../src/content.mjs';
import { coachingManifest } from '../src/coach.mjs';
import { routeAudio } from '../src/route-content.mjs';
import english from '../src/i18n-en.mjs';

const icons = [
  'activity', 'arrow-down', 'arrow-left', 'arrow-right', 'audio-lines', 'badge-check', 'bed-double', 'book-open',
  'briefcase-business', 'chart-no-axes-column-increasing', 'check', 'check-circle-2', 'chevron-right',
  'circle-play', 'clipboard-check', 'coffee', 'file-text', 'flame', 'headphones', 'headset', 'history',
  'house', 'info', 'keyboard', 'lightbulb', 'lock-keyhole', 'map-pin', 'messages-square', 'mic', 'pencil-line',
  'plane', 'play', 'presentation', 'rotate-ccw', 'scan-text', 'sparkles', 'square', 'target', 'timer',
  'triangle-alert', 'volume-2', 'volume-x', 'wand-sparkles', 'waveform', 'x',
];
const paths = {};
for (const name of icons) {
  try {
    const data = await readFile(new URL(`../node_modules/lucide-static/icons/${name}.svg`, import.meta.url), 'utf8');
    paths[name] = data.match(/<svg\b[^>]*>([\s\S]*)<\/svg>/)?.[1].trim();
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}
await writeFile(new URL('../src/icons.mjs', import.meta.url), `export default ${JSON.stringify(paths, null, 2)};\n`);

await mkdir(new URL('../assets/fonts/', import.meta.url), { recursive: true });
for (const subset of ['latin', 'cyrillic']) {
  await copyFile(
    new URL(`../node_modules/@fontsource-variable/manrope/files/manrope-${subset}-wght-normal.woff2`, import.meta.url),
    new URL(`../assets/fonts/manrope-${subset}.woff2`, import.meta.url),
  );
}
await copyFile(new URL('../node_modules/@fontsource-variable/manrope/LICENSE', import.meta.url), new URL('../assets/fonts/OFL.txt', import.meta.url));
await copyFile(new URL('../node_modules/lucide-static/LICENSE', import.meta.url), new URL('../assets/LICENSE-lucide.txt', import.meta.url));
const dialogue = Object.fromEntries(Object.entries(audioManifest()).map(([key, text]) => [key, ['en', text]]));
const originals = { ...dialogue, ...coachingManifest(), ...routeAudio() };
const translated = Object.fromEntries(Object.entries(originals)
  .filter(([, [language]]) => language === 'ru')
  .map(([key, [, text]]) => {
    if (!Object.hasOwn(english, text)) throw new Error(`Missing English narration: ${key}`);
    return [key + '-en', ['en', english[text]]];
  }));
await mkdir(new URL('../.download-cache/', import.meta.url), { recursive: true });
await writeFile(new URL('../.download-cache/lines.json', import.meta.url), JSON.stringify({ ...originals, ...translated }));
