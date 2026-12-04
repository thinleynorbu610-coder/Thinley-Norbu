import { createStore } from './store';

/** Page-level intro state shared by the loader, the hero and the navbar. */
export const introStore = createStore({
  /** The loader has started to leave: the hero intro (photo, name, captions) and the navbar animate in. */
  introStarted: false,
});

/** Images the hero needs before the loader may leave (also preloaded by the loader). */
export const HERO_IMAGES = ['/images/thinley.webp', '/images/logo.png'];
