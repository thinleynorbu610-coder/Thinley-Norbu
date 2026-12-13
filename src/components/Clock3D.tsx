import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const TAU = Math.PI * 2;
const FRONT_GAP = 0.16;
const P = (r: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [r * Math.sin(a), r * Math.cos(a)];
};

const THEMES = {
  light: { plate: 0xf6f5f1, dial: 0xfcfbf8, ink: 0x0c0c0f, hand: 0x111115, handMetal: 0.85, steel: 0xcfd2d8, shadow: 0.4 },
  dark: { plate: 0x1b1b1f, dial: 0x232328, ink: 0xecebe6, hand: 0xe9e8e3, handMetal: 0.35, steel: 0x8d9097, shadow: 0.9 },
};

/** Twelve-hour clock time in ms, from the visitor's own clock. */
function realTime() {
  const d = new Date();
  return ((d.getHours() % 12) * 3600 + d.getMinutes() * 60 + d.getSeconds()) * 1000 + d.getMilliseconds();
}

/**
 * A three-tier 3D wall clock: a back plate with dotted rings and rays, a raised Roman-numeral dial, and the hands
 * under a glass dome. It keeps the visitor's live time; the dial rises off the plate the first time it is seen.
 * Drag to turn it — it drifts back to its resting angle afterwards.
 */
