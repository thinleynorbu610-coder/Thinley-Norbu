import { useEffect, useRef } from 'react';

const W = 652;
const H = 833;
const SRC = ['/images/eye/base.jpg', '/images/eye/mask.png', '/images/eye/sclera.jpg', '/images/eye/iris.png'];

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
const clamp = (v: number) => Math.max(-1, Math.min(1, v));
const pct = (v: number, total: number) => `${(v / total) * 100}%`;

/**
 * Layered grid artwork with a photographic eye that follows the cursor, a finger or the arrow keys.
 * The card is cut into canvas slabs at different depths and tilts toward where the eye is looking;
 * left alone for a few seconds, the eye glances around by itself.
 */
export default function EyeArtwork({ className }: { className?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const card = cardRef.current;
    if (!stage || !card) return;

    let raf = 0;
    let alive = true;
    let visible = false;
    let cleanupInput = () => {};

    Promise.all(SRC.map(load))
      .then(([base, mask, sclera, iris]) => {
        if (!alive) return;
        const mk = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h });

        // The slate backdrop is dropped: brightness becomes opacity, so the grid lines, skyline and white block
        // can be repainted in the page's ink colour (dark on white, light on black) over a transparent card.
        const lines = mk(W, H);
        const lg = lines.getContext('2d', { willReadFrequently: true })!;
        lg.drawImage(base, 0, 0);
        const px = lg.getImageData(0, 0, W, H);
        const d = px.data;
        for (let i = 0; i < d.length; i += 4) {
          const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
          const t = Math.max(0, Math.min(1, (l - 0.28) / 0.47));
          d[i] = d[i + 1] = d[i + 2] = 255;
          d[i + 3] = t * t * (3 - 2 * t) * 255;
        }
        lg.putImageData(px, 0, 0);
        const tinted = mk(W, H);
        const tg = tinted.getContext('2d')!;
        const tint = () => {
          tg.globalCompositeOperation = 'copy';
          tg.drawImage(lines, 0, 0);
          tg.globalCompositeOperation = 'source-in';
          tg.fillStyle = getComputedStyle(card).getPropertyValue('--color-ink').trim() || '#0e0e10';
          tg.fillRect(0, 0, W, H);
        };

        // a slab of the artwork lifted off the card at depth z
        const layer = (x: number, y: number, w: number, h: number, z: number, shadow = '') => {
          const c = mk(w * 2, h * 2);
          const g = c.getContext('2d')!;
          g.scale(2, 2);
          g.translate(-x, -y);
          c.className = 'eye-layer';
          Object.assign(c.style, {
            left: pct(x, W),
            top: pct(y, H),
            width: pct(w, W),
            height: pct(h, H),
            transform: `translateZ(${z}px)`,
            filter: shadow,
          });
          card.append(c);
          return g;
        };
        const PHOTO = [78, 254, 465, 358] as const;
        const CITY = [148, 108, 381, 146] as const;
        const back = layer(0, 0, W, H, 0);
        const city = layer(...CITY, 45, 'drop-shadow(0 14px 18px rgb(0 0 0 / 0.28))');
        const eye = layer(...PHOTO, 80, 'drop-shadow(0 30px 40px rgb(0 0 0 / 0.42))');

        // the line work behind the slabs, with the slabs' own footprint left empty so tilting never shows a copy
        const paintStatic = () => {
          tint();
          back.clearRect(0, 0, W, H);
          back.drawImage(tinted, 0, 0);
          back.clearRect(...PHOTO);
          back.clearRect(...CITY);
          city.clearRect(0, 0, W, H);
          city.drawImage(tinted, 0, 0);
        };
        paintStatic();
        const themeWatch = new MutationObserver(() => {
          paintStatic();
          drawn = false;
          if (visible && !raf) raf = requestAnimationFrame(draw);
        });
        themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

        for (const [x, y, w, h, z] of [
          [30, 70, 110, 110, 120],
          [520, 600, 100, 100, 140],
          [470, 90, 60, 60, 100],
        ]) {
          const f = document.createElement('div');
          f.className = 'eye-frame';
          Object.assign(f.style, { left: pct(x, W), top: pct(y, H), width: pct(w, W), height: pct(h, H), transform: `translateZ(${z}px)` });
          card.append(f);
        }

        const off = mk(W * 2, H * 2);
        const o = off.getContext('2d')!;
        o.scale(2, 2);
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let tx = 0;
        let ty = 0;
        let x = 0;
        let y = 0;
        let last = -9e9;
        let drawn = false;

        const aim = (e: PointerEvent) => {
          const b = stage.getBoundingClientRect();
          tx = clamp((e.clientX - b.left - b.width * 0.495) / (b.width * 0.6));
          ty = clamp((e.clientY - b.top - b.height * 0.49) / (b.height * 0.45));
          last = performance.now();
        };
        const keys = (e: KeyboardEvent) => {
          const k = ({ ArrowLeft: [-0.4, 0], ArrowRight: [0.4, 0], ArrowUp: [0, -0.4], ArrowDown: [0, 0.4] } as Record<string, number[]>)[e.key];
          if (!k) return;
          e.preventDefault();
          tx = clamp(tx + k[0]);
          ty = clamp(ty + k[1]);
          last = performance.now();
        };
        window.addEventListener('pointermove', aim, { passive: true });
        window.addEventListener('pointerdown', aim, { passive: true });
        stage.addEventListener('keydown', keys);

        const draw = (t: number) => {
          raf = 0;
          if (!visible) return;
          if (!still && t - last > 3500) {
            const n = Math.floor(t / 1800);
            tx = Math.sin(n * 12.9) * 0.8;
            ty = Math.sin(n * 4.1) * 0.5;
          }
          const settled = Math.abs(tx - x) < 0.001 && Math.abs(ty - y) < 0.001;
          x += (tx - x) * 0.12;
          y += (ty - y) * 0.12;

          // nothing moved since the last paint: skip the canvas work, keep listening
          if (!(settled && drawn)) {
            drawn = true;
            const dx = x * 34;
            const dy = y * (y < 0 ? 15 : 17);
            o.globalCompositeOperation = 'source-over';
            o.clearRect(0, 0, W, H);
            o.drawImage(base, 0, 0);
            o.drawImage(sclera, 180, 300);

            // the iris slides and foreshortens as it turns away from the viewer
            o.save();
            o.translate(322 + dx, 408 + dy);
            const a = Math.atan2(dy, dx);
            const f = 1 - Math.hypot(dx, dy) / 260;
            o.rotate(a);
            o.scale(f, 1);
            o.rotate(-a);
            o.drawImage(iris, -81, -81);
            o.restore();

            // eyelid shadow and eyeball shading
            let g = o.createLinearGradient(0, 355, 0, 420);
            g.addColorStop(0, 'rgba(25,10,6,.8)');
            g.addColorStop(1, 'rgba(25,10,6,0)');
            o.fillStyle = g;
            o.fillRect(170, 340, 320, 90);
            g = o.createRadialGradient(322, 420, 60, 322, 420, 160);
            g.addColorStop(0, 'rgba(40,15,10,0)');
            g.addColorStop(1, 'rgba(40,15,10,.4)');
            o.fillStyle = g;
            o.fillRect(170, 340, 320, 160);

            // corneal reflection
            const hx = 291 + dx * 0.35;
            const hy = 384 + dy * 0.35;
            g = o.createRadialGradient(hx, hy, 0, hx, hy, 13);
            g.addColorStop(0, '#fff');
            g.addColorStop(0.45, 'rgba(255,255,255,.75)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            o.fillStyle = g;
            o.fillRect(hx - 21, hy - 20, 44, 44);

            o.globalCompositeOperation = 'destination-in';
            o.drawImage(mask, 0, 0);
            eye.drawImage(base, 0, 0);
            eye.drawImage(off, 0, 0, W, H);
            if (!still) card.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 9}deg)`;
          }
          raf = requestAnimationFrame(draw);
        };

        // only animate while the artwork is on screen
        const io = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible && !raf) raf = requestAnimationFrame(draw);
        });
        io.observe(stage);

        cleanupInput = () => {
          io.disconnect();
          themeWatch.disconnect();
          window.removeEventListener('pointermove', aim);
          window.removeEventListener('pointerdown', aim);
          stage.removeEventListener('keydown', keys);
        };
      })
      .catch(() => undefined);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      cleanupInput();
      card.replaceChildren();
      card.style.transform = '';
    };
  }, []);

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      role="img"
      aria-label="A grid-collage artwork of a human eye. Move the pointer or use the arrow keys to direct its gaze."
      className={['eye-stage', className].filter(Boolean).join(' ')}
    >
      <div ref={cardRef} className="eye-card" />
    </div>
  );
}
