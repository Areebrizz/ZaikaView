/* Motion plan
 * On load: the hero's head, line and actions rise once; when the 3D plate is ready the poster fades out and the
 *   27 cm guide draws from its centre, so the first thing that moves is the claim (true size).
 * On scroll: desktop only, the workflow pins for two screens and steps through scan, build, see; the large figure
 *   on the left changes with the step. Nothing else is tied to scroll.
 * On input: drag turns the plate; the dish dial picks the plan and lights its row; questions open; buttons press.
 * Reduced motion: no entrance, no pin, the guide is drawn at rest, every step is shown at full strength.
 */
{
  const WA = '923238177564';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---- the 3D plate: poster first, the viewer loads when the stage is near ---- */
  const stage = $('#stage'), mv = $('#mv'), guide = $('#guide');
  let started = false;
  const showGuide = () => guide.classList.add('is-drawn');
  const arBtn = mv.querySelector('[slot="ar-button"]');
  const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  // until the viewer says AR is possible, the AR button stays out of the tab order
  arBtn.hidden = true;
  const start = () => {
    if (started) return; started = true;
    if (!hasGL) { stage.classList.add('is-still'); showGuide(); return; }
    const arCheck = () => { if (mv.canActivateAR) arBtn.hidden = false; };
    mv.addEventListener('load', () => { arCheck(); setTimeout(arCheck, 1500); }, { once: true });
    mv.addEventListener('load', () => { stage.classList.add('is-live'); showGuide(); }, { once: true });
    mv.addEventListener('error', showGuide, { once: true });
    mv.setAttribute('src', window.ZV_PLATE || mv.dataset.src);
    const s = document.createElement('script'); s.type = 'module'; s.src = 'vendor/model-viewer.min.js';
    s.onerror = showGuide; document.head.appendChild(s);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); (window.requestIdleCallback || setTimeout)(start, { timeout: 1200 }); }
    }, { rootMargin: '200px' });
    io.observe(stage);
  } else start();
  stage.addEventListener('pointerdown', start, { once: true });
  setTimeout(showGuide, 2500);

  /* ---- desktop: a QR so an owner on a laptop can open the page on a phone ---- */
  // skipped inside a frame (a preview), where the address is the frame's and would not open on a phone
  if (matchMedia('(min-width: 61rem)').matches && location.protocol.startsWith('http') && window.self === window.top) {
    addEventListener('load', () => {
      const s = document.createElement('script'); s.src = 'vendor/qrcode.js';
      s.onload = () => {
        try {
          const q = qrcode(0, 'M'); q.addData(location.href.split('#')[0]); q.make();
          $('#qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
          $('#qrbox').hidden = false;
        } catch (e) { /* no QR, the page still works */ }
      };
      document.head.appendChild(s);
    });
  }

  /* ---- workflow: pinned on desktop ---- */
  const how = $('#how'), figs = $$('.how__fig'), steps = $$('.how__step');
  const setStep = (i) => {
    figs.forEach((f, k) => f.classList.toggle('is-on', k === i));
    steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
  };
  const pinWorkflow = () => {
    if (reduce || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.matchMedia({
      '(min-width: 61rem) and (min-height: 700px)': () => {
        how.classList.add('is-pinned');
        const st = ScrollTrigger.create({
          trigger: how, start: 'top top+=73', end: '+=' + Math.round(innerHeight * 1.4), pin: true, pinSpacing: true,
          onUpdate: (self) => setStep(Math.min(2, Math.floor(self.progress * 3)))
        });
        return () => { st.kill(); how.classList.remove('is-pinned'); setStep(0); };
      }
    });
  };
  const ready = () => { pinWorkflow(); document.documentElement.dataset.motion = reduce ? 'reduced' : 'ready'; };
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
