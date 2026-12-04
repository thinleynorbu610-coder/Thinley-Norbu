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
      description: 'Biography of His Eminence Lam Sonam Loday — a cinematic Next.js site.',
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
