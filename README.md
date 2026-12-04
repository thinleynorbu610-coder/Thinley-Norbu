# Thinley Norbu — Developer Portfolio

A production-ready, responsive portfolio built with **React 19 · Vite · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger · Framer Motion · Lucide**.

The hero is editorial: a cut-out portrait whose head breaks out of a warm circle, an oversized **FULL-STACK** behind it and a script **Developer** curving around the circle. Scrolling plays a pinned, step-by-step story (captions leave → the word breaks apart → the portrait steps forward → everything hands over to About). It is scrubbed to the scrollbar, so scrolling back up plays every step in reverse. Every section below reveals step by step in both directions too.

---

## 1. Run it

Requires **Node 20+**.

```bash
npm install
npm run dev          # http://localhost:5173
```

```bash
npm run typecheck    # TypeScript only
npm run build        # type-check + production build → dist/
npm run preview      # serve dist/ locally (http://localhost:4173)
```

The site works as soon as it starts. Everything personal is a clearly marked **placeholder** that you replace (next section) — placeholders are shown as inactive ("Not set yet", "Sample"), never as fake working links.

---

## 2. Make it yours (all the content lives in `src/data/`)

| File | What to edit |
|---|---|
| `src/data/profile.ts` | Name, role, college, About text, **email**, **LinkedIn URL**, portrait path |
| `src/data/github.ts` | **GitHub username**, how many repos, fallback repos |
| `src/data/skills.ts` | Skill groups and notes (no percentages, on purpose) |
| `src/data/projects.ts` | Projects: title, description, tech, image, GitHub / live-demo links |
| `src/data/journey.ts` | Timeline entries (add a `when: '2025'` to show a date) |
| `src/data/navigation.ts` | Navbar items |

Values containing `your-`, `your.`, `example.com` or `YOUR_` count as "not set": the UI greys them out instead of linking nowhere.

**Things only you can fill in** (they are placeholders right now):

1. `profile.contact.email` and `profile.contact.linkedin`
2. `github.username`
3. The three **Sample** projects — replace them with real work. Put screenshots in `public/images/projects/` (WebP/JPG, ~1200×900) and point `image` at them (`'/images/projects/my-app.webp'`). Leave `repo` / `demo` empty (`''`) until a link exists; the button is then shown as inactive. Remove `placeholder: true` once an entry is real.
4. The Journey entries are intentionally undated and generic — edit them so every line is true for you.

---

## 3. Portrait, logo and the scroll story

- **Portrait**: `public/images/thinley.webp` — a cut-out with a transparent background (≈525×890). To change it, export a new transparent WebP/PNG of yourself from the waist up and replace the file (or point `profile.photo` at it). It is used in the hero and the About card.
- **Logo**: `public/images/logo.png` (black on transparent), shown in the navbar next to the script word *Portfolio* (Great Vibes). `public/favicon.png` and `apple-touch-icon.png` are made from it.
- **Hero layout**: every hero measurement derives from `--d` (circle diameter) and `--cy` (circle centre) in `src/styles/index.css` (`.hero-stage`). The big word and the script word are `WORD` / `SCRIPT` at the top of `src/components/Hero.tsx`.
- **Scroll story**: the scrubbed GSAP timeline in `Hero.tsx` (four labelled steps; pin length `1.8 × viewport height`, `1.3×` on mobile). Section reveals use `Reveal` (`src/components/Reveal.tsx`, `once: false`) so they replay in reverse when scrolling up.

---

## 4. Contact form (real delivery — it never pretends to send)

The form validates in the browser **and** on the server, has a honeypot, a length limit and a server-side rate limit. It has three honest modes:

| Mode | When | What happens |
|---|---|---|
| **API** | `VITE_CONTACT_ENDPOINT` is set | POSTs JSON `{name,email,message,website}` to it; shows success only on a 2xx reply, otherwise a specific error |
| **Email app** | no endpoint, but a real `profile.contact.email` | button reads "Open in email app" and opens a pre-filled `mailto:` — it says plainly that nothing was sent from the page |
| **Unavailable** | neither | button disabled with an explanatory notice |

### Option A — the bundled Node API (Express + Nodemailer)

```bash
npm run server:install                 # installs server/ dependencies
cp server/.env.example server/.env     # then fill it in
cp .env.example .env.local             # VITE_CONTACT_ENDPOINT=/api/contact
npm run dev:server                     # API on :8787  (in a 2nd terminal; `npm run dev` proxies /api to it)
```

