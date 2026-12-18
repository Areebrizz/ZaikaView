import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DISHES, QR_TEXT, useQr } from './Hero';

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  { n: '01', title: 'Scan the QR', body: 'Every table gets a QR card. Guests point the phone camera they already have. No app, no sign-up.' },
  { n: '02', title: 'See it live', body: 'The dish appears on their table at its real size. They turn it, zoom in and check the portion.' },
  { n: '03', title: 'Order with confidence', body: 'Guests order what they saw. Fewer surprises at the table, fewer plates sent back.' },
];

export default function HowItWorks() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { el.classList.add('hiw-static'); return; }

    const mm = gsap.matchMedia();
    mm.add({ wide: '(min-width: 1024px)', narrow: '(max-width: 1023.98px)' }, (ctx) => {
      const wide = ctx.conditions!.wide;
      gsap.set(q('.hiw-head > *'), { y: 40, opacity: 0 });
      gsap.to(q('.hiw-head > *'), { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: q('.hiw-head')[0], start: 'top 85%' } });

      gsap.fromTo(q('.hiw-giant'), { xPercent: 4 }, { xPercent: -46, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
      const steps = q('.hiw-step');
      const bodies = q('.hiw-body');
      gsap.set(bodies, { opacity: 0.28, y: 36 });
      gsap.set(q('.hiw-pill'), { opacity: 0, y: 14, scale: 0.92 });
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: q('.hiw-track')[0], start: wide ? 'top 78%' : 'top 70%', end: wide ? 'bottom 55%' : 'bottom 65%', scrub: 0.6 },
      });
      tl.fromTo(q('.hiw-fill'), wide ? { scaleX: 0 } : { scaleY: 0 }, wide ? { scaleX: 1, duration: 3 } : { scaleY: 1, duration: 3 }, 0);
      steps.forEach((s, i) => {
        const at = i * 0.95;
        tl.to(bodies[i], { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, at)
          .to(s.querySelector('.hiw-num'), { color: '#ff6b1a', webkitTextStrokeColor: '#ff6b1a', duration: 0.35 }, at + 0.15)
          .to(s.querySelector('.hiw-node'), { backgroundColor: '#ff6b1a', scale: 1, duration: 0.3 }, at + 0.1);
      });
      tl.to(q('.hiw-pill'), { opacity: 1, y: 0, scale: 1, duration: 0.35, stagger: 0.16, ease: 'back.out(2)' }, 2.1);
      return () => tl.kill();
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="how" className="relative -mt-10 overflow-x-clip px-[clamp(20px,4vw,64px)] pb-[clamp(40px,4.5vw,64px)] pt-[clamp(88px,11vw,160px)]" aria-labelledby="how-title">
      {/* giant type, drifting sideways with the scroll */}
      <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent)]" aria-hidden="true"><p className="hiw-giant pointer-events-none absolute left-0 top-[clamp(40px,5vw,80px)] select-none whitespace-nowrap font-display text-[34vw] uppercase leading-none text-cream/[0.045] lg:text-[21vw]" aria-hidden="true">Scan · See · Order</p></div>
      <div className="hiw-head relative grid items-end gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <p className="mb-5 flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.18em] text-saffron"><span className="h-px w-8 bg-saffron" aria-hidden="true" />How it works</p>
          <h2 id="how-title" className="font-display text-[clamp(3rem,6.4vw,6.6rem)] uppercase leading-[0.92]">Three steps.<br /><span className="text-cream-2">No app.</span></h2>
        </div>
        <p className="max-w-[28rem] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-relaxed text-cream-2 lg:justify-self-end lg:pb-3">Guests use the camera already on their phone. Nothing to download, nothing to learn, and it works on any table you put a card on.</p>
      </div>

      <div className="hiw-track relative mt-[clamp(56px,7vw,104px)]">
        {/* the line: horizontal on desktop, vertical on phones */}
        <div className="absolute left-0 right-0 top-[7px] h-px bg-cream/15 max-lg:bottom-0 max-lg:left-[7px] max-lg:right-auto max-lg:top-0 max-lg:h-auto max-lg:w-px" aria-hidden="true">
          <div className="hiw-fill absolute inset-0 origin-left bg-saffron shadow-[0_0_12px_#ff6b1a] max-lg:origin-top" />
        </div>

        <ol className="grid gap-x-[clamp(24px,3.4vw,56px)] gap-y-16 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.n} className="hiw-step relative max-lg:pl-10">
              <span className="hiw-node absolute left-0 top-0 block size-[15px] scale-75 rounded-full bg-[#3a3632] ring-4 ring-coal" aria-hidden="true" />
              <div className="hiw-body lg:pt-12">
                <span className="hiw-num block font-display text-[clamp(4.5rem,7vw,7.5rem)] leading-none text-transparent [-webkit-text-stroke:1.5px_rgb(255_248_236/.32)]" aria-hidden="true">{s.n}</span>
                <div className="relative mt-6 aspect-[5/4] w-full max-w-[420px] max-lg:max-w-[330px]" aria-hidden="true">
                  {i === 0 && <ScanViz />}
                  {i === 1 && <LiveViz />}
                  {i === 2 && <OrderViz />}
                </div>
                <h3 className="mt-7 font-display text-[clamp(1.8rem,2.3vw,2.4rem)] uppercase leading-none">{s.title}</h3>
                <p className="mt-3 max-w-[24rem] leading-relaxed text-cream-2">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="relative mt-[clamp(64px,8vw,112px)] flex flex-wrap items-center justify-between gap-6 pt-8">
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cream/15 to-transparent" aria-hidden="true" />
        <p className="font-display text-[clamp(1.6rem,2.4vw,2.4rem)] uppercase leading-none">Want to see it on <span className="text-saffron">your</span> table?</p>
        <a href="#demo" className="btn btn-primary">Book a Demo</a>
      </div>
    </section>
  );
}

