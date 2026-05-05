# Hillard Electric — Website

Single-page static site for Hillard Electric, a commercial electrical contractor
serving CA & AZ since 1991. No build step, no dependencies — just HTML, CSS, and JS.

## Quick start

Open `index.html` directly in any modern browser, or spin up a local server to
avoid browser security restrictions on `fetch`:

```bash
# Python (built-in)
cd hillard-electric
python -m http.server 8080
# then open http://localhost:8080

# Node (if you have npx)
npx serve .
```

## Files

```
hillard-electric/
├── index.html   — all markup
├── styles.css   — all styles (no framework)
├── script.js    — all interactivity
└── assets/
    └── logo.svg — H-bolt brand mark
```

## Contact form setup (Web3Forms)

The form POSTs to [Web3Forms](https://web3forms.com) (free, 250 submissions/month).

1. Go to <https://web3forms.com>, enter your email, copy the access key.
2. In `index.html` search for `YOUR_WEB3FORMS_ACCESS_KEY_HERE` and replace it.
3. Submit a test message and confirm delivery.

## Editable strings

| What | Where to search |
|------|----------------|
| Phone number (link) | `tel:+19098890644` |
| Phone number (display) | `(909) 889-0644` |
| Business hours | `Mon–Fri · 7am – 5pm` |
| Copyright year | `© 2026` |
| Form access key | `YOUR_WEB3FORMS_ACCESS_KEY_HERE` |

All appear in `index.html`. The phone number in the form error message is in `script.js` —
search `889-0644` in `script.js` to find and update it there too if the number changes.

## Accessibility features

- Skip-to-content link (visible on focus, top-left).
- All sections use semantic landmarks (`<header>`, `<main>`, `<footer>`, `<nav>`).
- Section headings wired to `aria-labelledby` on every `<section>`.
- Form fields use `aria-describedby` for inline error messages with `role="alert"`.
- Mobile menu includes a focus trap and `aria-expanded` state.
- `prefers-reduced-motion` stops the canvas animation and all CSS transitions/animations.
- Marquee is `aria-hidden`; a visually-hidden `<p>` lists all clients for screen readers.

## Browser support

Modern browsers — last 2 major versions of Chrome, Firefox, Safari, and Edge.
Requires: CSS custom properties, `IntersectionObserver`, `fetch`, Canvas 2D.

## Deploy

Drop the folder on any static host:

- **Netlify** — drag-and-drop the folder at <https://app.netlify.com>.
- **Vercel** — `vercel --prod` from inside the folder.
- **GitHub Pages** — push repo, enable Pages on the branch.
- **Existing host** — upload folder contents to the web root.
