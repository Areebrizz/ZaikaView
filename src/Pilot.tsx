import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const WA_NUMBER = '923238177564';
const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Other'];
type Field = 'cafe' | 'name' | 'phone';

const Check = () => (
  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-saffron/15 text-saffron" aria-hidden="true">
    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
  </span>
);

const WaIcon = ({ className = 'size-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z" /></svg>
);

export default function Pilot() {
  const root = useRef<HTMLElement>(null);
  const [vals, setVals] = useState({ cafe: '', name: '', phone: '', city: 'Karachi', dishes: 2 });
  const [errs, setErrs] = useState<Partial<Record<Field, string>>>({});
  const [sentUrl, setSentUrl] = useState('');

  useEffect(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(q('.pl-giant'), { xPercent: 4 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
      gsap.set(q('.pl-line'), { yPercent: 105 });
      gsap.to(q('.pl-line'), { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: q('.pl-head')[0], start: 'top 80%' } });
      gsap.set(q('.pl-rise'), { opacity: 0, y: 28 });
      gsap.to(q('.pl-rise'), { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, delay: 0.2, scrollTrigger: { trigger: q('.pl-head')[0], start: 'top 80%' } });
      gsap.set(q('.pl-card'), { opacity: 0, y: 50 });
      gsap.to(q('.pl-card'), { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: q('.pl-card')[0], start: 'top 85%' } });
    }, el);
    return () => ctx.revert();
  }, []);

  const set = (k: keyof typeof vals) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const v = k === 'dishes' ? Number(e.target.value) : e.target.value;
    setVals((s) => ({ ...s, [k]: v }));
    if (k in errs) setErrs((x) => ({ ...x, [k]: undefined }));
    setSentUrl('');
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cafe = vals.cafe.trim(), name = vals.name.trim(), phone = vals.phone.trim();
    const next: Partial<Record<Field, string>> = {};
    if (!cafe) next.cafe = 'Please enter your cafe or restaurant name.';
    if (!name) next.name = 'Please enter your name.';
    if (!phone) next.phone = 'Please enter your WhatsApp number.';
    else if (phone.replace(/\D/g, '').length < 10) next.phone = 'That number looks too short. Use the format 03XX XXXXXXX.';
    setErrs(next);
    const first = (['cafe', 'name', 'phone'] as Field[]).find((k) => next[k]);
    if (first) { setSentUrl(''); (e.currentTarget.elements.namedItem(first) as HTMLInputElement | null)?.focus(); return; }

    const msg = `Hi ZaikaView! I want a Free Pilot. Cafe: ${cafe} | Name: ${name} | My WhatsApp: ${phone} | City: ${vals.city} | Dishes: ${vals.dishes}`;
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
    setSentUrl(url);
    const w = window.open(url, '_blank');
    if (w) w.opener = null;
  };

  const input = 'w-full rounded-xl bg-coal/70 px-4 py-3.5 text-[16px] text-cream placeholder:text-cream/35 outline-none ring-1 transition-shadow focus:ring-2 focus:ring-saffron';
  const ring = (k: Field) => (errs[k] ? 'ring-[#ff4d4d]' : 'ring-cream/15 hover:ring-cream/30');
  const label = 'mb-2 block text-[13px] font-semibold uppercase tracking-[0.12em] text-cream-2';
  const pct = ((vals.dishes - 2) / 28) * 100;

  return (
    <section ref={root} id="demo" className="relative -mt-10 overflow-x-clip px-[clamp(20px,4vw,64px)] pt-[clamp(24px,3vw,48px)]" aria-labelledby="pl-title">
      <div className="pointer-events-none absolute inset-x-0 -top-48 h-[36rem] bg-[radial-gradient(55%_50%_at_25%_50%,rgb(255_107_26/.12),transparent_70%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent)]" aria-hidden="true"><p className="pl-giant pointer-events-none absolute left-0 top-[44%] -translate-y-1/2 select-none whitespace-nowrap font-display text-[40vw] uppercase leading-none text-cream/[0.045] lg:text-[23vw]" aria-hidden="true">Let's talk.</p></div>

      <div className="relative grid items-center gap-x-[clamp(32px,5vw,96px)] gap-y-14 pb-[clamp(72px,9vw,128px)] lg:grid-cols-2">
        {/* LEFT */}
        <div className="pl-head">
          <p className="pl-rise mb-5 flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.18em] text-saffron"><span className="h-px w-8 bg-saffron" aria-hidden="true" />Free 2-week pilot</p>
          <h2 id="pl-title" className="font-display text-[clamp(3.2rem,6.6vw,7.6rem)] uppercase leading-[0.9]">
            <span className="block overflow-hidden"><span className="pl-line block">Let your food</span></span>
            <span className="block overflow-hidden"><span className="pl-line block text-saffron">sell itself.</span></span>
          </h2>
          <p className="pl-rise mt-7 max-w-[30rem] text-[clamp(1.05rem,1.3vw,1.25rem)] leading-relaxed text-cream-2">Send us 2 dishes. We make them 3D. You put 1 QR card on a table. In 2 weeks, you'll know if it works.</p>
          <ul className="pl-rise mt-8 flex flex-wrap gap-x-7 gap-y-4 text-[15px] font-medium text-cream">
            <li className="flex items-center gap-3"><Check />No payment now</li>
            <li className="flex items-center gap-3"><Check />We shoot your dishes</li>
            <li className="flex items-center gap-3"><Check />Live in 7 days</li>
          </ul>
          <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noopener noreferrer" className="pl-rise btn btn-ghost mt-10 gap-3 !px-7"><WaIcon className="size-5 text-[#25d366]" />Chat on WhatsApp</a>
        </div>

        {/* RIGHT: the form */}
        <div className="pl-card relative">
          <div className="pointer-events-none absolute -inset-10 rounded-full bg-saffron/15 blur-[80px]" aria-hidden="true" />
          <form onSubmit={submit} noValidate className="relative rounded-[28px] bg-[#1a1a1a] p-[clamp(22px,3vw,44px)] shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)] ring-1 ring-saffron/45">
            <h3 className="font-display text-[clamp(2rem,2.8vw,2.8rem)] uppercase leading-none">Request Free Pilot</h3>
            <p className="mt-2 text-[14px] text-cream-2">Takes 20 seconds. We reply on WhatsApp.</p>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="pl-cafe" className={label}>Cafe / Restaurant Name <span className="text-saffron">*</span></label>
                <input id="pl-cafe" name="cafe" autoComplete="organization" value={vals.cafe} onChange={set('cafe')} aria-required="true" aria-invalid={!!errs.cafe} aria-describedby={errs.cafe ? 'pl-cafe-err' : undefined} className={`${input} ${ring('cafe')}`} />
                {errs.cafe && <p id="pl-cafe-err" className="mt-2 text-[13px] font-medium text-[#ff6b6b]">{errs.cafe}</p>}
              </div>
              <div>
                <label htmlFor="pl-name" className={label}>Your Name <span className="text-saffron">*</span></label>
                <input id="pl-name" name="name" autoComplete="name" value={vals.name} onChange={set('name')} aria-required="true" aria-invalid={!!errs.name} aria-describedby={errs.name ? 'pl-name-err' : undefined} className={`${input} ${ring('name')}`} />
                {errs.name && <p id="pl-name-err" className="mt-2 text-[13px] font-medium text-[#ff6b6b]">{errs.name}</p>}
              </div>
              <div>
                <label htmlFor="pl-phone" className={label}>Your WhatsApp Number <span className="text-saffron">*</span></label>
                <input id="pl-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="03XX XXXXXXX" value={vals.phone} onChange={set('phone')} aria-required="true" aria-invalid={!!errs.phone} aria-describedby={errs.phone ? 'pl-phone-err' : undefined} className={`${input} ${ring('phone')}`} />
                {errs.phone && <p id="pl-phone-err" className="mt-2 text-[13px] font-medium text-[#ff6b6b]">{errs.phone}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="pl-city" className={label}>City</label>
                <div className="relative">
                  <select id="pl-city" name="city" value={vals.city} onChange={set('city')} className={`${input} cursor-pointer appearance-none pr-12 ring-cream/15 hover:ring-cream/30`}>
                    {CITIES.map((c) => <option key={c} value={c} className="bg-[#1a1a1a]">{c}</option>)}
                  </select>
                  <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-saffron" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="mb-3 flex items-end justify-between">
                  <label htmlFor="pl-dishes" className={`${label} !mb-0`}>How many dishes?</label>
                  <output htmlFor="pl-dishes" className="font-display text-[40px] leading-none text-saffron tabular-nums">{vals.dishes}</output>
                </div>
                <input id="pl-dishes" name="dishes" type="range" min={2} max={30} step={1} value={vals.dishes} onChange={set('dishes')} aria-valuetext={`${vals.dishes} dishes`}
                  className="pl-range w-full cursor-pointer" style={{ background: `linear-gradient(to right, #ff6b1a ${pct}%, rgb(255 248 236 / .15) ${pct}%)` }} />
                <div className="mt-2 flex justify-between text-[12px] text-cream/45"><span>2</span><span>30</span></div>
              </div>
            </div>

            <button type="submit" className="btn btn-primary mt-8 w-full gap-3 !min-h-14 text-[16px] shadow-[0_12px_32px_-10px_rgb(255_107_26/.8)]"><WaIcon />Request My Free Pilot</button>
            <div aria-live="polite" className="min-h-6">
              {sentUrl && (
                <p className="mt-4 flex items-start gap-2 text-[14px] text-cream">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#25d366]" aria-hidden="true" />
                  <span>Opening WhatsApp... Just press Send to complete your request. <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="text-saffron underline underline-offset-2">Didn't open? Tap here.</a></span>
                </p>
              )}
            </div>
          </form>
        </div>
      </div>

      <span className="relative block h-px bg-gradient-to-r from-transparent via-cream/12 to-transparent" aria-hidden="true" />
      <footer className="relative flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-8 text-center text-[13px] text-cream/50">
        <span>ZaikaView - AR Menus for Cafes &amp; Restaurants</span><span aria-hidden="true">|</span><span>Karachi, Pakistan</span><span aria-hidden="true">|</span><span>© 2026 ZaikaView</span>
      </footer>
    </section>
  );
}
