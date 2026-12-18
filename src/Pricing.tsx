import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type Plan = { n: string; name: string; price: string; priceNote?: string; monthly?: string; tag: string; features: string[]; cta: string; solid?: boolean; featured?: boolean };

const PLANS: Plan[] = [
  { n: '01', name: 'Free Pilot', price: 'Rs 0', tag: 'Try it on 2 dishes', features: ['2 dishes in 3D + AR', '1 QR table card', '2-week pilot', 'No app needed'], cta: 'Start Free Pilot' },
  { n: '02', name: 'Growth', price: 'Rs 45,000', priceNote: 'setup', monthly: '+ Rs 8,000 / month', tag: 'For cafes ready to go full menu', features: ['Up to 30 dishes in 3D + AR', 'Full menu QR cards', 'Update dishes anytime', 'WhatsApp support'], cta: 'Book Growth Plan', solid: true, featured: true },
  { n: '03', name: 'Signature', price: 'Rs 90,000', priceNote: 'setup', monthly: '+ Rs 12,000 / month', tag: 'For premium restaurants', features: ['Custom 3D + video menu', 'Branded QR design', 'Photoshoot of your dishes', 'Dedicated manager'], cta: 'Talk to Us' },
];

const Check = () => (
  <svg viewBox="0 0 24 24" className="mt-[3px] size-4 shrink-0 text-saffron" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);

