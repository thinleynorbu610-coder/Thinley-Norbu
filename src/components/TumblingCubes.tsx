import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const V3 = THREE.Vector3;
const FOV = 28;
const TARGET = new V3(0.1, 0.1, 0);

/** Studio reflections: a dim room with feathered soft boxes, baked into an environment map. */
function makeEnvironment(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene();
  const ROOM = 0.1;
  env.add(new THREE.Mesh(new THREE.BoxGeometry(40, 28, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(ROOM, ROOM, ROOM * 1.02), side: THREE.BackSide })));
  const smooth = (v: number) => {
    v = Math.max(0, Math.min(1, v));
    return v * v * (3 - 2 * v);
  };
  const softbox = (w: number, h: number, x: number, y: number, z: number, power: number) => {
    const n = 64;
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(n, n);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        const v = j / (n - 1);
        const a = smooth(Math.min(u, 1 - u) / 0.28) * smooth(Math.min(v, 1 - v) / 0.28);
        const g = Math.round((255 * (ROOM + (power - ROOM) * a)) / power);
        const o = (j * n + i) * 4;
        img.data[o] = img.data[o + 1] = img.data[o + 2] = g;
        img.data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: new THREE.Color(power, power, power), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  softbox(17, 12, -9, 10, 9, 7); // key light, upper left
  softbox(3.6, 20, 13, 3, 7, 3.2); // tall strip, right
  softbox(5, 18, -15, 0, 1, 1.6); // side strip, left
  softbox(22, 7, 0, -10, 8, 0.8); // floor bounce
  softbox(14, 8, 3, 12, -6, 2.4); // back top kicker
  softbox(8, 14, 10, 1, -12, 1.4); // back strip
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(env, 0.02);
  pmrem.dispose();
  return rt.texture;
}

/** Weighted, creased normals: flat faces stay flat and bevels shade smoothly. */
function creaseNormals(g: THREE.BufferGeometry) {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const n = pos.count;
  const map: Record<string, number[]> = {};
  const faces: THREE.Vector3[] = [];
  const units: THREE.Vector3[] = [];
  const a = new V3();
  const b = new V3();
  const c = new V3();
  const id = (i: number) => `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`;
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1);
    c.fromBufferAttribute(pos, i + 2);
    const f = new V3().subVectors(c, b).cross(a.clone().sub(b));
    faces.push(f);
    units.push(f.clone().normalize());
    for (let k = 0; k < 3; k++) (map[id(i + k)] ||= []).push(i / 3);
  }
  const out = new Float32Array(n * 3);
  const sum = new V3();
  const limit = Math.cos(THREE.MathUtils.degToRad(42));
  for (let i = 0; i < n; i++) {
    const own = units[(i / 3) | 0];
    sum.set(0, 0, 0);
    for (const f of map[id(i)]) if (units[f].dot(own) > limit) sum.add(faces[f]);
    sum.normalize().toArray(out, i * 3);
  }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3));
  return g;
}

function outline<T extends THREE.Path>(path: T, w: number, h: number, r: number) {
  const x = w / 2;
  const y = h / 2;
  path.moveTo(-x + r, -y);
  path.lineTo(x - r, -y);
  path.quadraticCurveTo(x, -y, x, -y + r);
  path.lineTo(x, y - r);
  path.quadraticCurveTo(x, y, x - r, y);
  path.lineTo(-x + r, y);
  path.quadraticCurveTo(-x, y, -x, y - r);
  path.lineTo(-x, -y + r);
  path.quadraticCurveTo(-x, -y, -x + r, -y);
  return path;
}

/** A rectangular tube: four solid sides, open at the front and at the back. */
function tube(ow: number, oh: number, iw: number, ih: number, depth: number, bevel: number, mat: THREE.Material) {
  const shape = outline(new THREE.Shape(), ow, oh, 0.035);
  shape.holes.push(outline(new THREE.Path(), iw, ih, 0.02));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 5,
    curveSegments: 6,
  });
  g.translate(0, 0, -(depth / 2 - bevel));
  const m = new THREE.Mesh(creaseNormals(g), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function roundedCube(size: number, radius: number) {
  const k = 5;
  const half = size / 2;
  const core = half - radius;
  const ticks: number[] = [];
  for (let i = 0; i <= k; i++) ticks.push(-core - radius * Math.tan(((1 - i / k) * Math.PI) / 4));
  for (let i = 0; i <= k; i++) ticks.push(core + radius * Math.tan(((i / k) * Math.PI) / 4));
  const seg = ticks.length - 1;
  const g = new THREE.BoxGeometry(size, size, size, seg, seg, seg);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const nor = g.attributes.normal as THREE.BufferAttribute;
  const v = new V3();
  const inner = new V3();
  const d = new V3();
  const tick = (c: number) => ticks[Math.round(((c + half) / size) * seg)];
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.set(tick(v.x), tick(v.y), tick(v.z));
    inner.copy(v).clampScalar(-core, core);
    d.copy(v).sub(inner).normalize();
    v.copy(inner).addScaledVector(d, radius);
    pos.setXYZ(i, v.x, v.y, v.z);
    nor.setXYZ(i, d.x, d.y, d.z);
  }
  return g;
}

