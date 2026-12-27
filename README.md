# Arcade Points Calculator

A clean, Soft Neobrutalist web app for calculating **Google Skills Arcade 2026** points, tracking official swag tiers & caps, monitoring Facilitator Program milestones, and planning your path to Legend.

## Features
- **Live Public Profile URL Extraction** â€” paste any `skills.google/public_profiles/...` or `cloudskillsboost.google/public_profiles/...` URL to automatically extract earned badges, detect GEAR, and filter duplicates (read-only, no login required).
- **Optional First-Party Proxy** â€” includes `worker/profile-proxy.js` (Cloudflare Worker) so you can point `VITE_PROXY_URL` to your own zero-rate-limit proxy if desired.
- **Official Google-Sourced Rules & Tier Caps** â€” 2026 tiers (**Trooper 50â€“74 Â· cap 6,000**, **Ranger 75â€“94 Â· cap 4,000**, **Champion 95â€“119 Â· cap 3,000**, **Legend 120+ Â· cap 2,500**) plus 2025 comparison and interactive **Waterfall System Simulator**.
- **Facilitator Program Mode** â€” dual progress bars across Milestone 1 (`+5`), Milestone 2 (`+15`), Milestone 3 (`+25`), and Ultimate (`+35`, highest non-stacking bonus), plus the **+10 GEAR AI Agent** bonus toggle.
- **Smart Goal Planner & Badge Checklist** â€” 3 actionable routes to your target tier + persistent `localStorage` Syllabus checklist.
- **Shareable PNG Score Card** â€” client-side Canvas export in matching Soft Neobrutalism style.
- **SEO & GitHub Pages Ready** â€” canonical tags, Open Graph & Twitter Card preview (`public/og-image.jpg`), `JSON-LD` (`WebApplication` + `FAQPage`), `robots.txt`, `sitemap.xml`, `site.webmanifest`, and `.github/workflows/deploy.yml`.

## Official Google References
- [Google Skills](https://www.skills.google/)
- [Official Google Skills Arcade](https://go.cloudskillsboost.google/arcade)
- [Arcade Facilitator Portal](https://rsvp.withgoogle.com/events/arcade-facilitator/home)
- [Google Developer Forums](https://discuss.google.dev/)

## Local Development
```bash
npm install
npm run dev
npm run lint
npm run build
```

## GitHub Pages Deployment
Push this repository to GitHub (default branch `main`) and enable **Settings â†’ Pages â†’ Source: GitHub Actions**. The workflow in `.github/workflows/deploy.yml` builds and deploys automatically with dynamic subpath detection.

*Disclaimer: Independent community utility built strictly from official public Google documentation. Not affiliated with, endorsed, or sponsored by Google LLC.*

## License

Licensed under the [MIT License](./LICENSE).
