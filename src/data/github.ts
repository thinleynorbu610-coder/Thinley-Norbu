/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  EDIT ME — GitHub
 * ─────────────────────────────────────────────────────────────────────────────
 *  Set `username` to your GitHub login. Public repositories are then fetched from the official
 *  REST API (https://api.github.com) in the browser — no token is used or needed, so nothing
 *  secret ships in the frontend. Unauthenticated requests are limited to 60 per hour per visitor IP;
 *  results are therefore cached for `cacheMinutes`, and `fallbackRepos` are shown if the API is
 *  unreachable or rate-limited.
 */
export interface Repo {
  name: string;
  description: string | null;
  language: string | null;
  url: string;
  stars?: number;
  updatedAt?: string;
}

export const github = {
  username: 'thinleynorbu610-coder',
  /** How many repositories to show. */
  maxRepos: 6,
  /** Hide forks? */
  includeForks: false,
  /** Cache the API response in the visitor's browser for this long. */
  cacheMinutes: 15,

  /** Repositories never listed (e.g. the profile README repo). */
  hideRepos: ['thinleynorbu610-coder'],

  /**
   * Descriptions shown on the site, by repository name. Used instead of the GitHub description
   * (most repos have none set on GitHub). Repos not listed here fall back to their GitHub description.
   */
  descriptions: {
    'Thinley-Norbu': 'This portfolio — React, TypeScript, Tailwind and GSAP scroll storytelling with an editorial cut-out hero.',
    RobotDesigns: 'NDesigns showcase: a humanoid robot of ~76 meshes that assembles as you scroll down and comes apart as you scroll up — Three.js + GSAP.',
    BhutanLabourDashboard: 'Six-page analytics dashboard on the Bhutan Labour Force Survey 2025 — Python, Pandas, Flask and Plotly.',
    'heritage-loom': 'Full-stack marketplace for hand-woven Bhutanese textiles — Next.js frontend on an Express + MongoDB API with auth, orders and admin tools.',
    Nexero: 'Nexora — the website of our technology team: team profiles, projects and services, built with React, Vite and Framer Motion.',
    'Buli-Trulku': 'Cinematic, scroll-led biography of Kyabje Buli Trulku Rinpoche — lineage, teachers and legacy, in Next.js and TypeScript.',
    Drukhaus: 'Website for a Bhutanese house-design business: house and duplex catalogue, wishlist and custom-design requests — React + Tailwind.',
    YGHSS: 'Website for Yangchen Gatshel Higher Secondary School: notices, events, gallery and school life — React + Vite.',
    'Thinley-Norbu-portfolio': 'My first portfolio — plain HTML, CSS and JavaScript with a learning log, toolkit and project pages.',
    'surprise-Birthday': 'A personal birthday-surprise page with memories, music and a countdown — React + Vite.',
  } as Record<string, string>,

  /**
   * Shown when the live data is unavailable (or while `username` is still the placeholder).
   * Replace with a few of your real repositories, or leave empty to hide the section on failure.
   */
  fallbackRepos: [
    {
      name: 'RobotDesigns',
      description: 'Scroll-driven 3D humanoid robot that assembles and comes apart as you scroll.',
      language: 'TypeScript',
      url: 'https://github.com/thinleynorbu610-coder/RobotDesigns',
    },
    {
      name: 'heritage-loom',
      description: 'Full-stack marketplace for Bhutanese textiles — Next.js, Express and MongoDB.',
      language: 'TypeScript',
      url: 'https://github.com/thinleynorbu610-coder/heritage-loom',
    },
    {
      name: 'BhutanLabourDashboard',
      description: 'Interactive Flask + Plotly dashboard on the Bhutan Labour Force Survey 2025.',
      language: 'Python',
      url: 'https://github.com/thinleynorbu610-coder/BhutanLabourDashboard',
    },
    {
      name: 'Buli-Trulku',
      description: 'Cinematic, scroll-led biography of Kyabje Buli Trulku Rinpoche — Next.js and TypeScript.',
      language: 'TypeScript',
      url: 'https://github.com/thinleynorbu610-coder/Buli-Trulku',
    },
    {
      name: 'Drukhaus',
      description: 'Bhutanese house designs and duplex plans — React, Vite and Tailwind.',
      language: 'JavaScript',
      url: 'https://github.com/thinleynorbu610-coder/Drukhaus',
    },
    {
      name: 'Nexero',
      description: 'Nexora — a dark-themed team platform built with React and Framer Motion.',
      language: 'JavaScript',
      url: 'https://github.com/thinleynorbu610-coder/Nexero',
    },
  ] as Repo[],
};
