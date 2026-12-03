# nicholaskadunce-site

Personal website and resume for Nicholas Kadunce, Plant Manager.

## Structure

- `public/`: static site files, served by GitHub Pages
  - `index.html`: the single-page site (self-contained, inline CSS and JS)
  - `article.html`: reading page for the Metals & Mining Review article "Building Operations that Deliver Results", with the cover image and attribution; linked from the site's In print section
  - `resume.html`: two-page print resume (source of `Nicholas_Kadunce_Resume.pdf`)
  - `Nicholas_Kadunce_Resume.pdf`: the resume, printed from `resume.html` with Playwright (Chromium, Letter, no margins)
  - `dashboard.html`: the Daily Operations Review demo (representative data) linked from the site
  - `nk-logo.png`, `favicon.png`, `mmr-cover.jpg`: assets
  - `og/`: 1200×630 link-preview images (home, resume, article) used by the Open Graph and Twitter tags in each page's `<head>`
- `tools/og-images/`: source for the preview images. To change one, edit the text in `card.html`, then run `node tools/og-images/render.js` from the repo root (needs Playwright)
- `cloudflare-worker/`: serverless backend for the "Ask about Nicholas" assistant (Claude Sonnet 5.5); deploy steps in `cloudflare-worker/DEPLOY.md`

## AI assistant

The site includes an assistant that calls a Cloudflare Worker proxy, which holds the system prompt and forwards the conversation to the Anthropic API. The system prompt lives only in the worker, never in the page. The worker:

- answers only requests from the site's own addresses (`ALLOWED_ORIGINS` in `cloudflare-worker/wrangler.toml`);
- limits each visitor, by IP address, to 3 questions per 10 seconds and 10 per minute (Cloudflare rate limiting bindings);
- rejects oversized requests and keeps only well-formed user and assistant turns from the client history, so the rules in the system prompt cannot be widened from the browser;
- caches the system prompt to lower the cost of each question.

Merging to `main` updates the website but not the worker. To deploy the worker, follow `cloudflare-worker/DEPLOY.md`. In short, from `cloudflare-worker/`:

1. `npx wrangler@latest login` (first time only)
2. `npx wrangler@latest deploy`

The API key is a Cloudflare secret set once with `npx wrangler secret put ANTHROPIC_API_KEY`; it is never stored in the repo. The site calls the deployed worker URL set as `AI_WORKER_URL` in `index.html`.
