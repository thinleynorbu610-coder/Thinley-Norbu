/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  EDIT ME — projects
 * ─────────────────────────────────────────────────────────────────────────────
 *  Real projects from github.com/thinleynorbu610-coder. Cover images are screenshots of the live
 *  sites in /public/images/projects/.
 *
 *    - image:  put a file in /public/images/projects/ and reference it as '/images/projects/my-shot.webp'
 *              (leave '' to show a typographic cover instead)
 *    - repo / demo: leave '' (empty) if there is no link yet — the button is then shown as inactive
 */
export interface Project {
  id: string;
  title: string;
  kind: string;
  description: string;
  tech: string[];
  image: string;
  /** Alt text for the image. */
  imageAlt: string;
  repo?: string;
  demo?: string;
  placeholder?: boolean;
}

const GH = 'https://github.com/thinleynorbu610-coder';

export const projects: Project[] = [
  {
    id: 'robotdesigns',
    title: 'RobotDesigns',
    kind: 'NDesigns · interactive 3D',
    description:
      'A humanoid robot built from about 76 separate 3D meshes that assembles as you scroll down and comes apart as you scroll up — with an exploded anatomy view, a five-stage build and camera moves through its engineering details.',
    tech: ['React', 'TypeScript', 'Three.js', 'GSAP', 'Tailwind'],
    image: '/images/projects/robot.webp',
    imageAlt: 'RobotDesigns home page: silver robot parts floating apart on a dark background next to the headline “Engineered for the future.”',
    repo: `${GH}/RobotDesigns`,
    demo: 'https://robotdesigns.onrender.com',
  },
  {
    id: 'heritage-loom',
    title: 'Heritage Loom',
    kind: 'Full-stack e-commerce',
    description:
      'A marketplace for hand-woven Bhutanese textiles with accounts, cart and wishlist sync, orders, reviews, seller inventory with admin approval, support messages and admin reports — a Next.js frontend on an Express + MongoDB API.',
    tech: ['Next.js', 'TypeScript', 'Express', 'MongoDB', 'JWT'],
    image: '/images/projects/heritage.webp',
    imageAlt: 'Heritage Loom home page: two people in traditional dress beside the headline “Threads spun by hand. Woven with patience.”',
    repo: `${GH}/heritage-loom`,
    demo: 'https://heritage-loom.onrender.com',
  },
  {
    id: 'quickbite',
    title: 'QuickBite',
    kind: 'QR ordering system',
    description:
      'A smart QR-based canteen ordering system for the Dragon Block canteens at GCIT: scan, order from your phone and get your food brought to your table — with order tracking and order management for the canteen.',
    tech: ['React', 'Node.js', 'PostgreSQL', 'QR codes'],
    image: '/images/projects/quickbite.webp',
    imageAlt: 'QuickBite home page: “Skip the queue. Enjoy your bite.” next to a bowl of food and an order status card.',
    repo: '',
    demo: 'https://dragon-block.onrender.com',
  },
  {
    id: 'bhutan-labour',
    title: 'Bhutan Labour Analytics',
    kind: 'Data analytics dashboard',
    description:
      'A six-page interactive dashboard on the Bhutan Labour Force Survey 2025: employment composition, wage gaps and regional disparities, with filters, Plotly charts and CSV exports — built from my own data-analysis notebook.',
    tech: ['Python', 'Flask', 'Pandas', 'Plotly', 'Jinja2'],
    image: '/images/projects/labour.webp',
    imageAlt: 'Bhutan Labour Analytics overview page with summary figures, a donut chart and a bar chart.',
    repo: `${GH}/BhutanLabourDashboard`,
    demo: 'https://bhutanlabourdashboard.onrender.com',
  },
  {
    id: 'buli-trulku',
    title: 'Buli Trulku',
    kind: 'Digital biography',
    description:
      'A cinematic, scroll-led sacred biography of Kyabje Buli Trulku Rinpoche — his lineage, life, teachers, monasteries and legacy — with English and Tibetan typography.',
    tech: ['Next.js', 'TypeScript', 'Tailwind', 'Framer Motion'],
    image: '/images/projects/buli.webp',
    imageAlt: 'Buli Trulku home page: prayer flags behind the title “Kyabje Buli Trulku Rinpoche — The Living Lineage” in English and Tibetan.',
    repo: `${GH}/Buli-Trulku`,
    demo: 'https://buli-trulku.onrender.com',
  },
  {
    id: 'drukhaus',
    title: 'DrukHaus',
    kind: 'Business website',
    description:
      'A website for a Bhutanese architectural house-design business: a catalogue of house and duplex designs, design detail pages, a wishlist and a custom-design request flow, built around a real duplex concept.',
    tech: ['React', 'Vite', 'Tailwind', 'React Router'],
    image: '/images/projects/drukhaus.webp',
    imageAlt: 'DrukHaus home page: a traditional Bhutanese house with mountains behind and the headline “Bhutanese house design, thoughtfully designed for your site.”',
    repo: `${GH}/Drukhaus`,
    demo: 'https://drukhaus.onrender.com',
  },
  {
    id: 'nexora',
    title: 'Nexora',
    kind: 'Team platform',
    description:
      'A premium dark-themed website for Nexora, a technology team: home, about, team profiles, projects, services and contact pages, with animated transitions.',
    tech: ['React', 'Vite', 'React Router', 'Framer Motion'],
    image: '/images/projects/nexora.webp',
    imageAlt: 'Nexora home page: purple glow on a dark background with the headline “Building digital solutions for what comes next.”',
    repo: `${GH}/Nexero`,
    demo: 'https://nexero-p6zr.onrender.com',
  },
  {
    id: 'bhutancare',
    title: 'BhutanCare',
    kind: 'Healthcare platform · in progress',
    description:
      'A digital healthcare platform that improves hospital appointment booking and patient access to health services — a Go API on PostgreSQL, containerised with Docker, with the booking flow designed and tested in Figma first.',
    tech: ['Go', 'PostgreSQL', 'Docker', 'JavaScript', 'Figma'],
    image: '',
    imageAlt: '',
    repo: '',
    demo: '',
  },
  {
    id: 'yghss',
    title: 'YGHSS Website',
    kind: 'School website',
    description:
      'A frontend for Yangchen Gatshel Higher Secondary School: notices, events, gallery, school life and principal pages, driven by simple data files so staff can update content without touching code.',
    tech: ['React', 'Vite', 'JavaScript'],
    image: '',
    imageAlt: '',
    repo: `${GH}/YGHSS`,
    demo: '',
  },
];
