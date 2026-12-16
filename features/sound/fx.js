let ctx;
export function playFx(kind = 'pop') {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'pop' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(kind === 'pop' ? 540 : 420, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(kind === 'pop' ? 760 : 300, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  } catch (_) {}
}