export default function Pricing() {
  const root = useRef<HTMLElement>(null);
  const [hot, setHot] = useState<number | null>(null);

  useEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(q('.pr-giant'), { xPercent: 4 }, { xPercent: -34, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
      gsap.set(q('.pr-line'), { yPercent: 105 });
      gsap.to(q('.pr-line'), { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: q('.pr-head')[0], start: 'top 80%' } });
      gsap.set(q('.pr-sub'), { opacity: 0, y: 20 });
      gsap.to(q('.pr-sub'), { opacity: 1, y: 0, duration: 0.8, delay: 0.25, ease: 'power3.out', scrollTrigger: { trigger: q('.pr-head')[0], start: 'top 80%' } });
      gsap.set(q('.pr-col'), { opacity: 0, y: 60 });
      gsap.to(q('.pr-col'), { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.14, scrollTrigger: { trigger: q('.pr-cols')[0], start: 'top 80%' } });
      gsap.set(q('.pr-foot'), { opacity: 0, y: 24 });
      gsap.to(q('.pr-foot'), { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: q('.pr-foot')[0], start: 'top 92%' } });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="pricing" className="relative -mt-10 overflow-x-clip px-[clamp(20px,4vw,64px)] pb-[clamp(88px,11vw,150px)] pt-[clamp(24px,3vw,48px)]" aria-labelledby="pr-title">
      {/* soft bridge from the section above */}
      <div className="pointer-events-none absolute inset-x-0 -top-48 h-[34rem] bg-[radial-gradient(55%_50%_at_70%_45%,rgb(255_107_26/.12),transparent_70%)]" aria-hidden="true" />
      {/* giant faded type behind everything */}
      <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent)]" aria-hidden="true"><p className="pr-giant pointer-events-none absolute left-0 top-[52%] -translate-y-1/2 select-none whitespace-nowrap font-display text-[40vw] uppercase leading-none text-cream/[0.045] lg:text-[23vw]" aria-hidden="true">Start small.</p></div>

      <div className="pr-head relative grid items-end gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <p className="mb-5 flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.18em] text-saffron"><span className="h-px w-8 bg-saffron" aria-hidden="true" />Pricing</p>
          <h2 id="pr-title" className="font-display text-[clamp(3.2rem,8vw,9rem)] uppercase leading-[0.9]">
            <span className="block overflow-hidden"><span className="pr-line block">Start small.</span></span>
            <span className="block overflow-hidden"><span className="pr-line block">Grow big.</span></span>
          </h2>
        </div>
        <p className="pr-sub max-w-[26rem] text-[clamp(1.05rem,1.25vw,1.2rem)] leading-relaxed text-cream-2 lg:justify-self-end lg:pb-4">No big upfront cost. Start with 2 dishes free, pay only when you see it work.</p>
      </div>

      <ol className="pr-cols relative mt-[clamp(56px,7vw,104px)] grid items-stretch lg:grid-cols-3">
        {PLANS.map((p, i) => {
          const on = p.featured || hot === i;
          return (
            <li key={p.n}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHot(i); }}
              onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHot(null); }}
              onFocusCapture={() => setHot(i)} onBlurCapture={() => setHot(null)}
              className={`pr-col relative flex border-cream/12 max-lg:border-t max-lg:py-12 max-lg:first:border-t-0 lg:border-l lg:first:border-l-0 ${p.featured ? 'z-10 lg:-my-6' : ''}`}>
              {/* glow */}
              <div className={`pointer-events-none absolute left-1/2 top-[38%] size-[115%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[90px] transition-[opacity,background-color] duration-700 ${on ? 'bg-saffron/30 opacity-100' : 'bg-cream/5 opacity-50'}`} aria-hidden="true" />
              {/* featured: a lit edge on top and a faint wash, never a box */}
              {p.featured && <>
                <span className="absolute inset-x-[8%] top-0 h-px bg-gradient-to-r from-transparent via-saffron to-transparent shadow-[0_0_14px_#ff6b1a] max-lg:inset-x-0" aria-hidden="true" />
              </>}

              <div className={`relative flex w-full flex-col lg:px-[clamp(20px,2.6vw,44px)] ${i === 0 ? 'lg:pl-0' : ''} ${i === 2 ? 'lg:pr-0' : ''} ${p.featured ? 'lg:py-12' : 'lg:py-6'}`}>
                <div className="flex items-start justify-between gap-4">
                  <span className={`block font-display leading-[0.85] transition-colors duration-500 ${p.featured ? 'text-[clamp(7.5rem,12vw,12.5rem)]' : 'text-[clamp(6.5rem,10vw,10.5rem)]'} ${on ? 'text-saffron' : 'text-transparent'}`}
                    style={{ WebkitTextStrokeWidth: '1.5px', WebkitTextStrokeColor: on ? '#ff6b1a' : 'rgba(255,248,236,.38)' }} aria-hidden="true">{p.n}</span>
                  {p.featured && <span className="mt-2 shrink-0 whitespace-nowrap rounded-full bg-saffron px-4 py-2 text-[12px] font-bold uppercase tracking-[0.14em] text-[#1a0b02] shadow-[0_0_24px_rgb(255_107_26/.55)]">Most popular</span>}
                </div>

                <h3 className="mt-6 text-[13px] font-semibold uppercase tracking-[0.2em] text-cream-2">{p.name}</h3>
                <p className="mt-3 font-display text-[clamp(2.4rem,3.4vw,3.6rem)] leading-none">
                  {p.price}{p.priceNote && <span className="ml-2 align-middle font-sans text-[15px] font-medium normal-case text-cream-2">{p.priceNote}</span>}
                </p>
                {p.monthly && <p className="mt-2 font-display text-[clamp(1.3rem,1.7vw,1.7rem)] leading-none text-saffron">{p.monthly}</p>}
                <p className="mt-4 text-[clamp(1.05rem,1.2vw,1.15rem)] font-medium text-cream">{p.tag}</p>

                <ul className="mt-7 space-y-3 border-t border-cream/12 pt-7">
                  {p.features.map((f) => <li key={f} className="flex gap-3 text-cream-2"><Check />{f}</li>)}
                </ul>

                <div className="mt-auto pt-10">
                  <a href="#demo" className={`btn w-full ${p.solid ? 'btn-primary shadow-[0_10px_30px_-8px_rgb(255_107_26/.7)]' : 'btn-ghost'}`}>{p.cta}</a>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="pr-foot relative mt-[clamp(64px,8vw,112px)] text-center text-[clamp(1rem,1.3vw,1.2rem)] text-cream-2">
        <span className="font-semibold text-cream max-sm:mb-2 max-sm:block">All plans include:</span>{' '}
        <span className="whitespace-nowrap">True to scale</span> <span className="mx-2 text-saffron" aria-hidden="true">•</span> <span className="whitespace-nowrap">No app</span> <span className="mx-2 text-saffron" aria-hidden="true">•</span> <span className="whitespace-nowrap">Works on any phone</span>
      </p>
    </section>
  );
}
