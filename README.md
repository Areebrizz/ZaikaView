# ZaikaView website

Marketing site for ZaikaView: true-size 3D and AR menus for cafes and restaurants. Live at https://zaikaview.vercel.app.

Plain static site, no build step: `index.html`, `style.css` (+ `tokens.css`, `base.css`, `fonts.css`), `main.js`, `media/`, `fonts/`, `vendor/`. Libraries and fonts are self-hosted, so the page makes no third-party requests. To preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000 (the 3D viewer and QR need http, not file://).

## Things to update

- **Dish scans.** The 3D demo is an empty 27 cm plate (`media/plate-27cm.glb`). Add real dish `.glb` files to `media/`, point `data-src` on `<model-viewer>` at them and give each a poster image.
- **Domain.** `og:image`, `og:url` and `canonical` point at zaikaview.vercel.app. Change them if a custom domain is added.
- **Lead form.** The form is set up for Netlify Forms (`pilot-lead`). On Vercel or GitHub Pages there is no form backend, so submitting opens WhatsApp with the details filled in. For saved leads on Vercel, swap in Formspree or similar.

## Credits and licences

Pictures and the 3D plate are ZaikaView's own. Bodoni Moda and Geist: SIL Open Font License. model-viewer: BSD-3-Clause (Google). GSAP 3.13: GSAP standard licence (free for commercial use). qrcode-generator: MIT.
