const rate = 16000;

function makeWav(frames, sourceRate) {
  const count = frames.reduce((sum, frame) => sum + frame.length, 0);
  const merged = new Float32Array(count);
  let offset = 0;
  for (const frame of frames) {
    merged.set(frame, offset);
    offset += frame.length;
  }
  const ratio = sourceRate / rate;
  const length = Math.min(Math.floor(count / ratio), rate * 45);
  const writer = new DataView(new ArrayBuffer(44 + length * 2));
  const label = (at, text) => Array.from(text).forEach((character, i) => writer.setUint8(at + i, character.charCodeAt(0)));
  label(0, 'RIFF');
  writer.setUint32(4, writer.byteLength - 8, true);
  label(8, 'WAVE');
  label(12, 'fmt ');
  writer.setUint32(16, 16, true);
  writer.setUint16(20, 1, true);
  writer.setUint16(22, 1, true);
  writer.setUint32(24, rate, true);
  writer.setUint32(28, rate * 2, true);
  writer.setUint16(32, 2, true);
  writer.setUint16(34, 16, true);
  label(36, 'data');
  writer.setUint32(40, length * 2, true);
  let energy = 0;
  for (let i = 0; i < length; i++) {
    const begin = Math.floor(i * ratio);
    const end = Math.max(begin + 1, Math.floor((i + 1) * ratio));
    let sum = 0;
    for (let j = begin; j < end; j++) sum += merged[j];
    const sample = Math.max(-1, Math.min(1, sum / (end - begin)));
    energy += sample * sample;
    writer.setInt16(44 + i * 2, sample * 32767, true);
  }
  return { wav: new Uint8Array(writer.buffer), seconds: length / rate, rms: length ? Math.sqrt(energy / length) : 0 };
}

export async function beginRecording(level) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: {
    channelCount: 1, echoCancellation: true, noiseSuppression: true,
  } });
  const context = new AudioContext();
  try {
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    await context.audioWorklet.addModule(new URL('./audio-worklet.mjs', import.meta.url));
    const recorder = new AudioWorkletNode(context, 'speakup-recorder');
    source.connect(recorder).connect(context.destination);
    source.connect(analyser);
    await context.resume();
    const frames = [];
    const input = new Float32Array(analyser.fftSize);
    let frameId;
    let resolveStop;
    let stopped = false;
    recorder.port.onmessage = ({ data }) => {
      if (data.chunk) frames.push(data.chunk);
      if (data.stopped) resolveStop?.();
    };
    function tick() {
      analyser.getFloatTimeDomainData(input);
      const rms = Math.sqrt(input.reduce((sum, sample) => sum + sample * sample, 0) / input.length);
      frameId = requestAnimationFrame(tick);
      level(Math.min(1, rms * 10), rms, performance.now());
    }
    tick();
    return {
      async finish() {
        if (stopped) return null;
        stopped = true;
        cancelAnimationFrame(frameId);
        await new Promise(resolve => {
          const timeout = setTimeout(resolve, 350);
          resolveStop = () => { clearTimeout(timeout); resolve(); };
          recorder.port.postMessage('stop');
        });
        stream.getTracks().forEach(track => track.stop());
        await context.close();
        return makeWav(frames, context.sampleRate);
      },
    };
  } catch (error) {
    stream.getTracks().forEach(track => track.stop());
    await context.close();
    throw error;
  }
}
