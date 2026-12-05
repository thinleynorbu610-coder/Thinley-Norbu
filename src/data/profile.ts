/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  EDIT ME — personal information
 * ─────────────────────────────────────────────────────────────────────────────
 *  Everything personal on the site comes from this file (plus skills.ts, projects.ts,
 *  journey.ts and github.ts). Values that still contain "your-", "your." or "example.com"
 *  are treated as "not set yet": the UI shows them as inactive instead of linking nowhere.
 */
export const profile = {
  name: 'Thinley Norbu',
  firstName: 'Thinley',
  lastName: 'Norbu',
  role: 'Full-Stack Developer · CS Student',
  headline: 'I turn curious ideas into useful digital experiences — from thoughtful interfaces to dependable backends.',

  college: {
    name: 'Gyalpozhing College of Information Technology',
    short: 'GCIT',
    country: 'Bhutan',
  },

  about: {
    lead: 'I learn by building real things — and the journey of learning never ends.',
    paragraphs: [
      "I'm a Computer Science student at Gyalpozhing College of Information Technology (GCIT) in Bhutan, specialising in AI and Full-Stack Development. I learn best by building real projects and solving problems rather than just following tutorials.",
      "Through my projects I've gained experience in frontend and backend development, database design and UI/UX — from a full e-commerce platform for Bhutanese textiles and a QR ordering system for our campus canteens to a data dashboard on Bhutan's labour survey and a 3D robot that assembles itself as you scroll.",
      "I'm exploring AI-assisted coding while also learning to write code by hand and understand how it works, and I keep sharpening my skills through Udemy courses and hands-on practice. I enjoy turning ideas into working applications and exploring how technology can solve real problems in Bhutan — my goal is to keep learning, become a better developer, and build useful products of my own.",
    ],
    facts: [
      { label: 'Studying', value: 'Computer Science · GCIT' },
      { label: 'Based in', value: 'Bhutan' },
      { label: 'Projects', value: '9 built · 7 live online' },
      { label: 'Focus', value: 'Full stack · AI · UI/UX' },
    ],
    interests: [
      'Artificial intelligence',
      'Full-stack applications',
      'Frontend engineering',
      'Backend systems',
      'Database design',
      'UI/UX design',
      'Data structures & algorithms',
      'Interactive web experiences',
      'Problem solving',
      'Entrepreneurship',
    ],
  },

  contact: {
    email: 'nthinley817@gmail.com',
    linkedin: 'https://www.linkedin.com/in/thinley-norbu-610372431',
    facebook: 'https://www.facebook.com/driming.norbu',
    /** WhatsApp number in international format, digits only (+975 = Bhutan). */
    whatsapp: '97517979616',
  },

  /** Studio I founded and teams I build with (About section + hero). Leave `url` empty when there is no link. */
  ventures: [
    {
      name: 'NDesigns',
      role: 'Founder',
      logo: '/images/logo.png',
      url: 'https://robotdesigns.onrender.com',
      blurb: 'My own design and development studio — its showcase is RobotDesigns, a scroll-driven interactive 3D experience.',
    },
    {
      name: 'Nexora',
      role: 'Co-member',
      logo: '/images/logo-nexora.png',
      url: 'https://nexero-p6zr.onrender.com',
      blurb: 'A technology team where we design and build secure, scalable and intelligent digital solutions for real-world problems.',
    },
    {
      name: 'Lop-Rig',
      role: 'Co-member',
      logo: '/images/logo-loprig.png',
      url: '',
      blurb: 'A team I build and learn with as a co-member.',
    },
  ],

  /** Portrait with a transparent background (WebP/PNG), used in the hero and the About section. */
  photo: '/images/thinley.webp',
};

export type Profile = typeof profile;
