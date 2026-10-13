// Bunyi notifikasi dua nada dengan Web Audio (tanpa file suara). Browser baru mengizinkan suara
// setelah pengguna pernah mengklik halaman, jadi AudioContext dibuka pada klik pertama.
let ctx;
const KEY = 'taskify-sound';

export const soundOn = () => {
  try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; }
};
export const setSound = (on) => {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch {}
};

function unlock() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
}
if (typeof window !== 'undefined') window.addEventListener('pointerdown', unlock, { once: true, capture: true });

export function chime({ force = false } = {}) {
  if (!force && !soundOn()) return;
  try {
    unlock();
    const t = ctx.currentTime;
    for (const [i, freq] of [880, 1318.5].entries()) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq;
      const s = t + i * 0.16;
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.25, s + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, s + 0.6);
      o.connect(g).connect(ctx.destination);
      o.start(s);
      o.stop(s + 0.65);
    }
  } catch {}
}
