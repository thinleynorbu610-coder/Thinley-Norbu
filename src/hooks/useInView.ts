import { useEffect, useRef, useState, type RefObject } from 'react';

/** Tracks whether an element is (nearly) in the viewport. `once` latches to true after the first hit. */
export function useInView<T extends Element>(
  options: { rootMargin?: string; once?: boolean; threshold?: number } = {},
): [RefObject<T | null>, boolean] {
  const { rootMargin = '0px', once = false, threshold = 0 } = options;
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) io.disconnect();
      },
      { rootMargin, threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, once, threshold]);

  return [ref, inView];
}
