import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DISHES } from './Hero';

gsap.registerPlugin(ScrollTrigger);

const POINTS = [
  { n: '01', title: 'Guests order more', body: "When they can see the real size and portion, they stop ordering 'just one chai' and order the full dish.", dish: DISHES[0] },
  { n: '02', title: 'Fewer wrong orders', body: "No more 'yeh to chota nikla'. Customer saw it before ordering, so no complaints, no returns.", dish: DISHES[1] },
  { n: '03', title: 'Looks premium instantly', body: "Your cafe looks like a place from Dubai, even if you're in Karachi. Customers take photos and post it.", dish: DISHES[2] },
];

export default function ForRestaurants() {
  const root = useRef<HTMLElement>(null);
  const [hot, setHot] = useState<number | null>(null);

  useEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mm = gsap.matchMedia();

    if (!reduce) {
      mm.add('(min-width: 0px)', () => {
        gsap.fromTo(q('.fr-giant'), { xPercent: 6 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
        gsap.set(q('.fr-line'), { yPercent: 105 });
        gsap.to(q('.fr-line'), { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: q('.fr-head')[0], start: 'top 80%' } });
        gsap.set(q('.fr-col'), { opacity: 0, y: 50 });
        gsap.to(q('.fr-col'), { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.14, scrollTrigger: { trigger: q('.fr-cols')[0], start: 'top 78%' } });
        gsap.set(q('.fr-close'), { opacity: 0, y: 30 });
        gsap.to(q('.fr-close'), { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: q('.fr-close')[0], start: 'top 88%' } });
      });
    }
    // no hover on touch screens: the column in the middle of the screen lights up instead
    mm.add('(hover: none), (max-width: 1023.98px)', () => {
      q('.fr-col').forEach((c, i) => ScrollTrigger.create({ trigger: c, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => setHot((h) => (s.isActive ? i : h === i ? null : h)) }));
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="restaurants" className="relative -mt-10 overflow-x-clip px-[clamp(20px,4vw,64px)] pb-[clamp(88px,11vw,160px)] pt-[clamp(48px,6vw,88px)]" aria-labelledby="fr-title">
      {/* soft orange bridge from the section above */}
      <div className="pointer-events-none absolute inset-x-0 -top-40 h-[34rem] bg-[radial-gradient(60%_50%_at_30%_40%,rgb(255_107_26/.14),transparent_70%)]" aria-hidden="true" />
      {/* giant faded type */}
      <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent)]" aria-hidden="true"><p className="fr-giant pointer-events-none absolute left-0 top-[46%] -translate-y-1/2 select-none whitespace-nowrap font-display text-[40vw] uppercase leading-none text-cream/[0.045] lg:text-[24vw]" aria-hidden="true">Sell more.</p></div>

      <div className="fr-head relative">
        <p className="mb-5 flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.18em] text-saffron"><span className="h-px w-8 bg-saffron" aria-hidden="true" />For restaurants</p>
        <h2 id="fr-title" className="font-display text-[clamp(3.2rem,8vw,9rem)] uppercase leading-[0.9]">
          <span className="block overflow-hidden"><span className="fr-line block">Your menu.</span></span>
          <span className="block overflow-hidden"><span className="fr-line block text-saffron">But hungrier.</span></span>
        </h2>
      </div>

      <ol className="fr-cols relative mt-[clamp(56px,7vw,110px)] grid lg:grid-cols-3">
        {POINTS.map((p, i) => {
          const on = hot === i;
          return (
            <li key={p.n} tabIndex={0}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHot(i); }}
              onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHot(null); }}
              onFocus={() => setHot(i)} onBlur={() => setHot(null)} onClick={() => setHot(i)}
              className="fr-col relative cursor-default border-cream/12 px-0 py-10 outline-offset-[-2px] lg:border-l lg:px-[clamp(20px,2.6vw,44px)] lg:py-4 lg:first:border-l-0 lg:first:pl-0 max-lg:border-t max-lg:first:border-t-0">
              {/* glow */}
              <div className={`pointer-events-none absolute left-[30%] top-[30%] size-[110%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[90px] transition-[opacity,background-color] duration-700 ${on ? 'bg-saffron/35 opacity-100' : 'bg-cream/5 opacity-60'}`} aria-hidden="true" />

              <div className="relative">
                <div className="relative inline-block">
                  <span className={`block font-display text-[clamp(7rem,11vw,11.5rem)] leading-[0.85] transition-[color,-webkit-text-stroke-color] duration-500 ${on ? 'text-saffron' : 'text-transparent'}`} style={{ WebkitTextStrokeWidth: '1.5px', WebkitTextStrokeColor: on ? '#ff6b1a' : 'rgba(255,248,236,.38)' }} aria-hidden="true">{p.n}</span>
                  {/* the dish pops in beside the number */}
                  <img src={p.dish.src} alt="" loading="lazy" aria-hidden="true"
                    className={`pointer-events-none absolute left-[88%] top-[-6%] w-[clamp(124px,10vw,168px)] max-w-none drop-shadow-[0_16px_22px_rgba(0,0,0,.7)] transition-[opacity,transform] duration-500 [transition-timing-function:cubic-bezier(.34,1.56,.64,1)] ${on ? 'scale-100 rotate-0 opacity-100' : 'scale-50 -rotate-[25deg] opacity-0'}`} />
                </div>
                <h3 className="mt-6 font-display text-[clamp(2rem,2.9vw,3rem)] uppercase leading-[0.95]">{p.title}</h3>
                <p className="mt-4 max-w-[26rem] text-[clamp(1rem,1.15vw,1.1rem)] leading-relaxed text-cream-2">{p.body}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="fr-close relative mt-[clamp(64px,8vw,120px)] flex items-center gap-[clamp(16px,3vw,40px)]">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-cream/25 max-md:hidden" aria-hidden="true" />
        <p className="mx-auto text-center font-display text-[clamp(1.8rem,3.4vw,3.4rem)] uppercase leading-[1]">One QR card on each table. <span className="text-saffron">That's it.</span></p>
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-cream/25 max-md:hidden" aria-hidden="true" />
      </div>
    </section>
  );
}
