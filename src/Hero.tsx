import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import qrcode from 'qrcode-generator';
import { woodDataUrl } from './wood';

const base = import.meta.env.BASE_URL;
export const DISHES = [
  { id: 'biryani', label: 'Biryani', src: `${base}dishes/biryani.webp`, glow: '#ff6b1a' },
  { id: 'karahi', label: 'Karahi', src: `${base}dishes/karahi.webp`, glow: '#18a558' },
  { id: 'zinger', label: 'Zinger', src: `${base}dishes/zinger.webp`, glow: '#e3242b' },
] as const;

export const QR_TEXT = 'https://wa.me/923238177564';
const LOOP = 8; // seconds per dish

type P = { x: number; y: number; vx: number; vy: number; life: number; age: number; size: number; color: string; square: boolean };

export function useQr(text: string) {
  return useMemo(() => {
    const q = qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(); const dark: [number, number][] = []; let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) { dark.push([c, r]); d += `M${c} ${r}h1v1h-1z`; }
    return { n, d, dark };
  }, [text]);
}

export default function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const mainEl = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const qrEl = useRef<SVGSVGElement>(null);
  const dishEl = useRef<HTMLDivElement>(null);
  const userEl = useRef<HTMLDivElement>(null);
  const pctEl = useRef<HTMLSpanElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const resumeT = useRef<number>(0);
  const [active, setActive] = useState(0);
  const [wood, setWood] = useState('');
  const qr = useQr(QR_TEXT);
  const particles = useRef<P[]>([]);
  const reduce = useMemo(() => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  useEffect(() => { setWood(woodDataUrl()); }, []);

  /* particles: one canvas over the table, drawn on GSAP's ticker */
  useEffect(() => {
    const cv = canvas.current!, st = stage.current!;
    const ctx = cv.getContext('2d')!;
    const fit = () => { const r = st.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2); cv.width = r.width * dpr; cv.height = r.height * dpr; cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const ro = new ResizeObserver(fit); ro.observe(st); fit();
    const tick = (_t: number, dt: number) => {
      const s = dt / 1000, list = particles.current;
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (!list.length) return;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]; p.age += s;
        if (p.age >= p.life) { list.splice(i, 1); continue; }
        p.vy += 260 * s * (p.square ? -0.35 : 1); p.vx *= 0.985; p.x += p.vx * s; p.y += p.vy * s;
        const k = 1 - p.age / p.life;
        ctx.globalAlpha = Math.min(1, k * 1.4);
        ctx.fillStyle = p.color;
        const sz = p.size * (p.square ? k : 0.4 + k * 0.6);
        if (p.square) ctx.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz);
        else { ctx.beginPath(); ctx.arc(p.x, p.y, sz, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    };
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); ro.disconnect(); };
  }, []);

  const local = (el: Element) => { const a = el.getBoundingClientRect(), b = stage.current!.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; };

  /** the printed QR breaks into its own modules and drifts up */
  const dissolve = () => {
    if (!qrEl.current) return;
    const r = local(qrEl.current), cell = r.w / (qr.n + 2);
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    qr.dark.forEach(([c, rr]) => {
      const x = r.x + (c + 1.5) * cell, y = r.y + (rr + 1.5) * cell;
      const ang = Math.atan2(y - cy, x - cx), sp = 40 + Math.random() * 160;
      particles.current.push({ x, y, vx: Math.cos(ang) * sp + (Math.random() - 0.5) * 60, vy: Math.sin(ang) * sp - 60 - Math.random() * 120, life: 0.7 + Math.random() * 0.7, age: 0, size: cell * 0.95, color: Math.random() > 0.78 ? '#ff6b1a' : '#2a211a', square: true });
    });
  };

  /** sparks when the dish lands */
  const burst = (color: string) => {
    if (!dishEl.current) return;
    const r = local(dishEl.current), cx = r.x + r.w / 2, cy = r.y + r.h / 2, R = r.w * 0.36;
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2, sp = 160 + Math.random() * 380;
      particles.current.push({ x: cx + Math.cos(a) * R * 0.6, y: cy + Math.sin(a) * R * 0.6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, life: 0.6 + Math.random() * 0.7, age: 0, size: 1.2 + Math.random() * 2.6, color: Math.random() > 0.5 ? color : '#fff3e0', square: false });
    }
  };

  /** one full scan for one dish; chains to the next dish */
  const run = (i: number) => {
    const d = DISHES[i];
    setActive(i);
    tlRef.current?.kill();
    particles.current.length = 0;
    const q = gsap.utils.selector(stage);
    gsap.set(userEl.current, { rotate: 0, scale: 1 });
    const tl = gsap.timeline({ onComplete: () => run((i + 1) % DISHES.length) });
    tlRef.current = tl;
    tl.set(q('.dish'), { scale: 0.25, opacity: 0, rotate: -25, filter: 'blur(12px)' }, 0)
      .set(q('.shadow'), { scale: 0.3, opacity: 0 }, 0)
      .set(q('.qr-card'), { opacity: 0, scale: 0.86, rotate: -8 }, 0)
      .set(q('.ctl'), { opacity: 0, scale: 0.6 }, 0)
      .set(q('.ph-qr'), { opacity: 0, scale: 0.9 }, 0)
      .set(q('.ph-brackets'), { opacity: 0, scale: 1.5 }, 0)
      .set(q('.ph-detect, .ph-placed'), { xPercent: -50 }, 0)
      .set(q('.ph-detect, .ph-bar'), { opacity: 0, y: 8 }, 0)
      .set(q('.ph-fill'), { scaleX: 0 }, 0)
      .set(q('.ph-dish, .ph-placed'), { opacity: 0, scale: 0.6 }, 0)
      .set(q('.laser'), { opacity: 0, top: '0%' }, 0)
      .set(q('.ph-placed'), { y: -18 }, 0)
      .call(() => { if (pctEl.current) pctEl.current.textContent = '0%'; }, [], 0)
      .to(q('.glow'), { backgroundColor: d.glow, duration: 1.1, ease: 'power2.out' }, 0)
      .to(mainEl.current, { '--tint': d.glow, duration: 1.4, ease: 'power2.inOut' }, 0)
      .to(q(`.bw:not(.bw-${i}) .bw-ch`), { yPercent: -70, opacity: 0, duration: 0.45, stagger: 0.025, ease: 'power2.in' }, 0)
      .fromTo(q(`.bw-${i} .bw-ch`), { yPercent: 90, opacity: 0, rotateX: -70 }, { yPercent: 0, opacity: 1, rotateX: 0, duration: 1.1, stagger: 0.05, ease: 'expo.out' }, 0.25)
      // 1. the QR is on the table, the phone finds it
      .to(q('.qr-card'), { opacity: 1, scale: 1, rotate: -6, duration: 0.55, ease: 'power3.out' }, 0.05)
      .to(q('.ph-qr'), { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' }, 0.15)
      .to(q('.ph-brackets'), { opacity: 1, scale: 1, duration: 0.45, ease: 'expo.out' }, 0.5)
      .to(q('.ph-detect'), { opacity: 1, y: 0, duration: 0.3 }, 0.75)
      // 2. laser, fast, twice
      .set(q('.t-laser'), { opacity: 1 }, 0.95)
      .fromTo(q('.t-laser'), { top: '0%' }, { top: '100%', duration: 0.32, ease: 'power1.inOut', repeat: 1 }, 0.95)
      .to(q('.t-laser'), { opacity: 0, duration: 0.12 }, 1.6)
      .set(q('.ph-laser'), { opacity: 1 }, 0.55)
      .fromTo(q('.ph-laser'), { top: '0%' }, { top: '100%', duration: 0.42, ease: 'sine.inOut', repeat: 4, yoyo: true }, 0.55)
      .to(q('.ph-laser'), { opacity: 0, duration: 0.15 }, 2.6)
      .fromTo(q('.ph-brackets'), { opacity: 1 }, { opacity: 0.45, duration: 0.2, repeat: 5, yoyo: true }, 1.0)
      // 3. scanning 0 to 100 in one second
      .to(q('.ph-bar'), { opacity: 1, y: 0, duration: 0.2 }, 1.55)
      .fromTo(q('.ph-fill'), { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power1.inOut', onUpdate() { if (pctEl.current) pctEl.current.textContent = Math.round(this.progress() * 100) + '%'; } }, 1.6)
      // 4. the QR dissolves, the dish materialises
      .call(dissolve, [], 2.65)
      .set(q('.qr-card'), { opacity: 0 }, 2.66)
      .to(q('.ph-qr, .ph-brackets, .ph-detect, .ph-bar'), { opacity: 0, scale: 1.15, duration: 0.35, ease: 'power2.in' }, 2.62)
      .to(q('.dish'), { scale: 1, opacity: 1, rotate: 0, filter: 'blur(0px)', duration: 0.95, ease: 'back.out(1.6)' }, 2.85)
      .call(() => burst(d.glow), [], 2.95)
      .to(q('.shadow'), { scale: 1, opacity: 1, duration: 0.9, ease: 'power3.out' }, 2.85)
      .to(q('.ph-dish'), { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.6)' }, 2.95)
      .to(q('.ph-placed'), { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(1.8)' }, 3.1)
      // 5. the controls float in
      .to(q('.ctl'), { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2.2)', stagger: 0.14 }, 3.45)
      .to(q('.dish'), { rotate: 32, duration: 3.3, ease: 'sine.inOut' }, 3.8)
      // 6. out, next dish
      .to(q('.ctl'), { opacity: 0, scale: 0.8, duration: 0.3, stagger: 0.05 }, 7.05)
      .to(q('.dish'), { scale: 0.2, opacity: 0, filter: 'blur(8px)', duration: 0.6, ease: 'power2.in' }, 7.2)
      .to(q('.shadow'), { scale: 0.3, opacity: 0, duration: 0.6, ease: 'power2.in' }, 7.2)
      .to(q('.ph-dish, .ph-placed'), { opacity: 0, scale: 0.8, duration: 0.4 }, 7.2)
      .to({}, { duration: LOOP - 7.8 }, 7.8);
    if (reduce) { tl.pause(); tl.seek(5.2); }
  };

  useEffect(() => { if (wood) run(0); return () => { tlRef.current?.kill(); window.clearTimeout(resumeT.current); }; // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wood]);

  /* drag to rotate, pinch or wheel to resize; the loop waits while the guest plays */
  const hold = () => { tlRef.current?.pause(); window.clearTimeout(resumeT.current); };
  const release = () => { window.clearTimeout(resumeT.current); if (!reduce) resumeT.current = window.setTimeout(() => tlRef.current?.resume(), 2600); };
  useEffect(() => {
    const el = userEl.current!; const pts = new Map<number, { x: number; y: number }>();
    let lastA = 0, pinch0 = 0, s0 = 1;
    const centre = () => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    const ang = (e: { x: number; y: number }) => { const c = centre(); return Math.atan2(e.y - c.y, e.x - c.x) * 180 / Math.PI; };
    const down = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); hold();
      if (pts.size === 1) lastA = ang({ x: e.clientX, y: e.clientY });
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); s0 = Number(gsap.getProperty(el, 'scale')); }
    };
    const move = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { const [a, b] = [...pts.values()]; gsap.to(el, { scale: gsap.utils.clamp(0.6, 1.5, s0 * Math.hypot(a.x - b.x, a.y - b.y) / pinch0), duration: 0.2, overwrite: 'auto' }); return; }
      const a = ang({ x: e.clientX, y: e.clientY }); let dA = a - lastA; if (dA > 180) dA -= 360; if (dA < -180) dA += 360; lastA = a;
      gsap.set(el, { rotate: `+=${dA}` });
    };
    const up = (e: PointerEvent) => { pts.delete(e.pointerId); if (!pts.size) release(); };
    const wheel = (e: WheelEvent) => { e.preventDefault(); hold(); const s = Number(gsap.getProperty(el, 'scale')); gsap.to(el, { scale: gsap.utils.clamp(0.6, 1.5, s * (e.deltaY < 0 ? 1.08 : 0.93)), duration: 0.25, overwrite: 'auto' }); release(); };
    const key = (e: KeyboardEvent) => {
      const map: Record<string, () => void> = { ArrowLeft: () => gsap.to(el, { rotate: '-=20', duration: 0.3 }), ArrowRight: () => gsap.to(el, { rotate: '+=20', duration: 0.3 }), '+': () => gsap.to(el, { scale: Math.min(1.5, Number(gsap.getProperty(el, 'scale')) * 1.1), duration: 0.25 }), '-': () => gsap.to(el, { scale: Math.max(0.6, Number(gsap.getProperty(el, 'scale')) * 0.9), duration: 0.25 }) };
      if (map[e.key]) { e.preventDefault(); hold(); map[e.key](); release(); }
    };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false }); el.addEventListener('keydown', key);
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel); el.removeEventListener('keydown', key); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const d = DISHES[active];

  return (
    <main ref={mainEl} className="relative min-h-[100svh] overflow-hidden bg-coal" style={{ ['--tint' as string]: DISHES[0].glow }}>
      {/* the whole hero takes the colour of the dish */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: 'radial-gradient(75% 85% at 68% 58%, color-mix(in srgb, var(--tint) 30%, transparent), transparent 72%), radial-gradient(60% 70% at 0% 100%, color-mix(in srgb, var(--tint) 16%, transparent), transparent 70%)' }} />
      <header className="absolute inset-x-0 top-0 z-30 flex h-20 items-center justify-between px-[clamp(20px,4vw,64px)]">
        <a href="#top" className="flex items-center gap-3 font-display text-[22px] uppercase tracking-wide">
          <svg viewBox="0 0 64 64" className="size-8" aria-hidden="true"><g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M6 20V11a5 5 0 0 1 5-5h9M44 6h9a5 5 0 0 1 5 5v9M58 44v9a5 5 0 0 1-5 5h-9M20 58h-9a5 5 0 0 1-5-5v-9" stroke="#ff6b1a" strokeWidth="5" /><circle cx="32" cy="32" r="15" stroke="#fff8ec" strokeWidth="4.5" /></g><circle cx="32" cy="32" r="4" fill="#ff6b1a" /></svg>
          Zaika View
        </a>
        <a href="#demo" className="btn btn-ghost !min-h-11 !px-5 text-[14px] max-sm:hidden">Book a Demo</a>
      </header>

      <section id="top" className="relative grid min-h-[100svh] lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)]">
        {/* LEFT 40% */}
        <div className="relative z-20 flex items-center px-[clamp(20px,4vw,64px)] pb-4 pt-24 lg:py-24">
          <div className="max-w-[36rem]">
            <h1 className="font-display text-[clamp(3.2rem,7.2vw,8rem)] uppercase leading-[0.9] tracking-[0.005em]">
              See it.<br />Before you<br /><span className="text-saffron">taste it.</span>
            </h1>
            <p className="mt-5 lg:mt-7 max-w-[26rem] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-relaxed text-cream-2">Scan the QR. See the dish live on your table. In real size.</p>
            <div className="mt-6 lg:mt-9 flex flex-wrap gap-3">
              <a href="#demo" className="btn btn-primary">Book a Demo</a>
              <a href="#how" className="btn btn-ghost">How it Works</a>
            </div>
            <p className="mt-5 lg:mt-10 flex items-center gap-3 text-[14px] text-cream-2"><span className="h-px w-8 bg-saffron" aria-hidden="true" />Trusted by cafes in Karachi</p>
          </div>
        </div>

        {/* RIGHT 60%: the scan */}
        <div ref={stage} className="relative min-h-[620px] overflow-hidden max-lg:h-[104vw] max-lg:max-h-[720px] max-lg:min-h-[420px] max-lg:-mt-4 lg:min-h-[100svh]" aria-label={`Animation: a phone scans the table QR and ${d.label.toLowerCase()} appears on the table at real size`} role="img">
          {/* the table */}
          <div className="absolute inset-0 max-lg:[mask-image:linear-gradient(to_bottom,transparent,#000_22%)]">
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: wood ? `url(${wood})` : undefined, maskImage: 'radial-gradient(120% 95% at 55% 52%, #000 48%, transparent 80%)', WebkitMaskImage: 'radial-gradient(120% 95% at 55% 52%, #000 48%, transparent 80%)' }} />
          <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-coal to-transparent max-lg:hidden" />

          <div className="pointer-events-none absolute inset-0 mix-blend-color opacity-[0.32]" style={{ backgroundColor: 'var(--tint)', maskImage: 'radial-gradient(120% 95% at 55% 52%, #000 48%, transparent 80%)', WebkitMaskImage: 'radial-gradient(120% 95% at 55% 52%, #000 48%, transparent 80%)' }} />
          <div className="pointer-events-none absolute inset-0 mix-blend-overlay opacity-50" style={{ background: 'radial-gradient(65% 70% at 42% 58%, var(--tint), transparent 75%)' }} />
          </div>
          {/* dish glow */}
          <div className="glow pointer-events-none absolute left-[40%] top-[58%] size-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 mix-blend-screen blur-[90px]" style={{ backgroundColor: DISHES[0].glow }} />
          {/* giant dish name behind the dish */}
          <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_right,transparent,#000_28%)]" aria-hidden="true">
          <div className="pointer-events-none absolute left-[52%] top-[56%] -translate-x-1/2 -translate-y-1/2 select-none [perspective:800px] max-lg:left-1/2 max-lg:top-[24%]">
            {DISHES.map((x, i) => (
              <p key={x.id} className={`bw bw-${i} absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-display text-[38vw] uppercase leading-none tracking-[0.01em] text-cream/[0.12] lg:text-[22vw]`}>
                {x.label.split('').map((ch, k) => <span key={k} className="bw-ch inline-block opacity-0">{ch}</span>)}
              </p>
            ))}
          </div>
          </div>

          {/* the spot on the table */}
          <div className="absolute left-[40%] top-[58%] aspect-square w-[min(51%,58vh)] -translate-x-1/2 -translate-y-1/2 max-lg:left-[35%] max-lg:top-[56%] max-lg:w-[58%]">
            <div className="shadow absolute inset-[10%] translate-y-[7%] rounded-full bg-black/55 blur-[34px]" />
            <div className="qr-card absolute inset-[24%] rounded-[6%] bg-[#f6efe2] p-[5%] shadow-[0_18px_40px_-10px_rgba(0,0,0,.8)]">
              <svg ref={qrEl} viewBox={`-1 -1 ${qr.n + 2} ${qr.n + 2}`} className="size-full" shapeRendering="crispEdges" aria-hidden="true"><path d={qr.d} fill="#1b1612" /></svg>
              <div className="absolute inset-[5%]"><div className="laser t-laser" /></div>
            </div>
            <div ref={dishEl} className="dish absolute inset-0 opacity-0">
              <div ref={userEl} tabIndex={0} aria-label={`${d.label}. Drag to rotate, pinch or scroll to resize, or use arrow keys and plus and minus.`} className="size-full cursor-grab touch-none active:cursor-grabbing">
                <img src={d.src} alt="" draggable={false} className="size-full select-none object-contain [filter:drop-shadow(0_3px_3px_rgba(0,0,0,.55))_drop-shadow(0_14px_16px_rgba(0,0,0,.45))_drop-shadow(0_34px_46px_rgba(0,0,0,.4))]" />
              </div>
            </div>
            {/* floating controls */}
            <div className="ctl chip absolute left-[-6%] top-[6%] opacity-0"><RotateIcon />Drag to Rotate</div>
            <div className="ctl chip absolute bottom-[14%] left-[-12%] opacity-0"><PinchIcon />Pinch to Resize</div>
            <div className="ctl absolute bottom-[-2%] left-1/2 -ml-[70px] w-[140px] opacity-0"><span className="chip !bg-saffron !text-[#1a0b02] !shadow-none"><CheckIcon />True to Scale</span></div>
          </div>

          <canvas ref={canvas} className="pointer-events-none absolute inset-0" aria-hidden="true" />

          {/* the phone */}
          <motion.div drag dragMomentum={false} dragElastic={0.15} whileDrag={{ scale: 1.03 }}
            className="absolute right-[9%] top-[10%] z-10 w-[clamp(168px,16vw,250px)] cursor-grab active:cursor-grabbing max-lg:right-[3%] max-lg:top-[6%] max-lg:w-[30%]"
            style={{ perspective: 1200 }}>
            <motion.div animate={reduce ? undefined : { y: [0, -10, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              style={{ rotateX: 18, rotateY: -22, rotateZ: 8, transformStyle: 'preserve-3d' }}>
              <Phone wood={wood} qr={qr} active={active} pctEl={pctEl} onPick={(i) => run(i)} />
            </motion.div>
          </motion.div>
        </div>
      </section>
      {/* soft hand-off into the next section */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-coal lg:h-48 lg:via-coal/70" aria-hidden="true" />
    </main>
  );
}

function Phone({ wood, qr, active, pctEl, onPick }: { wood: string; qr: { n: number; d: string }; active: number; pctEl: React.RefObject<HTMLSpanElement | null>; onPick: (i: number) => void }) {
  const d = DISHES[active];
  return (
    <div className="relative aspect-[9/19.5] rounded-[16%/7.4%] bg-[linear-gradient(145deg,#3a3734,#121110_45%,#2a2725)] p-[3.2%] shadow-[0_50px_80px_-20px_rgba(0,0,0,.9),0_0_0_1px_rgba(255,255,255,.08)]">
      <span className="absolute -right-[1.4%] top-[22%] h-[12%] w-[1.4%] rounded-r bg-[#2c2a27]" aria-hidden="true" />
      <span className="absolute -left-[1.4%] top-[18%] h-[7%] w-[1.4%] rounded-l bg-[#2c2a27]" aria-hidden="true" />
      <div className="relative size-full overflow-hidden rounded-[13%/6%] bg-[#1a120c] [container-type:inline-size]">
        {/* camera view of the table */}
        <div className="absolute inset-0 bg-[length:420%] bg-[position:38%_60%]" style={{ backgroundImage: wood ? `url(${wood})` : undefined }} />
        <div className="absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_45%,transparent_40%,rgba(0,0,0,.55))]" />
        {/* status bar and island */}
        <div className="absolute left-1/2 top-[2.2%] h-[3.6%] w-[30%] -translate-x-1/2 rounded-full bg-black" />
        <p className="absolute left-0 right-0 top-[8.5%] text-center text-[4.4cqw] font-semibold tracking-[0.12em] text-cream/85">ZAIKA VIEW AR</p>

        {/* QR in view */}
        <div className="absolute left-1/2 top-[40%] aspect-square w-[74%] -translate-x-1/2 -translate-y-1/2">
          <div className="ph-qr absolute inset-[12%] rounded-[6%] bg-[#f6efe2] p-[6%] opacity-0 shadow-[0_0_0_1.5cqw_rgba(255,107,26,.25)]">
            <svg viewBox={`-1 -1 ${qr.n + 2} ${qr.n + 2}`} className="size-full" shapeRendering="crispEdges" aria-hidden="true"><path d={qr.d} fill="#1b1612" /></svg>
            <div className="absolute inset-[6%]"><div className="laser ph-laser" /></div>
          </div>
          <svg className="ph-brackets absolute inset-0 size-full opacity-0" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round">
            <path d="M4 22V8a4 4 0 0 1 4-4h14M78 4h14a4 4 0 0 1 4 4v14M96 78v14a4 4 0 0 1-4 4H78M22 96H8a4 4 0 0 1-4-4V78" />
          </svg>
          <p className="ph-detect absolute -bottom-[12%] left-1/2 whitespace-nowrap rounded-full bg-white px-[5cqw] py-[1.6cqw] text-[4.2cqw] font-bold tracking-[0.08em] text-black opacity-0">QR DETECTED</p>
          {/* the dish, seen through the phone */}
          <img src={d.src} alt="" className="ph-dish absolute inset-[2%] size-[96%] object-contain opacity-0 drop-shadow-[0_14px_14px_rgba(0,0,0,.6)]" />
        </div>
        <div className="ph-bar absolute left-[12%] right-[12%] top-[70%] opacity-0">
          <div className="flex justify-between text-[4cqw] font-semibold tracking-[0.08em] text-cream"><span>SCANNING...</span><span ref={pctEl} className="tabular-nums">0%</span></div>
          <div className="mt-[2.4cqw] h-[1.6cqw] overflow-hidden rounded-full bg-white/20"><div className="ph-fill h-full origin-left scale-x-0 rounded-full bg-saffron shadow-[0_0_10px_#ff6b1a]" /></div>
        </div>
        <div className="ph-placed absolute left-1/2 top-[13%] flex w-[86%] items-center gap-[3cqw] rounded-[5cqw] bg-white/92 p-[2.6cqw] pr-[4cqw] text-black opacity-0 shadow-[0_10px_24px_rgba(0,0,0,.45)] backdrop-blur" role="status">
          <span className="grid size-[10cqw] shrink-0 place-items-center rounded-full" style={{ backgroundColor: d.glow }}><svg viewBox="0 0 24 24" className="size-[6cqw] text-white" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
          <span className="min-w-0 leading-tight"><b className="block text-[4.6cqw]">Dish Loaded</b><span className="block truncate text-[3.6cqw] text-black/60">{d.label} · true to scale</span></span>
        </div>

        {/* dish picker */}
        <div className="absolute inset-x-[5%] bottom-[4.5%] flex justify-between gap-[1.6cqw] rounded-full bg-black/55 p-[1.6cqw] backdrop-blur" role="group" aria-label="Choose a dish to scan">
          {DISHES.map((x, i) => (
            <button key={x.id} type="button" onPointerDown={(e) => e.stopPropagation()} onClick={() => onPick(i)} aria-pressed={active === i}
              className={`flex-1 rounded-full py-[2.6cqw] text-[3.7cqw] font-bold tracking-[0.06em] transition-colors ${active === i ? 'text-[#140802]' : 'text-cream/80 hover:text-cream'}`}
              style={active === i ? { backgroundColor: x.glow } : undefined}>{x.label.toUpperCase()}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

const RotateIcon = () => (<svg viewBox="0 0 24 24" className="size-4 text-saffron" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66" /><path d="M20 4v4h-4" /></svg>);
const PinchIcon = () => (<svg viewBox="0 0 24 24" className="size-4 text-saffron" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6" /></svg>);
const CheckIcon = () => (<svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>);
