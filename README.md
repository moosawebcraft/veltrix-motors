# Veltrix GX — Landing Page

A premium, single-page landing experience for the **Veltrix GX**, a performance SUV from Veltrix Motors. Built as a fast, accessible, production-ready front end with a cinematic luxury-automotive feel.

**Live Demo:** _add your deployed URL here (e.g. GitHub Pages, Netlify, Vercel)_

---

## Overview

This project presents the Veltrix GX through four key moments: a full-screen hero, the brand's origin story ("Genesis"), a technical specifications HUD, and a design-DNA showcase — closing with a conversion-focused contact section and a full luxury footer.

The visual identity (colors, typography, layout, spacing, and responsiveness) is intentionally untouched from the original design brief. This pass focused on **structure, code quality, accessibility, performance, and production-readiness** — not a redesign.

## Features

- **Semantic, accessible HTML5** — landmark elements, skip link, ARIA labels, `aria-labelledby` section headings, keyboard-focus styles
- **Sticky navigation** with scroll-aware background state and scroll-spy active link highlighting
- **Mobile navigation** — animated hamburger menu with an overlay panel, Escape-to-close, and focus return
- **Smooth scrolling** for all in-page anchor links, offset correctly for the sticky navbar
- **Scroll reveal animations** powered by `IntersectionObserver` (no scroll-jank, respects `prefers-reduced-motion`)
- **Animated counters & progress bars** for the performance specs (horsepower, 0–100 km/h, range)
- **Luxury preloader** and a thin top loading bar, both pure vanilla JS (no animation library dependency)
- **Lazy-loaded images** with explicit `width`/`height` to prevent layout shift
- **Premium footer** — brand blurb, quick links, services, contact details, social icons, newsletter signup (client-side validated), legal links, and a credited back-to-top button
- **Back-to-top button** that appears after scrolling and respects reduced-motion preferences
- Fully responsive: desktop, tablet, and mobile breakpoints

## Technologies Used

| Purpose | Tool |
|---|---|
| Structure | Semantic HTML5 |
| Styling | Tailwind CSS (CDN, utility classes) + custom `style.css` (design tokens, components) |
| Interactivity | Vanilla JavaScript (ES6+, modular IIFE pattern) — no jQuery/React/Vue |
| Icons | Font Awesome 6 |
| Scroll-in animations (decorative) | AOS (Animate On Scroll) |
| Fonts | Google Fonts — Space Grotesk (headings), Outfit (body) |

No build step or package manager is required — this is a static site that runs by opening `index.html` in a browser or serving the folder with any static file server.

## Folder Structure

```
/
├── index.html          # Markup + meta tags (SEO/social) + accessibility
├── style.css            # All custom CSS: design tokens, components, footer, a11y
├── script.js             # Modular vanilla JS: preloader, nav, scroll fx, reveal, counters, footer form
├── assets/
│   ├── images/           # Photography (veltrix-car.jpg, etc.)
│   ├── icons/             # Any custom SVG/icon assets
│   ├── logos/             # Brand marks / logo files
│   └── fonts/             # Self-hosted font files, if you move off the Google Fonts CDN
└── README.md
```

## Installation

1. Download or clone this folder.
2. Open `index.html` directly in a browser, **or** serve it locally for the most accurate results (some browsers restrict certain features over the `file://` protocol):
   ```bash
   # Python
   python3 -m http.server 8000

   # Node (npx, no install needed)
   npx serve .
   ```
3. Visit `http://localhost:8000` in your browser.

There is nothing to build or compile — Tailwind, AOS, and Font Awesome are loaded from their CDNs in `index.html`.

## Customization Notes

- **Colors, fonts, and spacing tokens** live at the top of `style.css` under `:root` — update `--primary-red`, `--deep-black`, etc. in one place to re-theme.
- **Footer links** (Quick Links, Services, Privacy Policy, Terms & Conditions) currently point to `#` placeholders — wire these up to real pages/routes.
- **Newsletter form** validates the email client-side but does not submit anywhere yet — see the `TODO` in `script.js` (Newsletter module) to connect it to your email provider (Mailchimp, ConvertKit, a custom endpoint, etc.).
- **Contact details** (email, phone, address) in the footer are placeholders — replace with Veltrix Motors' real information.

## Screenshots

_Add a screenshot or two of the hero and footer sections here once deployed, e.g._

```
![Hero section](assets/images/screenshot-hero.jpg)
![Footer](assets/images/screenshot-footer.jpg)
```

## Author

**MoosaWebCraft**
Crafted by [MoosaWebCraft](https://moosawebcraft.com) — replace this link with your live portfolio URL.
