import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/anton';
import '@fontsource-variable/inter';
import './index.css';
import Hero from './Hero';
import HowItWorks from './HowItWorks';
import ForRestaurants from './ForRestaurants';
import Pricing from './Pricing';
import Pilot from './Pilot';

createRoot(document.getElementById('root')!).render(<StrictMode><Hero /><HowItWorks /><ForRestaurants /><Pricing /><Pilot /></StrictMode>);

// fonts and dish images change section heights after first paint: re-measure scroll positions
import { ScrollTrigger } from 'gsap/ScrollTrigger';
document.fonts?.ready.then(() => ScrollTrigger.refresh());
addEventListener('load', () => ScrollTrigger.refresh());
new ResizeObserver(() => ScrollTrigger.refresh()).observe(document.getElementById('root')!);
