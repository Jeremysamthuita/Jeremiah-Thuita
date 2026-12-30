# Jeremiah Thuita Ndumbi — Portfolio

Personal portfolio website for **Jeremiah Thuita Ndumbi** (*Jerry Sam*), Full-Stack Web & Application Developer, UI/UX Designer, and Founder & CEO of **J-Techtronic Solutions Company Ltd.**, based in Nairobi, Kenya.

## Live Links & Profiles

- **GitHub Repository:** [github.com/Jeremysamthuita/Jeremiah-Thuita](https://github.com/Jeremysamthuita/Jeremiah-Thuita)
- **Portfolio / Company Web App:** [jtechltd.netlify.app](https://jtechltd.netlify.app/)
- **Google Sites:** [sites.google.com/view/jeremiah-thuita](https://sites.google.com/view/jeremiah-thuita)
- **LinkedIn:** [linkedin.com/in/eng-jeremiah-thuita-1318b2254](https://linkedin.com/in/eng-jeremiah-thuita-1318b2254)
- **GitHub:** [@Jeremysamthuita](https://github.com/Jeremysamthuita)

## Key Features

- **Dark Luxury Default Theme:** Obsidian Black (`#0A0A0A`–`#111111`), Rich Charcoal (`#1A1A1D` / `#222226`), and Champagne Gold (`#D4AF37`) accents.
- **Multi-Theme Switcher:** Smooth CSS-variable switching between **Dark Luxury**, **Clean Minimal**, **Midnight Silver**, and **Deep Emerald** persisted in `localStorage`.
- **Responsive Editorial Hero:** Blended portrait composition integrated into the right side of the canvas across desktop and mobile viewports using theme-aware CSS masks and subtle corner brackets.
- **Selected Projects & Live Previews:** Interactive case-study modals, category filtering, and live landing page preview thumbnails with fallback visuals.
- **GitHub Insights Live:** Real-time public repository stats, language distribution chart (Chart.js), and filterable repository cards powered by the GitHub REST API.
- **J-Techtronic Solutions Catalog:** Dedicated company section showcasing core IT services, software & web development, strategic tech leadership, computer accessories, and branding offerings.
- **Background & Direct Connect:** Interactive Experience, Education & Certifications timelines, domain-filterable skills matrix, print-ready CV mode (`Ctrl+P`), and direct WhatsApp/call QR code integration.

## Repository Structure

```text
.
├── index.html               # Single-file portfolio app with inline CSS, JS, assets & SEO schema
├── sitemap.xml              # XML sitemap for search engine indexing
├── robots.txt               # Search crawler directives & sitemap pointer
├── manifest.webmanifest     # Web app manifest for mobile & discovery metadata
├── drive-storage.gs         # Optional Google Apps Script storage helper
├── GOOGLE_DRIVE_SETUP.md    # Setup guide for optional Google Drive storage
└── README.md                # Project documentation
```

## SEO & Search Engine Optimization

- **Google Search Console Verification:** HTML `<meta name="google-site-verification" content="jSX6MHsPyuaZg6XkJBf1dORf4jXHfMTlhi5baXB20LU" />` tag included in `index.html`.
- **Structured Data (JSON-LD):** `Person`, `Organization`, `WebSite`, and `ProfilePage` Schema.org graph for rich search results.
- **Social Previews:** Open Graph (`og:*`) and Twitter/X Card (`twitter:*`) tags for clean link previews on LinkedIn, WhatsApp, and X.
- **Crawlability & Indexing:** Canonical `<link rel="canonical">`, `robots` and `googlebot` meta directives, `robots.txt`, `sitemap.xml`, and `manifest.webmanifest`.

### Submitting Your Sitemap to Google Search Console

1. Open Google Search Console and verify your active live site property using the HTML meta tag already inside `index.html`.
2. Under **Sitemaps**, submit `sitemap.xml` (update the `<loc>` URL in `sitemap.xml`, `robots.txt`, and `<link rel="canonical">` in `index.html` to match your primary deployed domain if you host on a different URL).

## Local Preview & Deployment

- **Preview locally:** Open `index.html` directly in any modern browser or serve the folder with VS Code Live Server.
- **Optional shared Drive storage:** See `GOOGLE_DRIVE_SETUP.md` and `drive-storage.gs` for deploying the Apps Script endpoint.
- **Deploy:** Push changes to the `main` branch of `Jeremysamthuita/Jeremiah-Thuita` to publish on your static host (GitHub Pages or Netlify).

---

&copy; 2026 Jeremiah Thuita Ndumbi · J-Techtronic Solutions Company Ltd.
