import { useState, type CSSProperties, type PointerEvent, type ImgHTMLAttributes } from 'react';
import { MousePointer2 } from 'lucide-react';

type PointerPosition = { x: number; y: number };

/** Where the lens is (percent of the portrait) and the portrait's layout box inside its parent (px). */
type Lens = { x: number; y: number; box: { left: number; top: number; width: number; height: number } };

/**
 * Portrait with two hover effects:
 *  - a custom arrow cursor that follows the pointer;
 *  - a round "lens" around the pointer that reveals the paper-cut artwork (/images/reveal-art.webp)
 *    inside the portrait's silhouette. The lens grows in on enter and shrinks away on leave, so the
 *    photo is back to normal as soon as the pointer leaves. Works with touch (drag across the photo).
 */
export default function PortraitImage(props: ImgHTMLAttributes<HTMLImageElement>) {
  const [pointer, setPointer] = useState<PointerPosition | null>(null);
  const [lens, setLens] = useState<Lens | null>(null);
  const [active, setActive] = useState(false);

  const followPointer = (event: PointerEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    const rect = img.getBoundingClientRect();
    // percentages of the on-screen box stay correct while the hero scales / moves the portrait
    setLens({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
      box: { left: img.offsetLeft, top: img.offsetTop, width: img.offsetWidth, height: img.offsetHeight },
    });
    setActive(true);

    if (event.pointerType === 'touch') return;
    const bounds = img.parentElement?.getBoundingClientRect();
    if (!bounds) return;
    setPointer({ x: event.clientX - bounds.left, y: event.clientY - bounds.top });
  };

  const leave = () => {
    setActive(false); // the lens shrinks in place (CSS transition), the photo returns to normal
    setPointer(null);
  };

  return (
    <>
      <img
        {...props}
        onPointerEnter={followPointer}
        onPointerMove={followPointer}
        onPointerDown={followPointer}
        onPointerLeave={leave}
        onPointerUp={(e) => e.pointerType === 'touch' && leave()}
        onPointerCancel={leave}
      />
      {lens && (
        <div
          aria-hidden="true"
          className="portrait-reveal pointer-events-none absolute"
          style={
            {
              left: lens.box.left,
              top: lens.box.top,
              width: lens.box.width,
              height: lens.box.height,
              '--lx': `${lens.x}%`,
              '--ly': `${lens.y}%`,
              '--lens-r': active ? `${Math.round(lens.box.width * 0.24)}px` : '0px',
              '--portrait': `url("${props.src}")`,
            } as CSSProperties
          }
        />
      )}
      {pointer && (
        <MousePointer2
          aria-hidden="true"
          size={36}
          strokeWidth={2}
          className="pointer-events-none absolute z-30 fill-white text-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
          style={{ left: pointer.x, top: pointer.y }}
        />
      )}
    </>
  );
}
