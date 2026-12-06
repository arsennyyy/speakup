'use strict';

const { app, BrowserWindow, ipcMain, net, protocol, session } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawn } = require('node:child_process');

const root = app.isPackaged ? path.dirname(path.dirname(app.getPath('exe'))) : path.resolve(__dirname, '..');
const profile = process.env.SPEAKUP_DATA_DIR || path.join(root, 'profile');
const runtime = app.isPackaged ? path.join(process.resourcesPath, 'speech') : path.join(root, 'runtime');
const appFiles = path.resolve(__dirname, '..');
const homeUrl = 'speakup://app/src/index.html';
protocol.registerSchemesAsPrivileged([{
  scheme: 'speakup', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true },
}]);
fs.mkdirSync(path.join(profile, 'engine'), { recursive: true });
app.setPath('userData', profile);
app.setPath('sessionData', path.join(profile, 'engine'));
app.setAppLogsPath(path.join(profile, 'logs'));
app.setAppUserModelId('SpeakUp.Desktop');

let window;
let recognizer;

function isAppPage(value) {
  try {
    return new URL(value).href === homeUrl;
  } catch {
    return false;
  }
}

function speechStatus() {
  return fs.existsSync(path.join(runtime, 'whisper-cli.exe')) && fs.existsSync(path.join(runtime, 'ggml-base.en-q5_1.bin'));
}

function recognize(wav) {
  if (!speechStatus()) return Promise.resolve({ error: 'Движок распознавания отсутствует. Открой приложение из полной папки SpeakUp.' });
  if (recognizer) return Promise.resolve({ error: 'Подожди, пока закончится разбор предыдущего ответа.' });
  if (!(wav instanceof Uint8Array) || wav.byteLength < 8044 || wav.byteLength > 1_450_000) {
    return Promise.resolve({ error: 'Запиши ответ длиной от четверти секунды до 45 секунд.' });
  }
  const buffer = Buffer.from(wav);
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WAVE' ||
      buffer.readUInt16LE(22) !== 1 || buffer.readUInt32LE(24) !== 16000 || buffer.readUInt16LE(34) !== 16) {
    return Promise.resolve({ error: 'Не удалось прочитать запись микрофона.' });
  }

  return new Promise(resolve => {
    const child = spawn(path.join(runtime, 'whisper-cli.exe'), [
      '-m', 'ggml-base.en-q5_1.bin', '-f', '-', '-l', 'en', '-t', '4',
      '-bs', '2', '-bo', '2', '-nt', '-np', '-ng', '-nf', '-mc', '0', '-of', 'speakup',
    ], { cwd: runtime, windowsHide: true });
    recognizer = child;
    let output = '';
    const timeout = setTimeout(() => child.kill(), 35_000);
    const finish = result => {
      clearTimeout(timeout);
      if (recognizer === child) recognizer = null;
      resolve(result);
    };
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', data => { output += data; });
    child.stderr.resume();
    child.stdin.on('error', () => {});
    child.once('error', () => finish({ error: 'Windows не смогла запустить модуль распознавания.' }));
    child.once('close', code => {
      if (code !== 0) {
        finish({ error: 'Распознавание прервалось. Попробуй ещё раз с более коротким ответом.' });
        return;
      }
      const transcript = output.replace(/\[[^\]]+\]|\([^)]*\)|[♪♫]/g, ' ').replace(/\s+/g, ' ').trim();
      finish(/[a-z]/i.test(transcript) ? { transcript } : { error: 'Речь не разобралась. Проверь микрофон и попробуй ещё раз.' });
    });
    child.stdin.end(buffer);
  });
}

function createWindow() {
  window = new BrowserWindow({
    width: 1370, height: 900, minWidth: 820, minHeight: 640,
    title: 'SpeakUp',
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#0b1c1c', symbolColor: '#aac7bf', height: 35 },
    autoHideMenuBar: true,
    backgroundColor: '#0b1c1c',
    icon: path.join(__dirname, '..', 'assets', 'speakup-teal.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      sandbox: true,
      nodeIntegration: false,
      contextIsolation: true,
      spellcheck: false,
    },
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', event => event.preventDefault());
  window.webContents.on('will-attach-webview', event => event.preventDefault());
  window.loadURL(homeUrl);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!window || window.isDestroyed()) return;
    if (window.isMinimized()) window.restore();
    window.focus();
  });
  app.whenReady().then(() => {
    protocol.handle('speakup', request => {
      const { hostname, pathname } = new URL(request.url);
      if (hostname !== 'app' || !/^\/(src|assets)\/[a-z\d./_-]+$/i.test(pathname) || pathname.split('/').includes('..')) {
        return new Response(null, { status: 404 });
      }
      return net.fetch(pathToFileURL(path.join(appFiles, pathname.slice(1))).href);
    });
    session.defaultSession.setPermissionRequestHandler((contents, permission, callback, details) => {
      callback(isAppPage(contents.getURL()) && details.isMainFrame && permission === 'media'
        && details.mediaTypes?.length === 1 && details.mediaTypes[0] === 'audio');
    });
    session.defaultSession.setPermissionCheckHandler((contents, permission, _origin, details) =>
      isAppPage(contents?.getURL()) && details.isMainFrame && permission === 'media' && details.mediaType === 'audio');
    ipcMain.handle('speech:status', event => isAppPage(event.senderFrame?.url) && speechStatus());
    ipcMain.handle('speech:recognize', (event, audio) => {
      if (!isAppPage(event.senderFrame?.url)) throw new Error('Untrusted sender');
      return recognize(audio);
    });
    createWindow();
  });
  app.on('window-all-closed', () => app.quit());
  app.on('before-quit', () => recognizer?.kill());
}
