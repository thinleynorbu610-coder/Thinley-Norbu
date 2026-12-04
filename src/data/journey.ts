/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  EDIT ME — development journey
 * ─────────────────────────────────────────────────────────────────────────────
 *  Dates come from the repositories on github.com/thinleynorbu610-coder. Only list things that are
 *  true — milestones you've actually reached or are actually working on.
 */
export interface JourneyEntry {
  title: string;
  description: string;
  /** Short label such as "Foundation" or "In progress". */
  tag: string;
  /** Optional, e.g. "2025". */
  when?: string;
}

export const journey: JourneyEntry[] = [
  {
    title: 'Started exploring programming',
    description:
      'First lines of code — and a lot of broken things. The start of Computer Science at Gyalpozhing College of Information Technology in Bhutan.',
    tag: 'Foundation',
    when: '2024',
  },
  {
    title: 'Started building web projects',
    description:
      'HTML, CSS and JavaScript first — semantic markup, responsive layouts, the DOM and async/await — then actual deployed sites, plus PostgreSQL and REST API basics.',
    tag: 'Web',
    when: '2025',
  },
  {
    title: 'Building in public on GitHub',
    description:
      'Opened my GitHub and began shipping every project there, starting with my first personal portfolio in plain HTML, CSS and JavaScript.',
    tag: 'GitHub',
    when: 'Apr 2026',
  },
  {
    title: 'First real-world websites',
    description:
      'DrukHaus for a Bhutanese house-design business and a website for Yangchen Gatshel Higher Secondary School — learning React, Vite, routing and how to design around real content.',
    tag: 'Frontend',
    when: 'Sep – Oct 2026',
  },
  {
    title: 'TypeScript, Next.js and motion',
    description:
      'Buli Trulku, a cinematic biography in Next.js and TypeScript, and Nexora, a team platform with animated transitions.',
    tag: 'Craft',
    when: 'Oct – Nov 2026',
  },
  {
    title: 'Full stack, 3D and campus tools',
    description:
      'Heritage Loom — a full e-commerce platform on Express and MongoDB with auth, orders and admin tools; RobotDesigns, a scroll-driven 3D robot in Three.js; and QuickBite, QR ordering for the Dragon Block canteens.',
    tag: 'Full stack',
    when: 'Nov 2026',
  },
  {
    title: 'Data analysis with Python',
    description:
      'Bhutan Labour Analytics: analysing the Labour Force Survey 2025 with Pandas and presenting it as a six-page Flask + Plotly dashboard.',
    tag: 'Data',
    when: 'Dec 2026',
  },
  {
    title: 'Professional software developer',
    description:
      'Shipping products people rely on — going deeper into AI, Go and PostgreSQL backends and complete products like BhutanCare. The journey of learning never ends.',
    tag: 'Goal',
    when: 'Future',
  },
];
