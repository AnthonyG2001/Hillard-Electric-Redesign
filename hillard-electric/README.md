# Hillard Electric — Website

Static single-page site. No build step. Open `index.html` in a browser.

## Setup: Contact form

The contact form submits via [Web3Forms](https://web3forms.com) (free tier, 250 submissions/month).

1. Visit https://web3forms.com → enter the destination email → copy the access key.
2. Open `index.html`, search for `YOUR_WEB3FORMS_ACCESS_KEY_HERE`, replace with your key.
3. Submit a test message; check that it arrives.

## Deploy

Drop the `hillard-electric/` folder on any static host:
- **Netlify**: drag-and-drop on app.netlify.com.
- **Vercel**: `vercel --prod` from inside the folder.
- **GitHub Pages**: push to a repo, enable Pages on the branch.
- **Existing host**: upload the folder contents to the web root.