/* 01: a QR card on the table with brackets and the looping laser */
function ScanViz() {
  const qr = useQr(QR_TEXT);
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="absolute size-[70%] rounded-full bg-saffron/15 blur-[60px]" />
      <div className="relative aspect-square w-[44%] -rotate-6">
        <div className="absolute inset-0 rounded-[7%] bg-[#f6efe2] p-[7%] shadow-[0_24px_40px_-12px_rgba(0,0,0,.9)]">
          <svg viewBox={`-1 -1 ${qr.n + 2} ${qr.n + 2}`} className="size-full" shapeRendering="crispEdges"><path d={qr.d} fill="#1b1612" /></svg>
          <div className="absolute inset-[7%] overflow-visible"><div className="laser hiw-laser" /></div>
        </div>
        <svg className="absolute -inset-[16%] size-[132%]" viewBox="0 0 100 100" fill="none" stroke="#fff8ec" strokeWidth="2.2" strokeLinecap="round">
          <path d="M4 20V8a4 4 0 0 1 4-4h12M80 4h12a4 4 0 0 1 4 4v12M96 80v12a4 4 0 0 1-4 4H80M20 96H8a4 4 0 0 1-4-4V80" />
        </svg>
      </div>
      <span className="chip absolute bottom-[4%] left-1/2 -translate-x-1/2 !text-[12px]"><span className="size-2 rounded-full bg-saffron shadow-[0_0_8px_#ff6b1a]" />Camera open</span>
    </div>
  );
}

/* 02: the dish turning slowly inside a dashed true-size ring */
function LiveViz() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="absolute size-[72%] rounded-full bg-saffron/20 blur-[60px]" />
      <div className="relative aspect-square w-[68%]">
        <div className="absolute -inset-[9%] rounded-full border border-dashed border-cream/35 hiw-spin-rev" />
        <div className="absolute inset-[3%] translate-y-[5%] rounded-full bg-black/70 blur-[18px]" />
        <img src={DISHES[0].src} alt="" loading="lazy" className="relative size-full object-contain hiw-spin" />
      </div>
      <span className="chip absolute left-[2%] top-[10%] !text-[12px]">360° view</span>
      <span className="chip absolute bottom-[6%] right-[2%] !bg-saffron !text-[12px] !text-[#1a0b02] !shadow-none">True to scale</span>
    </div>
  );
}

/* 03: the guest's checks ticking in beside the dish */
function OrderViz() {
  const checks = ['Right size', 'Right portion', 'Looks right'];
  return (
    <div className="absolute inset-0">
      <div className="absolute left-[2%] top-1/2 size-[60%] -translate-y-1/2 rounded-full bg-[#e3242b]/20 blur-[60px]" />
      <div className="absolute left-[2%] top-1/2 aspect-square w-[58%] -translate-y-1/2">
        <div className="absolute inset-[3%] translate-y-[5%] rounded-full bg-black/70 blur-[18px]" />
        <img src={DISHES[2].src} alt="" loading="lazy" className="relative size-full object-contain" />
      </div>
      <ul className="absolute right-0 top-1/2 flex -translate-y-1/2 flex-col items-start gap-3">
        {checks.map((c) => (
          <li key={c} className="hiw-pill chip !text-[13px]"><svg viewBox="0 0 24 24" className="size-4 text-saffron" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{c}</li>
        ))}
        <li className="hiw-pill chip !bg-saffron !text-[13px] !text-[#1a0b02] !shadow-none">Ready to order</li>
      </ul>
    </div>
  );
}
