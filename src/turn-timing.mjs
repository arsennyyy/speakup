export function turnTiming({ startLimit = 12_000, silence = 1150 } = {}) {
  let started;
  let streak;
  let lastVoice;
  let floor = .001;

  return (rms, now) => {
    started ??= now;
    if (rms >= Math.max(.005, floor * 3.2)) {
      streak ??= now;
      if (now - streak >= 125 || lastVoice !== undefined) lastVoice = now;
    } else {
      streak = undefined;
      if (lastVoice === undefined) floor = Math.min(.012, floor * .96 + rms * .04);
    }
    if (lastVoice !== undefined && now - lastVoice >= silence) return 'finished';
    if (lastVoice === undefined && now - started >= startLimit) return 'timeout';
    return null;
  };
}
