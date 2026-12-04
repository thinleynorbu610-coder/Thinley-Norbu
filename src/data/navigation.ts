export interface NavItem {
  id: string;
  label: string;
}

/** Order here = order in the navbar. `id` must match the section element id. */
export const navItems: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
];

/** Sections that are not in the navbar but belong to one of its items (for the active highlight). */
export const sectionAliases: Record<string, string> = {
  github: 'projects',
};