// x, y, z, edge, rotation x, y, z  (resting places: none touch each other or the walls)
const LAYOUT = [
  [-0.037, -0.025, 0.006, 0.62, 0.428, 0.277, 0.496],
  [0.491, 0.308, -0.481, 0.5, 0.483, 0.566, 0.447],
  [-0.103, 0.554, 0.476, 0.46, 0.126, 0.277, 0.495],
  [0.654, 0.565, 0.245, 0.4, 0.385, 0.232, 0.66],
  [1.2, 0.37, -0.233, 0.38, 0.364, 0.403, 0.547],
  [-0.636, 0.951, 0.163, 0.28, 0.183, -0.039, 0.263],
  [-0.794, -1.327, 1.471, 0.7, 1.227, 1.169, 1.806],
  [0.75, -0.85, 1.3, 0.46, 0.395, 1.851, 1.787],
  [1.35, -1.65, 0.9, 0.68, 1.297, 2.617, 2.497],
  [0.2, -1.65, 1.25, 0.4, 2.383, 0.985, 1.932],
  [-0.756, -2.223, 0.879, 0.64, 0.78, 0.174, 2.297],
  [0.55, -2.45, 0.8, 0.56, 3.031, 0.92, 0.454],
  [-0.05, -2.85, 1, 0.22, 2.305, 1.076, 1.716],
  [1.85, -0.8, 1, 0.2, 1.788, 2.621, 0.444],
  [-1.55, -1.45, 0.7, 0.26, 2.634, 2.543, 1.193],
];
const INSIDE = 6; // the first six rest inside the entrance, the rest have tumbled out
const STAGGER = 0.16;
const FLIGHT = 1.8;

/**
 * A glossy black doorway with graphite cubes tumbling out of it. Only the objects and their soft shadows are drawn
 * on a transparent canvas, so it sits straight on the page. The cubes spill out the first time it scrolls into view;
 * drag to orbit — the view eases back to the front afterwards.
 */
