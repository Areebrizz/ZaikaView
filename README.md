# ZaikaView website

Marketing site for ZaikaView: true-size 3D and AR menus for cafes and restaurants. Live at https://zaikaview.vercel.app.

Plain static site, no build step: `index.html`, `style.css` (+ `tokens.css`, `base.css`, `fonts.css`), `main.js`, `media/`, `fonts/`, `vendor/`. Libraries and fonts are self-hosted, so the page makes no third-party requests. To preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000 (the 3D viewer and QR need http, not file://).

## Things to update

- **Dish scans.** The 3D demo is a modelled cheeseburger on the real 27 cm plate (`media/plate-burger.glb`), labelled on the page as a demo dish. It was built for this site, so there is no third-party licence. Swap in scans of real dishes when you have them: put the `.glb` in `media/`, point `data-src` on `<model-viewer>` at it, and replace `media/plate-poster.webp` (the still shown before 3D loads, rendered at the same camera). The bare plate is kept as `media/plate-27cm.glb`.
- **Domain.** `og:image`, `og:url` and `canonical` point at zaikaview.vercel.app. Change them if a custom domain is added.
- **Lead form.** To save leads on Vercel, create a free form at formspree.io and paste its endpoint (like `https://formspree.io/f/abcdwxyz`) into `data-formspree=""` on the `<form id="lead">` in `index.html`. Leads then arrive by email and in the Formspree dashboard. Until that is set, the form tries Netlify Forms (which only works on Netlify), and if that fails, it offers WhatsApp with the person's details filled in.

## Credits and licences

Pictures and the 3D plate are ZaikaView's own. Rethink Sans and Hanken Grotesk: SIL Open Font License. model-viewer: BSD-3-Clause (Google). GSAP 3.13: GSAP standard licence (free for commercial use). qrcode-generator: MIT.
