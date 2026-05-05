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

  // Gather focusable nav links for the trap; computed once on first open
  // (links are static HTML so one-time collection is sufficient)
  const getNavLinks = () => Array.from(nav.querySelectorAll('a[href]'));

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';

    if (open) {
      // Move focus to first nav link when menu opens
      const links = getNavLinks();
      if (links.length) links[0].focus();
    }
  }

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
    // Return focus to toggle when closing via button click
    if (isOpen) toggle.focus();
  });

  nav.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener('keydown', (e) => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';

    if (e.key === 'Escape' && isOpen) {
      setOpen(false);
      toggle.focus();
      return;
    }

    // Focus trap: intercept Tab while menu is open
    if (e.key === 'Tab' && isOpen) {
      const links = getNavLinks();
      if (links.length === 0) return;
      const first = links[0];
      const last = links[links.length - 1];

      if (e.shiftKey) {
        // Shift+Tab on first link → wrap to last
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        // Tab on last link → wrap to first
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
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

// === Circuit board animation ===
(function circuitAnimation() {
  const canvas = document.querySelector('.hero__canvas');
  if (!canvas) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const GRID = 56;            // grid cell size in css pixels
  const NODE_PROBABILITY = 0.55;
  let   PULSE_TARGET = window.innerWidth < 768 ? 14 : 28;
  const PULSE_SPEED = 0.014;  // fraction of segment per frame
  const RED_PULSE_RATIO = 0.18;
  const PULSE_MAX_LIFE = 1800;  // ~30s at 60fps

  let nodes = [];   // { x, y, neighbors: [Node] }
  let edges = [];   // { a: Node, b: Node }
  let pulses = [];  // { edge, t, dir, color }
  let staticCanvas = null;
  let staticCtx = null;
  let raf = null;
  let cssW = 0, cssH = 0;

  function setSize() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    cssW = rect.width;
    cssH = rect.height;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!staticCanvas) {
      staticCanvas = document.createElement('canvas');
      staticCtx = staticCanvas.getContext('2d');
    }
    staticCanvas.width = canvas.width;
    staticCanvas.height = canvas.height;
    staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    PULSE_TARGET = rect.width < 768 ? 7 : 14;
    buildGrid(rect.width, rect.height);
    drawStatic(rect.width, rect.height);
  }

  function buildGrid(w, h) {
    nodes = [];
    edges = [];
    const cols = Math.ceil(w / GRID) + 1;
    const rows = Math.ceil(h / GRID) + 1;
    const grid = [];
    for (let cx = 0; cx < cols; cx++) {
      grid[cx] = [];
      for (let cy = 0; cy < rows; cy++) {
        if (Math.random() < NODE_PROBABILITY) {
          const node = {
            x: cx * GRID + (Math.random() * 6 - 3),
            y: cy * GRID + (Math.random() * 6 - 3),
            neighbors: []
          };
          grid[cx][cy] = node;
          nodes.push(node);
        }
      }
    }
    // Connect orthogonal neighbors
    for (let cx = 0; cx < cols; cx++) {
      for (let cy = 0; cy < rows; cy++) {
        const a = grid[cx]?.[cy];
        if (!a) continue;
        const right = grid[cx + 1]?.[cy];
        const down = grid[cx]?.[cy + 1];
        if (right && Math.random() < 0.7) {
          edges.push({ a, b: right });
          a.neighbors.push({ node: right, edge: edges[edges.length - 1] });
          right.neighbors.push({ node: a, edge: edges[edges.length - 1] });
        }
        if (down && Math.random() < 0.7) {
          edges.push({ a, b: down });
          a.neighbors.push({ node: down, edge: edges[edges.length - 1] });
          down.neighbors.push({ node: a, edge: edges[edges.length - 1] });
        }
      }
    }
    pulses = [];
  }

  function drawStatic(w, h) {
    staticCtx.clearRect(0, 0, w, h);
    // Edges
    staticCtx.strokeStyle = 'rgba(0, 212, 255, 0.10)';
    staticCtx.lineWidth = 1;
    staticCtx.lineCap = 'round';
    staticCtx.beginPath();
    for (const e of edges) {
      staticCtx.moveTo(e.a.x, e.a.y);
      staticCtx.lineTo(e.b.x, e.b.y);
    }
    staticCtx.stroke();
    // Nodes
    staticCtx.fillStyle = 'rgba(0, 212, 255, 0.20)';
    for (const n of nodes) {
      staticCtx.beginPath();
      staticCtx.arc(n.x, n.y, 1.6, 0, Math.PI * 2);
      staticCtx.fill();
    }
  }

  function spawnPulse() {
    if (edges.length === 0) return;
    const edge = edges[Math.floor(Math.random() * edges.length)];
    const dir = Math.random() < 0.5 ? 1 : -1;
    const color = Math.random() < RED_PULSE_RATIO ? 'red' : 'cyan';
    pulses.push({ edge, t: dir === 1 ? 0 : 1, dir, color, life: 0 });
  }

  function step() {
    if (edges.length === 0) { raf = requestAnimationFrame(step); return; }
    while (pulses.length < PULSE_TARGET) spawnPulse();

    ctx.clearRect(0, 0, cssW, cssH);
    ctx.drawImage(staticCanvas, 0, 0, cssW, cssH);

    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.t += PULSE_SPEED * p.dir;
      p.life += 1;

      const a = p.dir === 1 ? p.edge.a : p.edge.b;
      const b = p.dir === 1 ? p.edge.b : p.edge.a;
      const t = Math.max(0, Math.min(1, p.t));
      const x = a.x + (b.x - a.x) * t;
      const y = a.y + (b.y - a.y) * t;

      // Trail
      const grad = ctx.createRadialGradient(x, y, 0, x, y, 12);
      const cyanCol = 'rgba(0, 212, 255,';
      const redCol  = 'rgba(212, 43, 34,';
      const col = p.color === 'red' ? redCol : cyanCol;
      grad.addColorStop(0, col + ' 0.95)');
      grad.addColorStop(0.4, col + ' 0.45)');
      grad.addColorStop(1, col + ' 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - 13, y - 13, 26, 26);

      // Node arrival → flash + redirect
      if ((p.dir === 1 && p.t >= 1) || (p.dir === -1 && p.t <= 0)) {
        const arrivedAt = b;
        // Flash node
        ctx.fillStyle = p.color === 'red' ? 'rgba(212, 43, 34, 0.9)' : 'rgba(0, 212, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(arrivedAt.x, arrivedAt.y, 4, 0, Math.PI * 2);
        ctx.fill();

        const choices = arrivedAt.neighbors.filter(n => n.edge !== p.edge);
        if (choices.length === 0 || p.life > PULSE_MAX_LIFE) {
          pulses.splice(i, 1);
          continue;
        }
        const next = choices[Math.floor(Math.random() * choices.length)];
        p.edge = next.edge;
        p.dir = next.edge.a === arrivedAt ? 1 : -1;
        p.t = p.dir === 1 ? 0 : 1;
      }
    }
    raf = requestAnimationFrame(step);
  }

  function start() {
    setSize();
    if (reduceMotion) {
      // Static-only
      ctx.drawImage(staticCanvas, 0, 0, cssW, cssH);
      return;
    }
    raf = requestAnimationFrame(step);
  }

  function stop() { if (raf) cancelAnimationFrame(raf); raf = null; }

  // Pause when offscreen for perf
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (reduceMotion) return;
      if (entry.isIntersecting) { if (!raf) raf = requestAnimationFrame(step); }
      else stop();
    }
  });
  io.observe(canvas);

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(setSize, 150);
  });

  start();
})();

