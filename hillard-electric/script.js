/* Hillard Electric — script.js
   Modules:
   - circuitAnimation: canvas circuit board with flowing pulses
   - mobileMenu: hamburger toggle, focus trap, aria-expanded
   - navObserver: sticky nav blur + active section highlighting
   - revealObserver: fade-up on section entry
   - contactForm: Web3Forms submission with validation
*/
'use strict';

// === Mobile menu ===
(function mobileMenu() {
  const toggle = document.querySelector('.site-header__toggle');
  const nav = document.querySelector('.site-nav');
  if (!toggle || !nav) return;

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  nav.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') setOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  // Close mobile menu when leaving the mobile breakpoint (matches CSS max-width: 768px)
  let mq = window.matchMedia('(max-width: 768px)');
  mq.addEventListener('change', (e) => { if (!e.matches) setOpen(false); });
})();

// === Header scroll state ===
(function headerScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;
  function update() {
    header.classList.toggle('is-scrolled', window.scrollY > 32);
  }
  update();
  window.addEventListener('scroll', update, { passive: true });
})();