`server/.env` (secrets stay on the server — never in the frontend):

```
CONTACT_TO=you@gmail.com
CONTACT_FROM="Portfolio <you@gmail.com>"
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=you@gmail.com
SMTP_PASS=<a Gmail "App Password", not your login password>
ALLOWED_ORIGIN=https://your-site.netlify.app      # the website allowed to call the API
```

Gmail App Passwords: Google Account → Security → 2-Step Verification → App passwords. Any SMTP provider (Brevo, Resend, Mailgun, your own domain) works the same way.

Check it: `GET /api/health` → `{"ok":true,"mail":"configured"}`. Without SMTP settings `/api/contact` answers **503** (and the form shows that) rather than silently dropping messages.

Deploy the API to any Node host (Render, Railway, Fly.io…): start command `node server/index.js`, set the env vars above, set `TRUST_PROXY=1`, and build the site with `VITE_CONTACT_ENDPOINT=https://your-api.example.com/api/contact`. Or run **everything on one host**: `npm run build`, then `SERVE_STATIC=true node server/index.js` serves `dist/` and the API together.

### Option B — a hosted form service (no server)
Create a form at Formspree / Basin / similar and set `VITE_CONTACT_ENDPOINT` to its URL (they accept JSON with `Accept: application/json`).

---

## 5. GitHub section

Set `github.username` in `src/data/github.ts`. Repositories are fetched in the visitor's browser from the **official REST API** (`api.github.com`, unauthenticated — **no token ever ships in the frontend**). It:

- loads lazily (only when the section is near the viewport),
- caches for 15 min in `localStorage` (anonymous limit is 60 requests/hour per IP),
- hides forks and archived repos, shows name / description / language / stars / last update / link, plus a profile link,
- shows skeletons while loading, and on rate-limit / 404 / network error shows a clear message with **Retry** and falls back to the last cached result, then to `fallbackRepos`.

---

## 6. Deploy

The site is static (`npm run build` → `dist/`).

- **Netlify**: connect the repo — `netlify.toml` already sets build command, publish dir and cache headers.
- **Vercel**: import the repo — `vercel.json` is included (Framework: Vite).
- **GitHub Pages / sub-folder**: set `base: '/repo-name/'` in `vite.config.ts` and update the absolute `/images/…` paths in `src/data/profile.ts`, `src/utils/intro.ts` and `index.html`.

Add `VITE_CONTACT_ENDPOINT` as an environment variable on the host (it is baked in at build time). Nothing loads from a CDN at runtime: fonts and images are all local.

---

## 7. Performance, accessibility and fallbacks

- **Light**: no WebGL. The portrait (≈110 kB WebP) is preloaded from `index.html`; the loader waits for it, the logo and the fonts (8 s failsafe) and shows real progress.
- Only `transform`/`opacity` (and a small blur on reveals) are animated; GSAP timelines are reverted on unmount by `useGSAP`.
- **`prefers-reduced-motion`**: no intro, no pinned scroll story; content simply appears.
- Keyboard: skip link, visible focus rings, `aria-current` in the nav, labelled form fields with `aria-invalid`/error text, `aria-live` status messages, and an `<h1>` for screen readers.
- No horizontal scroll from 320 px to 1920 px; on phones the big word sits above the portrait instead of behind it.

---

## 8. Project structure

```
src/
  components/   Navbar Hero About Skills Projects GitHub Journey Contact Footer Loader Reveal …
  data/         profile skills projects journey github navigation   ← edit these
  hooks/        useGithubRepos useMediaQuery useInView
  utils/        scroll validators links math store intro
  lib/gsap.ts   plugin registration
public/
  images/thinley.webp  images/logo.png  images/projects/  favicon.png
scripts/        build-project-art.mjs
server/         index.js  .env.example  (contact API)
```

## 9. Troubleshooting

- **Portrait missing in the hero** → check that `public/images/thinley.webp` exists and matches `profile.photo`.
- **Contact form says "not connected"** → set `VITE_CONTACT_ENDPOINT` (or a real email in `profile.ts`) and restart `npm run dev`.
- **Contact API answers 503** → `server/.env` is missing or still has the example values.
- **Contact API answers 403/CORS error from the browser** → add your site's exact origin to `ALLOWED_ORIGIN`.
- **GitHub says "hourly limit reached"** → wait, or press Retry later; cached/fallback repos are shown meanwhile.
