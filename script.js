/* ============================================================
   VELTRIX GX — script.js
   Production-grade Vanilla JavaScript (ES6+) interaction layer.
   No jQuery / Bootstrap / React / Vue. AOS (scroll-animate-on-
   scroll) is initialized here since it ships as a third-party
   include already linked in index.html.

   Table of Contents:
     1. Utilities
     2. Preloader
     3. Top Loading Bar
     4. Navigation (sticky navbar, mobile menu, active link)
     5. Scroll Effects (progress bar, back-to-top, smooth scroll)
     6. Scroll Reveal Animations (Intersection Observer)
     7. Animated Counters
     8. Animated Progress Bars
     9. Newsletter Form
    10. Third-Party Init (AOS)
    11. Events / Init
   ============================================================ */

(() => {
  'use strict';

  /* ============================================================
     1. UTILITIES
     ============================================================ */
  const Utils = {
    /** Cache a NodeList as a real array for easy iteration. */
    qsa(selector, scope = document) {
      return Array.from(scope.querySelectorAll(selector));
    },

    qs(selector, scope = document) {
      return scope.querySelector(selector);
    },

    /** Debounce: limit how often a function can fire (trailing edge). */
    debounce(fn, wait = 100) {
      let timeoutId;
      return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn.apply(null, args), wait);
      };
    },

    /** Throttle via requestAnimationFrame — ideal for scroll handlers. */
    rafThrottle(fn) {
      let ticking = false;
      return (...args) => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            fn.apply(null, args);
            ticking = false;
          });
          ticking = true;
        }
      };
    },

    /** Respect the user's reduced-motion preference. */
    prefersReducedMotion() {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    },

    /** Clamp a number between min and max. */
    clamp(value, min, max) {
      return Math.min(Math.max(value, min), max);
    },

    /** Basic client-side email format check for the newsletter form. */
    isValidEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }
  };

  /* ============================================================
     2. PRELOADER
     Minimal luxury preloader: fills a thin progress line, then
     fades out once the window (fonts/images) has finished loading.
     ============================================================ */
  const Preloader = {
    el: null,
    fill: null,

    init() {
      this.el = Utils.qs('#preloader');
      this.fill = Utils.qs('#preloader-bar-fill');
      if (!this.el) return;

      this.simulateProgress();
      window.addEventListener('load', () => this.hide());

      // Safety net: never let the preloader block the site for more
      // than 3.5s, even on a slow connection.
      setTimeout(() => this.hide(), 3500);
    },

    simulateProgress() {
      if (!this.fill) return;
      let progress = 0;
      const step = () => {
        // Ease toward 90% while waiting for the real "load" event.
        progress += (90 - progress) * 0.08;
        this.fill.style.width = `${progress}%`;
        if (progress < 89.5 && !this.el.classList.contains('preloader-hidden')) {
          requestAnimationFrame(step);
        }
      };
      requestAnimationFrame(step);
    },

    hide() {
      if (!this.el || this.el.classList.contains('preloader-hidden')) return;
      if (this.fill) this.fill.style.width = '100%';
      setTimeout(() => {
        this.el.classList.add('preloader-hidden');
        this.el.setAttribute('aria-hidden', 'true');
      }, 250);
    }
  };

  /* ============================================================
     3. TOP LOADING BAR
     Thin red progress line under the preloader. Pure vanilla
     implementation (no GSAP dependency) — fills toward 100% on
     window `load`, then fades out.
     ============================================================ */
  const TopLoader = {
    el: null,

    init() {
      this.el = Utils.qs('#loader');
      if (!this.el) return;

      window.addEventListener('load', () => {
        this.el.style.transition = 'width 0.5s ease';
        this.el.style.width = '100%';
        setTimeout(() => {
          this.el.style.transition = 'opacity 0.5s ease';
          this.el.style.opacity = '0';
        }, 500);
      });
    }
  };

  /* ============================================================
     4. NAVIGATION
     Sticky navbar background swap, mobile hamburger menu, and
     scroll-spy active-link highlighting.
     ============================================================ */
  const Navigation = {
    navbar: null,
    hamburger: null,
    mobileMenu: null,
    overlay: null,
    navLinks: [],
    sections: [],

    init() {
      this.navbar = Utils.qs('#navbar');
      this.hamburger = Utils.qs('#hamburger-btn');
      this.mobileMenu = Utils.qs('#mobile-menu');
      this.overlay = Utils.qs('#menu-overlay');
      this.navLinks = Utils.qsa('.nav-link');
      this.sections = Utils.qsa('section[id]');

      if (!this.navbar) return;

      this.bindStickyState();
      this.bindMobileMenu();
      this.bindActiveLinkOnScroll();
    },

    /** Toggle a background/shadow state on the navbar once the page scrolls. */
    bindStickyState() {
      const toggle = Utils.rafThrottle(() => {
        this.navbar.classList.toggle('nav-scrolled', window.scrollY > 40);
      });
      window.addEventListener('scroll', toggle, { passive: true });
      toggle();
    },

    /** Hamburger open/close, close-on-outside-click, close-on-link-click. */
    bindMobileMenu() {
      if (!this.hamburger || !this.mobileMenu || !this.overlay) return;

      const openMenu = () => {
        this.mobileMenu.classList.add('menu-open');
        this.overlay.classList.add('overlay-visible');
        this.hamburger.classList.add('hamburger-open');
        this.hamburger.setAttribute('aria-expanded', 'true');
        this.hamburger.setAttribute('aria-label', 'Close navigation menu');
        this.mobileMenu.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      };

      const closeMenu = () => {
        this.mobileMenu.classList.remove('menu-open');
        this.overlay.classList.remove('overlay-visible');
        this.hamburger.classList.remove('hamburger-open');
        this.hamburger.setAttribute('aria-expanded', 'false');
        this.hamburger.setAttribute('aria-label', 'Open navigation menu');
        this.mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      };

      this.hamburger.addEventListener('click', () => {
        const isOpen = this.mobileMenu.classList.contains('menu-open');
        isOpen ? closeMenu() : openMenu();
      });

      // Close when the dimmed backdrop is clicked (outside the panel).
      this.overlay.addEventListener('click', closeMenu);

      // Close whenever a mobile nav link is clicked.
      Utils.qsa('.nav-link-mobile', this.mobileMenu).forEach((link) => {
        link.addEventListener('click', closeMenu);
      });

      // Close on Escape for keyboard users.
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.mobileMenu.classList.contains('menu-open')) {
          closeMenu();
          this.hamburger.focus();
        }
      });
    },

    /** Highlight the nav link matching the section currently in view. */
    bindActiveLinkOnScroll() {
      if (!('IntersectionObserver' in window) || this.sections.length === 0) return;

      const setActive = (id) => {
        this.navLinks.forEach((link) => {
          const match = link.getAttribute('href') === `#${id}`;
          link.classList.toggle('active-link', match);
        });
      };

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActive(entry.target.id);
            }
          });
        },
        { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
      );

      this.sections.forEach((section) => observer.observe(section));
    }
  };

  /* ============================================================
     5. SCROLL EFFECTS
     Scroll progress bar, back-to-top button, and smooth in-page
     scrolling for anchor links.
     ============================================================ */
  const ScrollEffects = {
    progressBar: null,
    backToTopBtn: null,

    init() {
      this.progressBar = Utils.qs('#scroll-progress');
      this.backToTopBtn = Utils.qs('#back-to-top');

      this.bindProgressBar();
      this.bindBackToTop();
      this.bindSmoothScroll();
    },

    /** Fill a top-of-page progress bar based on scroll depth. */
    bindProgressBar() {
      if (!this.progressBar) return;
      const update = Utils.rafThrottle(() => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        this.progressBar.style.width = `${Utils.clamp(percent, 0, 100)}%`;
      });
      window.addEventListener('scroll', update, { passive: true });
      update();
    },

    /** Show the back-to-top button after scrolling, scroll smoothly on click. */
    bindBackToTop() {
      if (!this.backToTopBtn) return;

      const toggleVisibility = Utils.rafThrottle(() => {
        this.backToTopBtn.classList.toggle('btt-visible', window.scrollY > 600);
      });
      window.addEventListener('scroll', toggleVisibility, { passive: true });
      toggleVisibility();

      this.backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
          top: 0,
          behavior: Utils.prefersReducedMotion() ? 'auto' : 'smooth'
        });
      });
    },

    /** Smooth-scroll for every same-page anchor link (nav + mobile menu). */
    bindSmoothScroll() {
      Utils.qsa('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
          const targetId = anchor.getAttribute('href');
          if (!targetId || targetId === '#') return;

          const target = Utils.qs(targetId);
          if (!target) return;

          e.preventDefault();
          const navOffset = Utils.qs('#navbar')?.offsetHeight || 0;
          const targetPosition =
            target.getBoundingClientRect().top + window.scrollY - navOffset;

          window.scrollTo({
            top: targetPosition,
            behavior: Utils.prefersReducedMotion() ? 'auto' : 'smooth'
          });
        });
      });
    }
  };

  /* ============================================================
     6. SCROLL REVEAL ANIMATIONS (Intersection Observer only)
     Subtle fade + rise-in reveal for hero, cards, sections, and
     images. Elements carry the `.reveal` (or `.reveal-scale`)
     class in the HTML; this module simply toggles visibility.
     ============================================================ */
  const ScrollReveal = {
    init() {
      const revealEls = Utils.qsa('.reveal');
      if (revealEls.length === 0) return;

      // If the browser can't observe, or the user prefers reduced
      // motion, just show everything immediately.
      if (!('IntersectionObserver' in window) || Utils.prefersReducedMotion()) {
        revealEls.forEach((el) => el.classList.add('reveal-visible'));
        return;
      }

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              // Small stagger for grouped elements (e.g. spec cards).
              const delay = Number(entry.target.dataset.revealDelay) || 0;
              setTimeout(() => entry.target.classList.add('reveal-visible'), delay);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
      );

      revealEls.forEach((el, index) => {
        // Auto-stagger siblings inside the same grid (spec cards, etc.)
        if (el.closest('.grid')) {
          el.dataset.revealDelay = String((index % 3) * 120);
        }
        observer.observe(el);
      });
    }
  };

  /* ============================================================
     7. ANIMATED COUNTERS
     Counts numeric stat values up from 0 once scrolled into view.
     ============================================================ */
  const Counters = {
    init() {
      const counters = Utils.qsa('.counter');
      if (counters.length === 0) return;

      if (!('IntersectionObserver' in window)) {
        counters.forEach((counter) => this.setFinalValue(counter));
        return;
      }

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              this.animateCounter(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.6 }
      );

      counters.forEach((counter) => observer.observe(counter));
    },

    setFinalValue(counter) {
      counter.textContent = counter.getAttribute('data-target');
    },

    animateCounter(counter) {
      const target = Number(counter.getAttribute('data-target')) || 0;
      const duration = 1400; // ms — premium, unhurried pace
      const startTime = performance.now();

      // Ease-out curve for a refined deceleration into the final value.
      const easeOutQuad = (t) => t * (2 - t);

      const tick = (now) => {
        const elapsed = now - startTime;
        const progress = Utils.clamp(elapsed / duration, 0, 1);
        const eased = easeOutQuad(progress);
        counter.textContent = Math.floor(eased * target);

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          counter.textContent = target;
        }
      };

      requestAnimationFrame(tick);
    }
  };

  /* ============================================================
     8. ANIMATED PROGRESS BARS
     Fills the thin stat-confidence bars beneath each performance
     metric once its parent card scrolls into view.
     ============================================================ */
  const ProgressBars = {
    init() {
      const bars = Utils.qsa('.stat-progress-fill');
      if (bars.length === 0) return;

      if (!('IntersectionObserver' in window)) {
        bars.forEach((bar) => this.fill(bar));
        return;
      }

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              this.fill(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );

      bars.forEach((bar) => observer.observe(bar));
    },

    fill(bar) {
      const value = bar.getAttribute('data-progress') || '0';
      // Delay one frame so the CSS transition reliably fires.
      requestAnimationFrame(() => {
        bar.style.width = `${value}%`;
      });
    }
  };

  /* ============================================================
     9. NEWSLETTER FORM
     Client-side validation + success state for the footer
     newsletter signup. No backend is wired up yet — swap the
     TODO below for a real fetch() call to your email provider.
     ============================================================ */
  const Newsletter = {
    form: null,
    input: null,
    successEl: null,

    init() {
      this.form = Utils.qs('#newsletter-form');
      if (!this.form) return;

      this.input = Utils.qs('#newsletter-email', this.form);
      this.successEl = Utils.qs('#newsletter-success');

      this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    },

    handleSubmit(e) {
      e.preventDefault();
      const value = this.input?.value.trim() || '';

      if (!Utils.isValidEmail(value)) {
        this.input?.focus();
        this.input?.setAttribute('aria-invalid', 'true');
        return;
      }

      this.input?.removeAttribute('aria-invalid');

      // TODO: replace with a real subscribe request, e.g.
      // fetch('/api/newsletter', { method: 'POST', body: JSON.stringify({ email: value }) });

      if (this.successEl) {
        this.successEl.classList.add('is-visible');
      }
      this.form.reset();
    }
  };

  /* ============================================================
     10. THIRD-PARTY INIT (AOS)
     AOS's own script is loaded via CDN in index.html; it just
     needs to be initialized once the DOM is ready.
     ============================================================ */
  const ThirdParty = {
    init() {
      if (typeof AOS !== 'undefined') {
        AOS.init({ duration: 1000, once: true });
      }
    }
  };

  /* ============================================================
     11. EVENTS / INIT
     Bootstraps every module once the DOM is ready.
     ============================================================ */
  const App = {
    init() {
      Preloader.init();
      TopLoader.init();
      Navigation.init();
      ScrollEffects.init();
      ScrollReveal.init();
      Counters.init();
      ProgressBars.init();
      Newsletter.init();
      ThirdParty.init();
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
  } else {
    App.init();
  }
})();
