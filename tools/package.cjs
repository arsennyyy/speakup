'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { packager } = require('@electron/packager');

const root = path.resolve(__dirname, '..');
const cache = path.join(root, '.download-cache');
const temp = path.join(cache, 'packager');
const speechFiles = ['whisper-cli.exe', 'ggml-base.dll', 'ggml-cpu.dll', 'ggml.dll', 'whisper.dll',
  'ggml-base.en-q5_1.bin', 'LICENSE-whisper-cpp.txt', 'LICENSE-whisper-model.txt'];

async function build() {
  const resources = path.join(temp, 'speech');
  await fs.mkdir(resources, { recursive: true });
  for (const file of speechFiles) await fs.copyFile(path.join(root, 'runtime', file), path.join(resources, file));
  const built = await packager({
    dir: root,
    out: process.env.SPEAKUP_PACKAGE_OUT || root,
    tmpdir: temp,
    name: 'SpeakUp',
    appVersion: require('../package.json').version,
    platform: 'win32',
    arch: 'x64',
    electronVersion: require('electron/package.json').version,
    download: { cacheRoot: cache },
    extraResource: resources,
    icon: path.join(root, 'assets', 'speakup-teal.ico'),
    win32metadata: { CompanyName: 'SpeakUp', FileDescription: 'SpeakUp — English Studio', ProductName: 'SpeakUp' },
    asar: true,
    ignore: filename => /^\/assets\/audio(\/|$)/.test(filename)
      || (filename !== '' && !/^\/(src|assets)(\/|$)|^\/package\.json$/.test(filename)),
  });
  if (!built.length) throw new Error('Папка сборки уже существует. Выбери новый каталог для следующей сборки.');
  console.log(built.join('\n'));
}

build().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
