import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const R = 1;
const HW = Math.sqrt(3) * R;
const RH = 1.5 * R;
const TR = 0.93;
const FOV = 38;

const THEMES = {
  light: { tile: 0xf3f2ee, hemiGround: 0xcfd0d6, hemi: 0.62, sun: 0.55 },
  dark: { tile: 0x26262b, hemiGround: 0x18181c, hemi: 0.42, sun: 0.38 },
};

function hexPrism(r: number) {
  const g = new THREE.CylinderGeometry(r, r, 4, 6);
  g.rotateX(Math.PI / 2); // axis toward the camera, pointy tops
  g.translate(0, 0, -2); // top face at z = 0
  return g;
}

function hash(c: number, r: number) {
  const s = Math.sin(c * 127.1 + r * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

interface Tile {
  x: number;
  y: number;
  base: number;
  z: number;
  vz: number;
  press: number;
  hover: number;
  releaseAt: number;
  obj: THREE.Group;
  glowMat: THREE.MeshBasicMaterial;
  phase: number;
}
interface Ptr {
  tile: Tile | null;
  pressed: Tile[];
}

/**
 * A wall of hexagonal tiles over a coloured underglow. Press, click or drag to push tiles in and send springy
 * ripples across the wall; the pointer tilts the view. Tiles follow the site theme; the glow colour is a prop.
 */
export default function HexWall({ glow, unit, seed = 0, className }: { glow: string; unit?: number; seed?: number; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const setGlowRef = useRef<(hex: string) => void>(() => {});

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // a fresh canvas per mount: a canvas whose context was released can never draw again
    // (StrictMode mounts twice in development, and the Journey walls remount while scrolling)
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      return; // no WebGL: the band simply stays a plain background
    }
    const canvas = renderer.domElement;
    canvas.className = 'block h-full w-full';
    host.append(canvas);

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = matchMedia('(pointer: coarse)').matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const sceneBg = new THREE.Color();
    scene.background = sceneBg;
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);

    // ---- glow colours
    const white = new THREE.Color(0xffffff);
    const glowCol = new THREE.Color();
    const glowDim = new THREE.Color();
    const glowBright = new THREE.Color();

    // ---- lights
    const hemi = new THREE.HemisphereLight(0xffffff, 0xcfd0d6, 0.62);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 0.55);
    sun.position.set(-6, 8, 14);
    sun.castShadow = true;
    const ms = coarse ? 1024 : 2048;
    sun.shadow.mapSize.set(ms, ms);
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.02;
    scene.add(sun, sun.target);

    const lights: THREE.PointLight[] = [];
    for (let i = 0; i < 4; i++) {
      const l = new THREE.PointLight(0xffffff, 1.1, 9, 2);
      scene.add(l);
      lights.push(l);
    }
    const touchLight = new THREE.PointLight(0xffffff, 0, 7, 2);
    scene.add(touchLight);

    // deep base behind the tiles, seen through the gaps
    const baseMat = new THREE.MeshBasicMaterial({ color: 0x550000 });
    const baseGeo = new THREE.PlaneGeometry(300, 300);
    const basePlane = new THREE.Mesh(baseGeo, baseMat);
    basePlane.position.z = -2.6;
    scene.add(basePlane);

    const setGlow = (hex: string) => {
      glowCol.set(hex);
      glowDim.copy(glowCol).multiplyScalar(0.5);
      glowBright.copy(glowCol).lerp(white, 0.3);
      baseMat.color.copy(glowCol).multiplyScalar(0.3);
      lights.forEach((l) => l.color.copy(glowCol));
      touchLight.color.copy(glowCol);
    };
    setGlowRef.current = setGlow;

    // ---- geometry
    const hexGeo = hexPrism(TR);
    const glowGeo = hexPrism(R);
    const tileMat = new THREE.MeshStandardMaterial({ color: 0xf1f1f3, roughness: 0.7, metalness: 0 });

    // tiles and light follow the theme; the scene background is the page colour so the faded edges melt away
    const applyTheme = () => {
      const t = document.documentElement.dataset.theme === 'dark' ? THEMES.dark : THEMES.light;
      tileMat.color.setHex(t.tile);
      hemi.groundColor.setHex(t.hemiGround);
      hemi.intensity = t.hemi;
      sun.intensity = t.sun;
      const paper = getComputedStyle(document.documentElement).getPropertyValue('--color-paper').trim();
      sceneBg.set(paper || '#f5f3ee');
    };
    applyTheme();
    setGlow(glow);

    let group: THREE.Group | null = null;
    let tiles: Tile[] = [];
    let pickables: THREE.Mesh[] = [];
    let visW = 0;
    let visH = 0;
    let camD = 0;
    let cols = 0;
    let rows = 0;

    const build = () => {
      if (group) {
        scene.remove(group);
        tiles.forEach((t) => t.glowMat.dispose());
      }
      group = new THREE.Group();
      tiles = [];
      pickables = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = (c - (cols - 1) / 2) * HW + (r & 1 ? HW / 2 : 0) - HW / 4;
          const y = ((rows - 1) / 2 - r) * RH;
          const rnd = hash(c + seed * 7.13, r + seed * 3.71); // `seed` gives each wall its own relief
          const lvl = Math.floor(rnd * 4) / 3;
          const base = lvl * 0.85 - 0.35 + 0.22 * Math.sin(x * 0.45 + 1.3) * Math.cos(y * 0.38);
          const obj = new THREE.Group();
          obj.position.set(x, y, base);
          const mesh = new THREE.Mesh(hexGeo, tileMat);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          const gm = new THREE.MeshBasicMaterial({ color: glowDim });
          const glowMesh = new THREE.Mesh(glowGeo, gm);
          glowMesh.position.z = -0.3;
          obj.add(glowMesh, mesh);
          const tile: Tile = { x, y, base, z: base, vz: 0, press: 0, hover: 0, releaseAt: 0, obj, glowMat: gm, phase: rnd * 6.283 };
          mesh.userData.tile = tile;
          pickables.push(mesh);
          tiles.push(tile);
          group.add(obj);
        }
      }
      scene.add(group);
    };

    const placeLights = () => {
      const pts = [
        [-0.28, 0.3],
        [0.3, 0.12],
        [-0.2, -0.22],
        [0.26, -0.34],
      ];
      lights.forEach((l, i) => l.position.set(pts[i][0] * visW, pts[i][1] * visH, -0.9));
    };

    const layout = () => {
      const W = canvas.clientWidth || 1;
      const H = canvas.clientHeight || 1;
      const aspect = W / H;
      // `unit` fixes the tile size in px per world unit, so small walls get the same tiles as big ones
      visH = unit ? H / unit : Math.max(7.4 / aspect, 11);
      visW = visH * aspect;
      camD = visH / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H, false);
      const S = Math.max(visW, visH) * 0.9;
      const sc = sun.shadow.camera;
      sc.left = -S;
      sc.right = S;
      sc.top = S;
      sc.bottom = -S;
      sc.near = 1;
      sc.far = 60;
      sc.updateProjectionMatrix();
      const nc = Math.ceil((visW * 1.45) / HW) + 3;
      const nr = Math.ceil((visH * 1.45) / RH) + 3;
      if (nc !== cols || nr !== rows) {
        cols = nc;
        rows = nr;
        build();
      }
      placeLights();
    };

    // ---- interaction
    const BASE_YAW = -0.1;
    const BASE_PITCH = 0.12;
    const cam = { yaw: BASE_YAW, pitch: BASE_PITCH };
    const tgt = { yaw: BASE_YAW, pitch: BASE_PITCH };
    const ray = new THREE.Raycaster();
    const ndcVec = new THREE.Vector2();
    const ptrs = new Map<number, Ptr>();
    const ripples: { x: number; y: number; amp: number; t: number; prev: number }[] = [];
    let hoverTile: Tile | null = null;
    let lightTile: Tile | null = null;
    const SPEED = reduce ? 5 : 7.5;

    const ndc = (e: PointerEvent): [number, number] => {
      const b = canvas.getBoundingClientRect();
      return [((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1];
    };
    const pick = (nx: number, ny: number) => {
      ray.setFromCamera(ndcVec.set(nx, ny), camera);
      const h = ray.intersectObjects(pickables, false);
      return h.length ? (h[0].object.userData.tile as Tile) : null;
    };
    const look = (nx: number, ny: number, type: string) => {
      let f = type === 'mouse' ? 1 : 0.55;
      if (reduce) f *= 0.4;
      tgt.yaw = BASE_YAW + nx * 0.2 * f;
      tgt.pitch = BASE_PITCH + ny * 0.16 * f;
    };
    const resetLook = () => {
      tgt.yaw = BASE_YAW;
      tgt.pitch = BASE_PITCH;
    };
    const addRipple = (x: number, y: number, amp: number) => {
      ripples.push({ x, y, amp, t: 0, prev: -1 });
      if (ripples.length > 10) ripples.shift();
    };
    const press = (p: Ptr, t: Tile, amp: number) => {
      if (t.press) return;
      t.press = 1;
      t.releaseAt = 0;
      p.pressed.push(t);
      p.tile = t;
      lightTile = t;
      addRipple(t.x, t.y, amp);
    };
    const setHover = (t: Tile | null) => {
      if (hoverTile && hoverTile !== t) hoverTile.hover = 0;
      hoverTile = t;
      if (t) {
        t.hover = 1;
        lightTile = t;
      }
    };

    const onDown = (e: PointerEvent) => {
      // mouse/pen are captured for dragging; touch is left alone so a vertical swipe still scrolls the page
      if (e.pointerType !== 'touch') {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          /* pointer already gone */
        }
      }
      const n = ndc(e);
      const p: Ptr = { tile: null, pressed: [] };
      ptrs.set(e.pointerId, p);
      look(n[0], n[1], e.pointerType);
      const t = pick(n[0], n[1]);
      if (t) press(p, t, 7.5);
      try {
        navigator.vibrate?.(6);
      } catch {
        /* vibration unsupported */
      }
    };
    const onMove = (e: PointerEvent) => {
      const n = ndc(e);
      look(n[0], n[1], e.pointerType);
      const p = ptrs.get(e.pointerId);
      const t = pick(n[0], n[1]);
      if (p) {
        if (t && t !== p.tile) press(p, t, 3.8);
      } else if (e.pointerType === 'mouse') setHover(t);
    };
    const onEnd = (e: PointerEvent) => {
      const p = ptrs.get(e.pointerId);
      if (p) {
        const now = performance.now();
        p.pressed.forEach((t, i) => (t.releaseAt = now + i * 28));
        ptrs.delete(e.pointerId);
      }
      if (e.pointerType !== 'mouse') resetLook();
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && !ptrs.has(e.pointerId)) {
        setHover(null);
        resetLook();
      }
    };
    const noMenu = (e: Event) => e.preventDefault();
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onEnd);
    canvas.addEventListener('pointercancel', onEnd);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('contextmenu', noMenu);

    // ---- animation
    const K = 70;
    const C = 8.5;
    const IDLE = reduce ? 0 : 0.07;
    let last = performance.now();
    let T = 0;
    let raf = 0;
    let visible = false;
    const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

    const frame = (now: number) => {
      raf = visible ? requestAnimationFrame(frame) : 0;
      const dt = clamp((now - last) / 1000, 0, 1 / 30);
      last = now;
      T += dt;
      const sm = 1 - Math.exp(-dt * 4.5);

      cam.yaw += (tgt.yaw - cam.yaw) * sm;
      cam.pitch += (tgt.pitch - cam.pitch) * sm;
      const cp = Math.cos(cam.pitch);
      camera.position.set(camD * Math.sin(cam.yaw) * cp, camD * Math.sin(cam.pitch), camD * Math.cos(cam.yaw) * cp);
      camera.lookAt(0, 0, 0);

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.t += dt;
        const rad = rp.t * SPEED;
        for (const tl of tiles) {
          const d = Math.hypot(tl.x - rp.x, tl.y - rp.y);
          if (d > rp.prev && d <= rad) tl.vz -= rp.amp * Math.exp(-d * 0.3);
        }
        rp.prev = rad;
        if (rad > 18) ripples.splice(i, 1);
      }

      for (const tl of tiles) {
        if (tl.releaseAt && now >= tl.releaseAt) {
          tl.press = 0;
          tl.releaseAt = 0;
          tl.vz += 2.5;
        }
        const idle = IDLE * Math.sin(T * 0.9 + tl.x * 0.35 + tl.y * 0.3 + tl.phase * 0.2);
        const depth = Math.max(tl.press * 0.95, tl.hover * 0.28);
        const target = tl.base + idle - depth;
        const a = -K * (tl.z - target) - C * tl.vz;
        tl.vz += a * dt;
        tl.z += tl.vz * dt;
        tl.obj.position.z = tl.z;
        const disp = clamp((tl.base - tl.z) / 1.1, -0.4, 1.2);
        tl.glowMat.color.lerpColors(glowDim, glowBright, clamp(0.22 + disp * 0.85, 0, 1));
      }

      const want = ptrs.size > 0 ? 2.4 : hoverTile ? 0.8 : 0;
      touchLight.intensity += (want - touchLight.intensity) * Math.min(1, sm * 1.5);
      if (lightTile) {
        touchLight.position.x += (lightTile.x - touchLight.position.x) * 0.35;
        touchLight.position.y += (lightTile.y - touchLight.position.y) * 0.35;
        touchLight.position.z = lightTile.z + 1.0;
      }

      renderer.render(scene, camera);
    };

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(canvas);
    // only render while the wall is on screen
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(canvas);
    const themeWatch = new MutationObserver(applyTheme);
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeWatch.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onEnd);
      canvas.removeEventListener('pointercancel', onEnd);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('contextmenu', noMenu);
      tiles.forEach((t) => t.glowMat.dispose());
      hexGeo.dispose();
      glowGeo.dispose();
      tileMat.dispose();
      baseGeo.dispose();
      baseMat.dispose();
      renderer.dispose();
      renderer.forceContextLoss(); // walls mount and unmount while scrolling: give the GL context back right away
      canvas.remove();
    };
    // the scene is built once; glow changes are applied by the effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => setGlowRef.current(glow), [glow]);

  return <div ref={hostRef} className={className} aria-hidden="true" />;
}
