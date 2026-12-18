/* Motion plan
 * On load: the hero panel sits at 90% of the screen with rounded corners; eyebrow, headline, line and buttons rise once.
 *   A phone peeks in under a QR table card, so the first scroll has an obvious reason.
 * On scroll (hero pinned for about one screen on desktop; the stage pinned on phones), one scrubbed timeline:
 *   build  0-34%  the panel opens to full width; the phone rises over the QR card, the scan line sweeps, the
 *                 brand corners lock on, the screen flashes.
 *   breathe 34-62% the phone drops away, the card settles at the back of the table, the burger rises onto the
 *                 plate as the camera tilts down from above; the 27 cm guide draws.
 *   resolve 62-100% the dish turns to its rest angle; the AR button and "drag to turn" appear.
 *   The three beats in the text fill as progress bars, so the reader always knows where they are.
 * On input: dragging the dish hands the camera to the visitor (scroll stops steering it); AR opens on phones;
 *   the dish dial picks the plan; questions open; buttons press.
 * Reduced motion, no GSAP or no JS: nothing pins or moves; the finished scene shows, the dish is draggable.
 */
{
  const WA = '923238177564';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---- the 3D dish: poster first, the viewer loads once the page is idle ---- */
  const hero = $('#hero'), panel = $('#panel'), stage = $('#stage'), mv = $('#mv');
  const arBtn = mv.querySelector('[slot="ar-button"]');
  const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  let loaded = false, userTook = false, started = false;
  arBtn.hidden = true; // stays out of the tab order until AR is possible
  const start = () => {
    if (started || !hasGL) return; started = true;
    const arCheck = () => { if (mv.canActivateAR) arBtn.hidden = false; };
    mv.addEventListener('load', () => { loaded = true; stage.classList.add('is-live'); arCheck(); setTimeout(arCheck, 1500); applyCam(); }, { once: true });
    mv.addEventListener('camera-change', (e) => { if (e.detail && e.detail.source === 'user-interaction') userTook = true; });
    mv.setAttribute('src', mv.dataset.src);
    const s = document.createElement('script'); s.type = 'module'; s.src = 'vendor/model-viewer.min.js';
    document.head.appendChild(s);
  };
  (window.requestIdleCallback || setTimeout)(start, { timeout: 900 });
  stage.addEventListener('pointerdown', start, { once: true });

  // the camera the scroll steers; at rest it is the model-viewer default (15deg 65deg)
  const cam = { theta: 15, phi: 65 };
  const applyCam = () => {
    if (!loaded || userTook) return;
    mv.cameraOrbit = `${cam.theta.toFixed(2)}deg ${cam.phi.toFixed(2)}deg 0.75m`;
    mv.jumpCameraToGoal();
  };

  /* ---- the scan story ---- */
  const stepEl = $('#step'), plabel = $('#plabel'), phone = $('#phone'), beats = $$('.beat');
  const steps = [['01', 'Scan the table QR'], ['02', 'The dish appears at true size'], ['03', 'Drag to turn it']];
  let lastStep = 2, lastLabel = '';
  const setProgress = (p) => {
    const bounds = [0, 0.34, 0.62, 1];
    beats.forEach((b, i) => {
      const k = Math.min(1, Math.max(0, (p - bounds[i]) / (bounds[i + 1] - bounds[i])));
      b.style.setProperty('--b', k.toFixed(3));
      b.classList.toggle('is-on', p >= bounds[i] - 0.001);
    });
    const i = p < 0.34 ? 0 : p < 0.62 ? 1 : 2;
    if (i !== lastStep) { lastStep = i; stepEl.firstChild.textContent = steps[i][0]; stepEl.lastChild.textContent = steps[i][1]; }
    const label = p < 0.27 ? 'Point at the QR on the table' : 'Menu found. Opening the dish';
    if (label !== lastLabel) { lastLabel = label; plabel.textContent = label; phone.classList.toggle('is-locked', p >= 0.27); }
    stage.classList.toggle('is-rest', p > 0.9);
  };

  const story = () => {
    if (reduce || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    hero.classList.add('is-seq');
    const pv = { s: 0.9, r: 28 };
    const setPanel = () => { panel.style.setProperty('--hs', pv.s.toFixed(4)); panel.style.setProperty('--hr', pv.r.toFixed(1) + 'px'); };
    setPanel();

    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' }, onUpdate: () => { applyCam(); setProgress(tl.progress()); } });
    // build
    tl.fromTo('#tent', { xPercent: -117, yPercent: 48, scale: 1.3 }, { xPercent: -117, yPercent: 48, scale: 1.3, duration: 0.001 }, 0)
      .fromTo('#phone', { autoAlpha: 1, xPercent: -50, yPercent: -18 }, { yPercent: -128, duration: 0.18, ease: 'power2.out' }, 0)
      .fromTo('#scanline', { autoAlpha: 0, top: '0%' }, { autoAlpha: 1, duration: 0.02 }, 0.13)
      .to('#scanline', { top: '100%', duration: 0.07, ease: 'power1.inOut' }, 0.14)
      .to('#scanline', { top: '0%', duration: 0.07, ease: 'power1.inOut' }, 0.21)
      .fromTo('#pview', { scale: 1.12 }, { scale: 1.04, duration: 0.05, ease: 'power3.out' }, 0.26)
      .to('#scanline', { autoAlpha: 0, duration: 0.02 }, 0.28)
      .fromTo('#flash', { opacity: 0 }, { opacity: 0.9, duration: 0.02 }, 0.31)
      .to('#flash', { opacity: 0, duration: 0.04 }, 0.33)
    // breathe
      .to('#phone', { yPercent: -18, autoAlpha: 0, duration: 0.12, ease: 'power2.in' }, 0.35)
      .to('#tent', { xPercent: 0, yPercent: 0, scale: 1, duration: 0.14, ease: 'power2.inOut' }, 0.37)
      .fromTo('#dish', { autoAlpha: 0, scale: 0.84, yPercent: 7 }, { autoAlpha: 1, scale: 1, yPercent: 0, duration: 0.18, ease: 'power3.out' }, 0.4)
      .fromTo(cam, { phi: 26, theta: -150 }, { phi: 65, duration: 0.2, ease: 'power2.out' }, 0.4)
      .fromTo('.guide__line', { scaleX: 0 }, { scaleX: 1, duration: 0.08, ease: 'power3.out' }, 0.54)
      .fromTo('.guide__label', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.06, ease: 'power3.out' }, 0.58)
    // resolve
      .to(cam, { theta: 15, duration: 0.42, ease: 'power1.inOut' }, 0.58);

    ScrollTrigger.matchMedia({
      '(min-width: 61rem) and (min-height: 620px)': () => {
        const op = gsap.to(pv, { s: 1, r: 0, ease: 'none', onUpdate: setPanel, scrollTrigger: { trigger: hero, start: 'top top+=72', end: () => '+=' + Math.round(innerHeight * 0.45), scrub: 0.4 } });
        const st = ScrollTrigger.create({ trigger: hero, start: 'top top+=72', end: () => '+=' + Math.round(innerHeight * 1.15), pin: true, scrub: 0.6, animation: tl });
        return () => { op.scrollTrigger.kill(); op.kill(); st.kill(); };
      },
      '(max-width: 60.99rem), (max-height: 619px)': () => {
        const op = gsap.to(pv, { s: 1, r: 0, ease: 'none', onUpdate: setPanel, scrollTrigger: { trigger: hero, start: 'top top+=64', end: '+=260', scrub: 0.4 } });
        const st = ScrollTrigger.create({ trigger: '#demo', start: 'top top+=76', end: () => '+=' + Math.round(innerHeight * 0.75), pin: true, pinType: 'transform', scrub: 0.5, animation: tl });
        return () => { op.scrollTrigger.kill(); op.kill(); st.kill(); };
      }
    });
    setProgress(0);
  };

  const ready = () => { story(); document.documentElement.dataset.motion = reduce ? 'reduced' : 'ready'; };
  if (document.readyState === 'complete') ready(); else addEventListener('load', ready);

  /* ---- before and after: label cells for the phone layout ---- */
  $$('.vs__table, .plans').forEach((t) => {
    const heads = $$('thead th', t).map((th) => th.textContent);
    $$('tbody tr', t).forEach((tr) => $$('td', tr).forEach((td, i) => { td.dataset.l = heads[i + 1]; }));
  });

  /* ---- pricing dial ---- */
  const plans = [
    { max: 2, name: 'The free pilot', text: 'two best sellers in 3D for 2 weeks, with QR cards and a guest feedback summary.' },
    { max: 5, name: 'Starter', text: 'your menu page, QR cards, hosting and updates.' },
    { max: 12, name: 'Growth', text: 'everything in Starter, plus links for Instagram, Google Maps and foodpanda.' },
    { max: 999, name: 'Signature', text: 'the full menu, seasonal dishes added and branded table stands.' }
  ];
  const dial = $('#dishes'), out = $('#dishes-out'), pick = $('#pick'), rows = $$('#plans tbody tr');
  const fit = () => {
    const n = +dial.value;
    const i = plans.findIndex((p) => n <= p.max);
    const p = plans[i];
    out.textContent = n === +dial.max ? n + '+' : n;
    pick.innerHTML = '';
    const b = document.createElement('b'); b.textContent = p.name;
    pick.append(b, document.createTextNode(` fits ${n === +dial.max ? n + ' or more' : n} dish${n === 1 ? '' : 'es'}: ${p.text}`));
    rows.forEach((r, k) => r.classList.toggle('is-on', k === i));
  };
  if (dial) { dial.addEventListener('input', fit); fit(); }

  /* ---- pilot form: saves the lead (Formspree if data-formspree is set, else Netlify Forms), then offers WhatsApp; WhatsApp is the fallback ---- */
  const form = $('#lead'), status = $('#status');
  const btn = form.querySelector('button[type=submit]');
  const clean = (v) => String(v || '').replace(/\s+/g, ' ').trim();
  const waLink = (url, text) => { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = text; return a; };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.elements['bot-field'].value) return;
    const d = Object.fromEntries(['name', 'business', 'phone', 'city', 'message'].map((k) => [k, clean(form.elements[k].value)]));
    $$('[aria-invalid]', form).forEach((el) => { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); });
    const missing = ['name', 'business'].filter((k) => d[k].length < 2);
    if (d.phone.replace(/\D/g, '').length < 7) missing.push('phone');
    if (missing.length) {
      missing.forEach((k) => { form.elements[k].setAttribute('aria-invalid', 'true'); form.elements[k].setAttribute('aria-describedby', 'e-' + k); });
      form.elements[missing[0]].focus();
      status.textContent = '';
      return;
    }
    const lines = ["Hi ZaikaView, I'd like a free AR menu pilot.", 'Name: ' + d.name, 'Cafe: ' + d.business, 'Phone: ' + d.phone];
    if (d.city) lines.push('City: ' + d.city);
    if (d.message) lines.push('Dishes: ' + d.message);
    const url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    const body = new URLSearchParams(new FormData(form));
    Object.entries(d).forEach(([k, v]) => body.set(k, v));
    btn.disabled = true; btn.setAttribute('aria-busy', 'true'); status.textContent = 'Sending...';
    try {
      const fs = form.dataset.formspree;
      let r;
      if (fs) {
        // Formspree (works on any host): JSON in, JSON out
        body.delete('form-name'); body.delete('bot-field'); body.delete('subject');
        body.set('_subject', 'New ZaikaView pilot lead: ' + d.business);
        r = await fetch(fs, { method: 'POST', headers: { Accept: 'application/json' }, body: new URLSearchParams(body) });
      } else {
        // Netlify Forms (only on Netlify); on other hosts this fails and the WhatsApp fallback shows
        r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() });
      }
      if (!r.ok) throw new Error(r.status);
      form.reset();
      status.textContent = 'Thanks, ' + d.name + '. We will contact you within one working day. ';
      status.appendChild(waLink(url, 'Or chat with us now on WhatsApp.'));
    } catch (err) {
      status.textContent = 'We could not send the form. Please message us on WhatsApp instead: ';
      status.appendChild(waLink(url, 'open WhatsApp with your details.'));
    } finally { btn.disabled = false; btn.removeAttribute('aria-busy'); }
  });
}
