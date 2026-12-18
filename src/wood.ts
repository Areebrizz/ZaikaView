/** Top-down walnut cafe table, drawn once on a canvas (no photos). Returns a data URL. */
function rng(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

export function woodDataUrl(w = 1400, h = 1000) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  const rand = rng(21);
  g.fillStyle = '#4a2e1b'; g.fillRect(0, 0, w, h);
  const planks = 5, ph = h / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * ph;
    const tone = [[92, 58, 34], [78, 48, 28], [100, 64, 38], [84, 52, 30], [70, 43, 25]][p];
    const lg = g.createLinearGradient(0, y0, w, y0 + ph);
    lg.addColorStop(0, `rgb(${tone[0] + 8},${tone[1] + 6},${tone[2] + 4})`);
    lg.addColorStop(0.5, `rgb(${tone[0]},${tone[1]},${tone[2]})`);
    lg.addColorStop(1, `rgb(${tone[0] - 10},${tone[1] - 8},${tone[2] - 6})`);
    g.fillStyle = lg; g.fillRect(0, y0, w, ph);
    g.save(); g.beginPath(); g.rect(0, y0, w, ph); g.clip();
    // grain runs along the plank
    for (let i = 0; i < 340; i++) {
      const yy = y0 + rand() * ph, amp = 1 + rand() * 6, fr = 0.002 + rand() * 0.006, phs = rand() * 6.28;
      const light = rand() > 0.6;
      g.strokeStyle = light ? `rgba(196,140,92,${0.04 + rand() * 0.1})` : `rgba(28,14,6,${0.06 + rand() * 0.2})`;
      g.lineWidth = 0.5 + rand() * 1.8;
      g.beginPath();
      for (let x = -10; x <= w + 10; x += 10) {
        const y = yy + Math.sin(x * fr + phs) * amp + Math.sin(x * fr * 2.7 + phs) * amp * 0.3;
        if (x === -10) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }
    // cathedral figure
    const cx = rand() * w, cy = y0 + ph * (0.3 + rand() * 0.4);
    for (let k = 1; k < 16; k++) {
      g.strokeStyle = `rgba(30,15,6,${0.16 - k * 0.008})`; g.lineWidth = 1.2;
      g.beginPath(); g.ellipse(cx, cy, 30 + k * 26, 4 + k * 3.2, 0, 0, Math.PI * 2); g.stroke();
    }
    g.restore();
    g.fillStyle = 'rgba(10,5,2,0.9)'; g.fillRect(0, y0 - 1, w, 2.5);
    g.fillStyle = 'rgba(255,220,180,0.05)'; g.fillRect(0, y0 + 1.5, w, 1);
  }
  // pendant light pool and falloff
  const light = g.createRadialGradient(w * 0.46, h * 0.5, 40, w * 0.46, h * 0.5, w * 0.62);
  light.addColorStop(0, 'rgba(255,214,160,0.20)'); light.addColorStop(0.45, 'rgba(0,0,0,0)'); light.addColorStop(1, 'rgba(0,0,0,0.75)');
  g.fillStyle = light; g.fillRect(0, 0, w, h);
  return c.toDataURL('image/jpeg', 0.86);
}