export default function TumblingCubes({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // no WebGL: leave the space empty
    }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
    scene.environment = makeEnvironment(renderer);

    // ---- lights
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a92, 0.3));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(-3, 4.5, 10);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xf1f2f6, 0.5);
    fill.position.set(8, -2, 6);
    scene.add(fill);

    // backdrop that only catches soft shadows; the page shows through everywhere else
    const backdropMat = new THREE.ShadowMaterial({ opacity: 0.17 });
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), backdropMat);
    backdrop.position.z = -2.6;
    backdrop.receiveShadow = true;
    scene.add(backdrop);

    // ---- the entrance
    const BW = 2.5;
    const BH = 3.0;
    const BD = 2.1;
    const WT = 0.17;
    const IW = BW - 2 * WT;
    const IH = BH - 2 * WT;
    const blackMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x060607).convertSRGBToLinear(),
      roughness: 0.09,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 0.95,
      reflectivity: 0.35,
    });
    const entrance = new THREE.Group();
    entrance.position.set(0.12, 1.02, 0);
    entrance.rotation.set(0.2, 0.42, 0.38);
    scene.add(entrance);
    entrance.add(tube(BW, BH, IW, IH, BD, 0.02, blackMat)); // top, bottom, left, right
    const casing = tube(BW + 0.2, BH + 0.2, IW + 0.14, IH + 0.14, 0.12, 0.022, blackMat);
    casing.position.z = BD / 2 + 0.02; // stepped door frame, front only
    entrance.add(casing);
    // two warm light lines lead the eye inward (in the site's orange)
    const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.5, 0.22), toneMapped: false });
    for (const z of [0.55, -0.45]) {
      const glow = tube(IW + 0.008, IH + 0.008, IW - 0.035, IH - 0.035, 0.028, 0.005, glowMat);
      glow.position.z = z;
      glow.castShadow = glow.receiveShadow = false;
      entrance.add(glow);
    }

    // ---- rounded cubes
    const shades = [0x4a4a4d, 0x3b3b3e, 0x5c5c5f].map(
      (color) =>
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(color).convertSRGBToLinear(),
          roughness: 0.36,
          metalness: 0.14,
          clearcoat: 0.35,
          clearcoatRoughness: 0.3,
          envMapIntensity: 0.95,
        }),
    );

    entrance.updateMatrixWorld(true);
    const toWorld = (x: number, y: number, z: number) => new V3(x, y, z).applyMatrix4(entrance.matrixWorld);
    const origin = (i: number) => toWorld(((i % 3) - 1) * 0.55, ((((i / 3) | 0) % 3) - 1) * 0.6, -0.7); // deep in the doorway
    const mouth = toWorld(0, -0.55, BD / 2 + 1.4); // just outside the opening
    const forward = toWorld(0, 0, 1).sub(toWorld(0, 0, 0));

    const cubes = LAYOUT.map((s, i) => {
      const mesh = new THREE.Mesh(roundedCube(s[3], s[3] * 0.07), shades[i % 3]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      const rest = new V3(s[0], s[1], s[2]);
      const path: THREE.Curve<THREE.Vector3> =
        i < INSIDE
          ? new THREE.LineCurve3(origin(i), rest)
          : new THREE.CubicBezierCurve3(origin(i), mouth, rest.clone().addScaledVector(forward, 0.9).add(new V3(0, 0.35, 0)), rest);
      return {
        mesh,
        rest,
        path,
        edge: s[3],
        quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(s[4], s[5], s[6])),
        axis: new V3(Math.sin(i * 2.4), Math.cos(i * 1.7), Math.sin(i * 0.9 + 1)).normalize(),
        phase: i * 2.1,
        delay: 0,
        free: false,
      };
    });
    // launch order chosen so the cubes don't clip each other on the way out
    [2, 12, 11, 9, 10, 14, 6, 8, 7, 4, 1, 5, 3, 13, 0].forEach((i, order) => (cubes[i].delay = order * STAGGER));

    // a cube may spin all the way round only if nothing is inside its sweep
    const walls = [
      [0, (BH - WT) / 2, 0, BW, WT, BD],
      [0, -(BH - WT) / 2, 0, BW, WT, BD],
      [(BW - WT) / 2, 0, 0, WT, BH, BD],
      [-(BW - WT) / 2, 0, 0, WT, BH, BD],
    ].map((w) => new THREE.Box3().setFromCenterAndSize(new V3(w[0], w[1], w[2]), new V3(w[3], w[4], w[5] + 0.16)));
    cubes.forEach((c, i) => {
      const r = c.edge * 0.87;
      const local = entrance.worldToLocal(c.rest.clone());
      c.free =
        walls.every((w) => w.distanceToPoint(local) > r + 0.04) &&
        cubes.every((o, j) => i === j || c.rest.distanceTo(o.rest) > r + o.edge * 0.87 + 0.08);
    });

    const SETTLED = FLIGHT + cubes.length * STAGGER;
    const q = new THREE.Quaternion();
    const place = (t: number) => {
      for (const c of cubes) {
        const p = Math.max(0, Math.min(1, (t - c.delay) / FLIGHT));
        const e = 1 - Math.pow(1 - p, 3);
        const after = Math.max(0, t - c.delay - FLIGHT);
        const ramp = Math.min(1, after / 1.5);
        c.mesh.visible = t > c.delay;
        c.path.getPoint(e, c.mesh.position);
        c.mesh.position.y += Math.sin(after * 0.7 + c.phase) * 0.03 * ramp;
        c.mesh.scale.setScalar(0.05 + 0.95 * Math.min(1, e * 1.15));
        let turn = (1 - e) * 4.2;
        turn += c.free ? after * 0.12 : Math.sin(after * 0.5 + c.phase) * 0.07 * ramp;
        c.mesh.quaternion.copy(q.setFromAxisAngle(c.axis, turn)).multiply(c.quat);
      }
    };

    const applyTheme = () => {
      backdropMat.opacity = document.documentElement.dataset.theme === 'dark' ? 0.5 : 0.17;
    };
    applyTheme();

    // ---- camera: orbit around the target; drag turns it, it eases home after a pause
    const orbit = { theta: 0, phi: 0, dist: 14 };
    const fit = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const tanHalf = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      orbit.dist = Math.max(6.75 / 2 / tanHalf, 4.9 / 2 / (tanHalf * camera.aspect));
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
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      orbit.theta = THREE.MathUtils.clamp(orbit.theta - (e.clientX - drag.x) * 0.006, -1.1, 1.1);
      orbit.phi = THREE.MathUtils.clamp(orbit.phi + (e.clientY - drag.y) * 0.005, -0.8, 0.8);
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

    // ---- motion: the spill starts the first time the scene is properly on screen
    let started = reduce;
    let t = reduce ? SETTLED : 0;
    let raf = 0;
    let visible = false;
    let last = performance.now();
    const frame = (now: number) => {
      raf = visible ? requestAnimationFrame(frame) : 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (started && !reduce) t += dt;
      place(t);

      if (!drag && now - lastInteract > 2500) {
        const k = 1 - Math.exp(-dt * 1.6);
        orbit.theta += (0 - orbit.theta) * k;
        orbit.phi += (0 - orbit.phi) * k;
      }
      const th = orbit.theta + (reduce ? 0 : Math.sin(now * 0.00035) * 0.06);
      const cp = Math.cos(orbit.phi);
      camera.position.set(TARGET.x + Math.sin(th) * cp * orbit.dist, TARGET.y + Math.sin(orbit.phi) * orbit.dist, TARGET.z + Math.cos(th) * cp * orbit.dist);
      camera.lookAt(TARGET);
      renderer.render(scene, camera);
    };

    const ro = new ResizeObserver(fit);
    ro.observe(host);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) return;
        if (entry.intersectionRatio > 0.4) started = true;
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      },
      { threshold: [0, 0.4, 0.8] },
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
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: THREE.Material) => m.dispose());
        }
      });
      scene.environment?.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  return <div ref={hostRef} className={className} role="img" aria-label="Graphite cubes tumbling out of a glossy black 3D doorway." />;
}