export default function Clock3D({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // no WebGL: the section keeps its text
    }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = matchMedia('(pointer: coarse)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.className = 'block h-full w-full';
    host.append(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
    const disposables: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(x: T) => {
      disposables.push(x);
      return x;
    };

    // ---- studio environment for the steel and glass reflections
    {
      const pm = new THREE.PMREMGenerator(renderer);
      const es = new THREE.Scene();
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 256;
      const g = c.getContext('2d')!;
      const gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, '#ffffff');
      gr.addColorStop(0.5, '#c9cad1');
      gr.addColorStop(1, '#5d5e66');
      g.fillStyle = gr;
      g.fillRect(0, 0, 512, 256);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      es.add(new THREE.Mesh(new THREE.SphereGeometry(12, 32, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide })));
      const panel = (w: number, h: number, x: number, y: number, z: number, lum: number) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
        m.material.color.setRGB(lum, lum, lum);
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        es.add(m);
      };
      panel(8, 3.5, 0, 7, 6, 7);
      panel(3, 8, -8, 1, 4, 4);
      panel(3, 7, 8, -1, 5, 2.2);
      scene.environment = keep(pm.fromScene(es, 0.04).texture);
      pm.dispose();
      tex.dispose();
    }

    // ---- lights
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9bac2, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(-3, 4, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
    Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 1, far: 20 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    // soft wall shadow behind the clock (fades to nothing, so no edge ever shows)
    const shadowMat = keep(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }));
    {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const g = c.getContext('2d')!;
      const rg = g.createRadialGradient(128, 128, 20, 128, 128, 126);
      rg.addColorStop(0, 'rgba(10,10,20,.4)');
      rg.addColorStop(0.55, 'rgba(10,10,20,.15)');
      rg.addColorStop(1, 'rgba(10,10,20,0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, 256, 256);
      shadowMat.map = keep(new THREE.CanvasTexture(c));
      const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(3.6, 3.6)), shadowMat);
      m.position.set(0.16, -0.2, -0.9);
      scene.add(m);
    }

    // ---- materials
    const mPlate = keep(new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0 }));
    const mDial = keep(new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0 }));
    const mInk = keep(new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.4 }));
    const mSteel = keep(new THREE.MeshStandardMaterial({ roughness: 0.16, metalness: 1 }));
    const mHand = keep(new THREE.MeshStandardMaterial({ roughness: 0.22 }));
    const mSecond = keep(new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.2 }));
    mSecond.color.setHex(0xe8641e).convertSRGBToLinear();
    mSecond.emissive.copy(mSecond.color);
    mSecond.emissiveIntensity = 0.45;
    const mGlass = keep(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.02,
        metalness: 0,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
        envMapIntensity: 1.1,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
      }),
    );
    const applyTheme = () => {
      const t = document.documentElement.dataset.theme === 'dark' ? THEMES.dark : THEMES.light;
      // palette values are sRGB; stored linear so the inks stay truly black (or white) after tone mapping
      mPlate.color.setHex(t.plate).convertSRGBToLinear();
      mDial.color.setHex(t.dial).convertSRGBToLinear();
      mInk.color.setHex(t.ink).convertSRGBToLinear();
      mHand.color.setHex(t.hand).convertSRGBToLinear();
      mHand.metalness = t.handMetal;
      mSteel.color.setHex(t.steel).convertSRGBToLinear();
      shadowMat.opacity = t.shadow;
    };
    applyTheme();

    // tier 1: back plate · tier 2: raised dial · tier 3: hands and glass on the dial
    const clock = new THREE.Group();
    scene.add(clock);
    const back = new THREE.Group();
    const front = new THREE.Group();
    clock.add(back, front);

    const put = (mesh: THREE.Mesh, x: number, y: number, z: number, parent: THREE.Object3D, cast = false, recv = false) => {
      keep(mesh.geometry);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast;
      mesh.receiveShadow = recv;
      parent.add(mesh);
      return mesh;
    };
    const dots = (list: number[][], mat: THREE.Material, seg: number, parent: THREE.Object3D) => {
      const geo = keep(new THREE.SphereGeometry(1, seg, Math.ceil(seg * 0.7)));
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      const m = new THREE.Matrix4();
      list.forEach((d, i) => {
        m.makeScale(d[3], d[3], d[3] * 0.8);
        m.setPosition(d[0], d[1], d[2]);
        im.setMatrixAt(i, m);
      });
      im.castShadow = true;
      im.receiveShadow = true;
      parent.add(im);
    };

    /* ---- tier 1: back plate, dotted rings, rosettes and rays */
    const plateGeo = new THREE.CylinderGeometry(1.08, 1.08, 0.08, 160);
    plateGeo.rotateX(Math.PI / 2);
    put(new THREE.Mesh(plateGeo, mPlate), 0, 0, -0.04, back, false, true);
    put(new THREE.Mesh(new THREE.TorusGeometry(1.075, 0.012, 16, 200), mSteel), 0, 0, -0.01, back);

    const plateDots: number[][] = [];
    const big: number[][] = [];
    const ringDots: number[][] = [];
    for (let i = 0; i < 144; i++) {
      if (i % 12 === 0) continue;
      const p = P(1.0, i * 2.5);
      plateDots.push([p[0], p[1], 0.002, 0.0108]);
    }
    for (let i = 0; i < 12; i++) {
      const ang = i * 30;
      for (let k = 0; k < 6; k++) {
        const p = P(0.955 - k * 0.032, ang);
        plateDots.push([p[0], p[1], 0.002, 0.0072]);
      }
      for (let k = 0; k < 2; k++) {
        const p = P(0.745 - k * 0.016, ang);
        plateDots.push([p[0], p[1], 0.002, 0.0058]);
      }
      const p = P(0.775, ang);
      big.push([p[0], p[1], 0.004, 0.028]);
    }
    dots(plateDots, mInk, 8, back);
    dots(big, mInk, 14, back);

    for (let i = 0; i < 12; i++) {
      const a = i * 30;
      const pr = P(1.0, a);
      for (let k = 0; k < 12; k++) {
        const q = P(0.04, k * 30);
        ringDots.push([pr[0] + q[0], pr[1] + q[1], 0.004, 0.0055]);
      }
      put(new THREE.Mesh(new THREE.SphereGeometry(0.021, 20, 14), mInk), pr[0], pr[1], 0.006, back, true, true);
      put(new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.0035, 10, 40), mSteel), pr[0], pr[1], 0.008, back);
      const rp = P(1.145, a);
      const ray = new THREE.Mesh(new THREE.ConeGeometry(0.0075, 0.25, 8), mInk);
      ray.rotation.z = (-a * Math.PI) / 180;
      put(ray, rp[0], rp[1], 0.004, back, true);
    }
    dots(ringDots, mInk, 8, back);

    /* ---- tier 2: raised dial */
    const dialGeo = new THREE.CylinderGeometry(0.69, 0.69, 0.03, 160);
    dialGeo.rotateX(Math.PI / 2);
    put(new THREE.Mesh(dialGeo, mDial), 0, 0, 0.005, front, true, true);
    put(new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.014, 20, 200), mSteel), 0, 0, 0.02, front, true, true);
    put(new THREE.Mesh(new THREE.TorusGeometry(0.694, 0.006, 16, 200), mInk), 0, 0, 0.022, front);

    const dialDots: number[][] = [];
    for (let i = 0; i < 72; i++) {
      const p = P(0.44, i * 5);
      dialDots.push([p[0], p[1], 0.021, 0.0062]);
    }
    for (let k = 0; k < 15; k++) {
      const yy = 0.085 + k * 0.0245;
      if (yy > 0.43) break;
      dialDots.push([0, yy, 0.021, 0.0052], [0, -yy, 0.021, 0.0052]);
    }
    dots(dialDots, mInk, 8, front);

    // extruded Roman numerals
    const XS = 0.42;
    const GAP = 0.07;
    const rect = (a: number, b: number, c: number, d: number) => [
      [a, b],
      [c, b],
      [c, d],
      [a, d],
    ];
    const GL: Record<string, { w: number; p: number[][][] }> = {
      I: { w: 0.36, p: [rect(-0.06, 0.05, 0.06, 0.95), rect(-0.17, 0.94, 0.17, 1), rect(-0.17, 0, 0.17, 0.06)] },
      V: {
        w: 1.12,
        p: [
          [
            [-0.5, 1],
            [-0.26, 1],
            [0.07, 0],
            [-0.1, 0],
          ],
          [
            [0.42, 1],
            [0.5, 1],
            [0.09, 0],
            [0, 0],
          ],
          rect(-0.6, 0.94, -0.2, 1),
          rect(0.3, 0.94, 0.6, 1),
        ],
      },
      X: {
        w: 1.24,
        p: [
          [
            [-0.5, 1],
            [-0.27, 1],
            [0.5, 0],
            [0.27, 0],
          ],
          [
            [0.5, 1],
            [0.43, 1],
            [-0.5, 0],
            [-0.43, 0],
          ],
          rect(-0.6, 0.94, -0.2, 1),
          rect(0.25, 0.94, 0.6, 1),
          rect(-0.6, 0, -0.25, 0.06),
          rect(0.2, 0, 0.6, 0.06),
        ],
      },
    };
    const numeralGeo = (str: string) => {
      let total = GAP * (str.length - 1);
      for (const ch of str) total += GL[ch].w;
      let x = -total / 2;
      const shapes: THREE.Shape[] = [];
      for (const ch of str) {
        const g = GL[ch];
        const cx = x + g.w / 2;
        g.p.forEach((poly) => shapes.push(new THREE.Shape(poly.map((pt) => new THREE.Vector2((cx + pt[0]) * XS, pt[1] - 0.5)))));
        x += g.w + GAP;
      }
      return new THREE.ExtrudeGeometry(shapes, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.006, bevelSegments: 2, curveSegments: 1 });
    };
    const ROM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    ROM.forEach((r, i) => {
      const nm = new THREE.Mesh(numeralGeo(r), mInk);
      nm.scale.setScalar(0.17);
      const np = P(0.585, i * 30);
      nm.rotation.z = (-i * 30 * Math.PI) / 180;
      put(nm, np[0], np[1], 0.022, front, true, true);
    });

    /* ---- tier 3: hands, hub and glass */
    const handGeo = (L: number, w: number) => {
      const R = [
        [0, L],
        [0.01 * w, L * 0.8],
        [0.016 * w, L * 0.5],
        [0.021 * w, 0.12],
        [0.012, 0.03],
        [0.03, -0.07],
        [0, -0.17],
      ];
      const pts = R.concat(
        R.slice(1, -1)
          .reverse()
          .map((q) => [-q[0], q[1]]),
      );
      return new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((q) => new THREE.Vector2(q[0], q[1]))), {
        depth: 0.008,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.003,
        bevelSegments: 2,
      });
    };
    const makeHand = (L: number, w: number, z: number) => {
      const piv = new THREE.Group();
      piv.position.z = z;
      front.add(piv);
      put(new THREE.Mesh(handGeo(L, w), mHand), 0, 0, 0, piv, true, true);
      for (const [y, r] of [
        [0.1, 0.027],
        [L * 0.38, 0.02],
      ]) {
        const s = put(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mHand), 0, y, 0.004, piv, true);
        s.scale.z = 0.7;
      }
      return piv;
    };
    const hourHand = makeHand(0.4, 1.3, 0.05);
    const minHand = makeHand(0.6, 1.0, 0.078);

    const secHand = new THREE.Group();
    secHand.position.z = 0.106;
    front.add(secHand);
    put(new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.78, 0.005), mSecond), 0, 0.27, 0, secHand, true);
    put(new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 10, 36), mSecond), 0, -0.14, 0, secHand, true);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), mSecond), 0, 0.5, 0, secHand, true);

    const hubGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.02, 40);
    hubGeo.rotateX(Math.PI / 2);
    put(new THREE.Mesh(hubGeo, mSteel), 0, 0, 0.115, front, true);
    put(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 14, 48), mSteel), 0, 0, 0.125, front, true);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.02, 20, 14), mSecond), 0, 0, 0.128, front, true);

    const cap = (0.7 * 0.7 + 0.05 * 0.05) / (2 * 0.05);
    const theta = Math.asin(0.7 / cap);
    const glass = put(new THREE.Mesh(new THREE.SphereGeometry(cap, 96, 12, 0, TAU, 0, theta), mGlass), 0, 0, 0.135 - cap * Math.cos(theta), front);
    glass.rotation.x = Math.PI / 2;

    // ---- view: resting angle, drag to turn, drift back after a pause
    const REST = { yaw: -0.38, pitch: 0.15 };
    let yaw = REST.yaw;
    let pitch = REST.pitch;
    let tYaw = REST.yaw;
    let tPitch = REST.pitch;
    let baseDist = 6;
    const fit = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // half-height to frame: the rays reach r ≈ 1.27, plus room for the tilt and sway
      const need = camera.aspect >= 1 ? 1.45 : 1.45 / camera.aspect;
      baseDist = need / Math.tan((camera.fov * Math.PI) / 360);
    };
    fit();

    let drag: { x: number; y: number } | null = null;
    let lastInteract = 0;
    const onDown = (e: PointerEvent) => {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        /* pointer already gone */
      }
      drag = { x: e.clientX, y: e.clientY };
      canvas.classList.add('grabbing');
      lastInteract = performance.now();
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      tYaw = Math.max(-1.6, Math.min(1.6, tYaw + (e.clientX - drag.x) * 0.006));
      tPitch = Math.max(-1.15, Math.min(1.15, tPitch + (e.clientY - drag.y) * 0.006));
      drag = { x: e.clientX, y: e.clientY };
      lastInteract = performance.now();
    };
    const onUp = () => {
      drag = null;
      canvas.classList.remove('grabbing');
      lastInteract = performance.now();
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    // ---- loop (only while on screen); the dial rises off the plate the first time it is seen
    let rise = reduce ? 1 : 0;
    let risen = reduce;
    front.position.z = FRONT_GAP * rise;
    let raf = 0;
    let visible = false;
    let last = performance.now();
    const frame = (now: number) => {
      raf = visible ? requestAnimationFrame(frame) : 0;
      const dt = Math.min(100, now - last);
      last = now;

      const t = realTime();
      hourHand.rotation.z = (-((t / 3600000) % 12) / 12) * TAU;
      minHand.rotation.z = (-((t / 60000) % 60) / 60) * TAU;
      secHand.rotation.z = (-((t / 1000) % 60) / 60) * TAU;

      if (!drag && now - lastInteract > 2500) {
        const rel = 1 - Math.exp(-dt / 900);
        tYaw += (REST.yaw - tYaw) * rel;
        tPitch += (REST.pitch - tPitch) * rel;
      }
      const sm = 1 - Math.exp(-dt / 90);
      yaw += (tYaw - yaw) * sm;
      pitch += (tPitch - pitch) * sm;
      if (risen && rise < 0.9995) {
        rise += (1 - rise) * (1 - Math.exp(-dt / 320));
        front.position.z = FRONT_GAP * rise;
      }
      const sway = reduce ? 0 : 1;
      clock.rotation.y = yaw + Math.sin(now * 0.00042) * 0.06 * sway;
      clock.rotation.x = pitch + Math.cos(now * 0.00031) * 0.04 * sway;
      camera.position.set(0, 0, baseDist);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };

    const ro = new ResizeObserver(fit);
    ro.observe(host);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) return;
        // the dial waits until the clock is properly on screen before lifting off
        if (entry.intersectionRatio > 0.35) risen = true;
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      },
      { threshold: [0, 0.35, 0.7] },
    );
    io.observe(host);
    const themeWatch = new MutationObserver(applyTheme);
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeWatch.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  return <div ref={hostRef} className={className} role="img" aria-label="A 3D Roman-numeral wall clock showing your current time." />;
}
