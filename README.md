# ZaikaView website

Marketing site for ZaikaView: true-size 3D and AR menus for cafes and restaurants in Pakistan. Live at https://zaikaview.vercel.app.

One page, five sections: hero (animated QR scan on a cafe table), How it works, For restaurants, Pricing, and Book a free pilot (form that hands off to WhatsApp) with the footer.

Built with Vite, React, Tailwind CSS v4, GSAP (ScrollTrigger) and Framer Motion. Fonts (Anton, Inter) are self-hosted through Fontsource, so the page makes no third-party requests.

## Run it

```bash
npm install
npm run dev      # local preview at http://localhost:5173
npm run build    # production build in dist/
```

Vercel builds it with `npm run build` and serves `dist/` (see `vercel.json`).

## Where things live

| What | File |
| --- | --- |
| Hero, scan animation, dish list | `src/Hero.tsx` |
| How it works | `src/HowItWorks.tsx` |
| For restaurants | `src/ForRestaurants.tsx` |
| Pricing plans and prices | `src/Pricing.tsx` (the `PLANS` list) |
| Free pilot form, WhatsApp number, footer | `src/Pilot.tsx` (`WA_NUMBER`) |
| Colours and fonts | `src/index.css` (`@theme`) |
| Dish photos | `public/dishes/*.webp` |

## Things to update

- **Dish photos.** The three dishes are transparent WebP cut-outs at 1600 px: `public/dishes/biryani.webp`, `karahi.webp` and `zinger.webp`. To swap one, export a transparent image with a little empty space around the plate and save it under the same name. To add or rename a dish, edit `DISHES` at the top of `src/Hero.tsx`.
- **Photo licences.** The current dish photos were supplied as stock images. Confirm you have the right to use them commercially, or replace them with your own shots.
- **Lead form.** The form has no backend. It checks the required fields, then opens WhatsApp to +92 323 8177564 with the request filled in; the guest presses Send. Change the number in `src/Pilot.tsx`.
- **Domain.** `canonical` and `og:` tags in `index.html` point at zaikaview.vercel.app. Change them if a custom domain is added.

## Credits and licences

Anton and Inter: SIL Open Font License. GSAP: GSAP standard licence (free for commercial use). Framer Motion, React, Vite, Tailwind CSS, qrcode-generator: MIT.
