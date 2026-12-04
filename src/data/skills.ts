/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  EDIT ME — skills
 * ─────────────────────────────────────────────────────────────────────────────
 *  No percentages on purpose: a number can't honestly describe a skill. Each `note` says where the
 *  skill was actually used (projects on github.com/thinleynorbu610-coder).
 */
export type SkillIcon = 'layout' | 'server' | 'database' | 'wrench';

export interface Skill {
  name: string;
  note?: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  blurb: string;
  icon: SkillIcon;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    blurb: 'Interfaces people can see, touch and enjoy.',
    icon: 'layout',
    skills: [
      { name: 'React', note: 'DrukHaus, Nexora, QuickBite, YGHSS' },
      { name: 'Next.js', note: 'Heritage Loom, Buli Trulku' },
      { name: 'TypeScript', note: 'RobotDesigns, Heritage Loom' },
      { name: 'Tailwind CSS', note: 'Responsive, token-based styling' },
      { name: 'Three.js · GSAP', note: 'Scroll-driven 3D in RobotDesigns' },
      { name: 'HTML · CSS · JavaScript', note: 'The foundation under all of it' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend',
    blurb: 'The logic, APIs and data work behind the screen.',
    icon: 'server',
    skills: [
      { name: 'Node.js · Express', note: 'Heritage Loom API, QuickBite' },
      { name: 'Go', note: 'HTTP handlers, middleware, JSON APIs — BhutanCare' },
      { name: 'Python', note: 'Data analysis and web apps' },
      { name: 'Flask · Jinja2', note: 'Bhutan Labour Analytics dashboard' },
      { name: 'Pandas · Plotly', note: 'Survey data cleaning and charts' },
      { name: 'Java', note: 'Object-oriented programming foundations' },
    ],
  },
  {
    id: 'database',
    title: 'Database',
    blurb: 'Storing and shaping data.',
    icon: 'database',
    skills: [
      { name: 'MongoDB', note: 'Users, orders and listings in Heritage Loom' },
      { name: 'PostgreSQL', note: 'Schema design, joins, normalisation — QuickBite, BhutanCare' },
      { name: 'MySQL', note: 'Relational data and SQL' },
      { name: 'SQLite', note: 'Lightweight local databases' },
    ],
  },
  {
    id: 'tools',
    title: 'Tools',
    blurb: 'How the work gets built and shipped.',
    icon: 'wrench',
    skills: [
      { name: 'Git · GitHub', note: 'Every project versioned and public' },
      { name: 'VS Code', note: 'Daily editor' },
      { name: 'Docker', note: 'Containers and compose — BhutanCare' },
      { name: 'Figma', note: 'Wireframes and prototypes before building' },
      { name: 'Render · Netlify', note: 'Where the live demos are deployed' },
    ],
  },
];