// === Contact form ===
(function contactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const submitBtn = form.querySelector('.form__submit');
  const submitLabel = form.querySelector('.form__submit-label');
  const spinner = form.querySelector('.form__spinner');
  const formError = form.querySelector('#form-error');
  const successPanel = form.querySelector('#form-success');
  const resetBtn = form.querySelector('#form-reset');

  // Email focus button
  document.querySelectorAll('[data-focus-form]').forEach(btn => {
    btn.addEventListener('click', () => {
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => form.querySelector('#f-name').focus(), 400);
    });
  });

  function setFieldError(name, msg) {
    const control = form.querySelector(`[name="${name}"]`);
    const field = control?.closest('.field');
    const err = form.querySelector(`#err-${name === 'project_type' ? 'type' : name === 'message' ? 'msg' : name}`);
    if (!field || !err) return;
    err.textContent = msg || '';
    field.classList.toggle('has-error', !!msg);
    if (control) control.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function validate() {
    let ok = true;
    const data = new FormData(form);
    if (!data.get('name')?.trim()) { setFieldError('name', 'Please enter your name.'); ok = false; } else setFieldError('name', '');
    const email = data.get('email')?.trim() || '';
    if (!email) { setFieldError('email', 'Please enter your email.'); ok = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setFieldError('email', 'That email looks off — please check.'); ok = false; }
    else setFieldError('email', '');
    if (!data.get('project_type')) { setFieldError('project_type', 'Pick a project type.'); ok = false; } else setFieldError('project_type', '');
    if (!data.get('message')?.trim()) { setFieldError('message', 'Please include a short message.'); ok = false; } else setFieldError('message', '');
    return ok;
  }

  function setLoading(on) {
    submitBtn.disabled = on;
    spinner.hidden = !on;
    submitLabel.textContent = on ? 'Sending…' : 'Send Message';
  }

  function showSuccess() {
    successPanel.hidden = false;
    // Hide all original form children except the success panel
    Array.from(form.children).forEach(child => {
      if (child !== successPanel) child.style.display = 'none';
    });
  }

  function showError(msg) {
    formError.textContent = msg;
    formError.hidden = false;
  }

  resetBtn?.addEventListener('click', () => {
    form.reset();
    Array.from(form.children).forEach(child => { child.style.display = ''; });
    successPanel.hidden = true;
    formError.hidden = true;
    ['name', 'email', 'phone', 'project_type', 'message'].forEach(n => setFieldError(n, ''));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submitBtn.disabled) return;
    formError.hidden = true;
    if (!validate()) return;

    // Honeypot
    if (form.querySelector('[name="botcheck"]').checked) return;

    setLoading(true);
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: new FormData(form),
      });
      if (!res.ok) throw new Error('bad status ' + res.status);
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'submission failed');
      showSuccess();
    } catch (err) {
      showError("Couldn't send right now — please call (909) 889-0644 or try again.");
      setLoading(false);
      return;
    }
    setLoading(false);
  });
})();

// === Reveal on scroll ===
(function revealObserver() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = document.querySelectorAll('[data-reveal]');
  if (reduceMotion) {
    targets.forEach(t => t.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
  targets.forEach(t => io.observe(t));
})();

// === Nav active section ===
(function navActiveSection() {
  const links = document.querySelectorAll('[data-nav-link]');
  if (links.length === 0) return;
  const linkBySection = new Map();
  links.forEach(l => {
    const id = l.getAttribute('href').replace('#', '');
    linkBySection.set(id, l);
  });
  const sections = Array.from(linkBySection.keys())
    .map(id => document.getElementById(id))
    .filter(Boolean);

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.id;
      const link = linkBySection.get(id);
      if (!link) return;
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('is-active'));
        link.classList.add('is-active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

  sections.forEach(s => io.observe(s));
})();
