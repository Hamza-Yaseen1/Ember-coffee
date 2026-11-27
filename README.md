# EMBER — Coffee Worth Slowing Down For

EMBER is an immersive coffee shop website built as a single-page storefront. It combines editorial storytelling, a cinematic scroll experience, a coffee customization lab, and a local shopping bag with a demo checkout.

## About the site

The site is designed around a warm, minimal identity: deep espresso tones, cream typography, copper accents, Playfair Display headlines, and Manrope body text. The desktop experience keeps the full cinematic motion design, while mobile uses lighter layouts and native scrolling for a faster, more comfortable experience.

## Experience

- **Hero:** A frame-based scroll animation on desktop; a lightweight static poster on mobile.
- **Our Coffee:** A pinned horizontal showcase on desktop; premium stacked vertical cards on mobile.
- **Build Your Coffee:** Choose coffee, cup size, strength, milk, and sweetness with live pricing, then add the drink to your bag.
- **Our Story:** Four illustrated chapters tracing coffee from origin to cup.
- **The Atelier:** An interactive 3D cup on desktop, with a static fallback on mobile or unsupported devices.
- **Bag and checkout:** A localStorage-backed cart with quantity controls and a demo checkout that saves orders in the browser.

## Performance approach

Mobile avoids scroll hijacking, pinned sections, the frame-sequence animation, and the 3D model. Lenis smooth scrolling is limited to desktop pointer devices, images are WebP, and the visual language is preserved through static fallbacks rather than heavy runtime work.

## Stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, GSAP with ScrollTrigger, Lenis, and Three.js with React Three Fiber.
