import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/* the composition is laid out on a 550 × 835 px reference, mapped to world units */
const S = 80;
const X = (px: number) => (px - 275) / S;
const Y = (py: number) => (417 - py) / S;

type Role = 'ink' | 'chalk' | 'grey' | 'accent';
const PALETTE: Record<'light' | 'dark', Record<Role, number>> = {
  light: { ink: 0x0d0d0f, chalk: 0xf5f5f3, grey: 0xe2e2e0, accent: 0xe8641e },
  // inverted for the dark page: pale pieces on black, dark slabs stay visible as charcoal
  dark: { ink: 0xeceae4, chalk: 0x2c2c31, grey: 0x1d1d21, accent: 0xe8641e },
};

/**
 * A Bauhaus-style construction of discs, spheres, rods and slabs with a single orange accent. Only the pieces and
 * their soft shadows are drawn (the wall is a shadow-catcher on a transparent canvas), so it sits straight on the page.
 * Drag to turn it; it eases back home on release and sways gently while idle.
 */
export default function Construction({ className }: { className?: string }) {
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
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.VSMShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setClearColor(0x000000, 0);
    const dom = renderer.domElement;
    dom.className = 'block h-full w-full';
    host.append(dom);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

    // soft key from the upper right: a ring of offset fill lights plus one blurred shadow-casting key,
    // so shadows fall down and to the left like paper cut-outs lifted off a wall
    const hemi = new THREE.HemisphereLight(0xffffff, 0xb4b4b4, 0.55);
    scene.add(hemi);
    const base = new THREE.Vector3(3.6, 5.0, 12);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const l = new THREE.DirectionalLight(0xffffff, 1.2 / 7);
      l.position.set(base.x + Math.cos(a) * 3.4, base.y + Math.sin(a) * 3.4, base.z);
      scene.add(l);
    }
    const key = new THREE.DirectionalLight(0xffffff, 1.2 / 7);
    key.position.copy(base);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 });
    key.shadow.radius = 14;
    key.shadow.blurSamples = 20;
    key.shadow.bias = -0.0004;
    scene.add(key);

    // the wall only catches shadows; the page itself shows through
    const wallMat = new THREE.ShadowMaterial({ opacity: 0.2 });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), wallMat);
    wall.position.z = -2.2;
    wall.receiveShadow = true;
    scene.add(wall);

    const mats: { role: Role; m: THREE.MeshStandardMaterial }[] = [];
    const mat = (role: Role, roughness = 0.55) => {
      const m = new THREE.MeshStandardMaterial({ roughness, metalness: 0 });
      mats.push({ role, m });
      return m;
    };
    const geos: THREE.BufferGeometry[] = [];
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, px: number, py: number, z: number, rotZ = 0) => {
      geos.push(geo);
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(X(px), Y(py), z);
      mesh.rotation.z = rotZ;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
    };
    const disc = (px: number, py: number, pr: number, z: number, role: Role, thick = 0.3) => {
      const g = new THREE.CylinderGeometry(pr / S, pr / S, thick, 64);
      g.rotateX(Math.PI / 2);
      add(g, mat(role), px, py, z);
    };
    const sphere = (px: number, py: number, pr: number, z: number, role: Role) =>
      add(new THREE.SphereGeometry(pr / S, 40, 28), mat(role, 0.45), px, py, z);
    const box = (px: number, py: number, pw: number, ph: number, depth: number, z: number, role: Role) =>
      add(new THREE.BoxGeometry(pw / S, ph / S, depth), mat(role), px, py, z);
    const arc = (px: number, py: number, pr: number, tube: number, rot: number, sweep: number, z: number, role: Role) =>
      add(new THREE.TorusGeometry(pr / S, tube / S, 14, 96, sweep), mat(role, 0.5), px, py, z, rot);
    const wedge = (px: number, py: number, pr: number, thick: number, start: number, len: number, z: number, role: Role) => {
      const g = new THREE.CylinderGeometry(pr / S, pr / S, thick, 64, 1, false, start, len);
      g.rotateX(Math.PI / 2);
      add(g, mat(role), px, py, z);
    };

    /* back layer: large slabs and rods */
    box(127, 220, 36, 420, 0.22, -0.9, 'chalk');
    disc(85, 400, 52, -0.55, 'ink', 0.4);
    disc(490, 345, 50, -0.6, 'chalk', 0.3);
    disc(330, 200, 70, -0.5, 'chalk', 0.3);
    disc(305, 535, 50, -0.45, 'ink', 0.3);
    disc(300, 585, 78, -0.7, 'grey', 0.25);
    wedge(128, 70, 62, 0.28, Math.PI * 0.5, Math.PI, -0.4, 'ink');
    box(268, 475, 50, 90, 0.3, -0.3, 'chalk');

    /* mid layer */
    disc(330, 195, 47, -0.2, 'ink', 0.34);
    wedge(225, 430, 140, 0.3, 0, Math.PI * 0.5, 0.05, 'chalk');
    box(138, 385, 14, 185, 0.3, 0.2, 'ink');
    box(208, 385, 30, 185, 0.34, 0.25, 'ink');
    box(405, 520, 40, 40, 0.3, -0.1, 'grey');
    box(348, 630, 40, 40, 0.3, 0.1, 'ink');
    box(326, 718, 30, 105, 0.3, 0.1, 'ink');
    box(265, 758, 50, 76, 0.3, 0.15, 'ink');
    box(435, 745, 14, 80, 0.2, 0.0, 'ink');
    box(250, 700, 54, 130, 0.25, -0.2, 'grey');

    /* thin rods */
    box(227, 220, 4, 440, 0.06, 0.45, 'ink');
    box(165, 250, 4, 170, 0.06, 0.3, 'ink');
    box(512, 475, 9, 420, 0.1, 0.1, 'ink');
    box(478, 575, 7, 295, 0.1, 0.2, 'ink');
    box(146, 590, 6, 180, 0.08, 0.35, 'ink');
    box(207, 600, 5, 160, 0.08, 0.4, 'ink');
    box(420, 665, 160, 5, 0.06, 0.25, 'ink');
    box(430, 725, 170, 4, 0.06, 0.3, 'ink');
    box(395, 705, 110, 6, 0.06, 0.35, 'ink');

    /* arcs */
    arc(280, 155, 100, 3.2, 0.15, Math.PI * 1.18, 0.55, 'ink');
    arc(280, 160, 78, 2.6, 0.5, Math.PI * 1.1, 0.6, 'ink');
    arc(210, 355, 48, 2.4, Math.PI * 0.55, Math.PI * 1.0, 0.5, 'ink');
    arc(300, 540, 68, 3.4, Math.PI * 1.05, Math.PI * 0.95, 0.4, 'ink');
    arc(400, 390, 60, 3.6, Math.PI * 1.55, Math.PI * 0.45, 0.45, 'ink');

    /* spheres */
    sphere(207, 138, 16, 0.55, 'ink');
    sphere(201, 238, 16, 0.55, 'ink');
    sphere(315, 293, 22, 0.55, 'chalk');
    sphere(213, 516, 28, 0.6, 'chalk');
    sphere(393, 508, 20, 0.6, 'chalk');
    sphere(433, 422, 18, 0.55, 'chalk');
    sphere(444, 594, 30, 0.6, 'chalk');
    sphere(208, 645, 33, 0.65, 'chalk');
    sphere(265, 597, 11, 0.7, 'chalk');
    sphere(167, 768, 13, 0.7, 'chalk');
    sphere(147, 656, 8, 0.7, 'chalk');
    sphere(75, 550, 38, 0.2, 'chalk');
    sphere(320, 432, 8, 0.6, 'ink');
    sphere(367, 462, 9, 0.6, 'ink');
    sphere(292, 621, 8, 0.75, 'ink');
    sphere(281, 649, 7, 0.75, 'ink');
    sphere(378, 370, 10, 0.55, 'ink');
    sphere(434, 521, 11, 0.55, 'ink');
    sphere(90, 208, 9, 0.5, 'ink');

    /* the single accent */
    wedge(100, 205, 26, 0.3, -Math.PI * 0.5, Math.PI, 0.1, 'accent');
    sphere(42, 497, 5, 0.4, 'accent');

    const applyTheme = () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      const p = dark ? PALETTE.dark : PALETTE.light;
      // palette values are sRGB; the renderer outputs sRGB, so store them linear to keep true blacks and whites
      mats.forEach(({ role, m }) => m.color.setHex(p[role]).convertSRGBToLinear());
      wallMat.opacity = dark ? 0.5 : 0.14;
      hemi.intensity = dark ? 0.42 : 0.55;
    };
    applyTheme();

    // camera orbit: drag turns it, release eases it home, idle adds a slow sway
    const orbit = { theta: 0, phi: 0.04, baseDist: 20 };
    const fit = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      orbit.baseDist = Math.max(11.4 / (2 * t), 7.8 / (2 * t * camera.aspect));
    };
    fit();

    let turning: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      try {
        dom.setPointerCapture(e.pointerId);
      } catch {
        /* pointer already gone */
      }
      dom.classList.add('grabbing');
      turning = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e: PointerEvent) => {
      if (!turning) return;
      orbit.theta = THREE.MathUtils.clamp(orbit.theta - (e.clientX - turning.x) * 0.005, -0.9, 0.9);
      orbit.phi = THREE.MathUtils.clamp(orbit.phi + (e.clientY - turning.y) * 0.004, -0.45, 0.55);
      turning = { x: e.clientX, y: e.clientY };
    };
    const onUp = () => {
      turning = null;
      dom.classList.remove('grabbing');
    };
    dom.addEventListener('pointerdown', onDown);
    dom.addEventListener('pointermove', onMove);
    dom.addEventListener('pointerup', onUp);
    dom.addEventListener('pointercancel', onUp);

    let raf = 0;
    let visible = false;
    let last = performance.now();
    const frame = (now: number) => {
      raf = visible ? requestAnimationFrame(frame) : 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!turning) {
        const k = 1 - Math.exp(-2.2 * dt);
        orbit.theta += (0 - orbit.theta) * k;
        orbit.phi += (0.04 - orbit.phi) * k;
      }
      const th = orbit.theta + (reduce ? 0 : Math.sin(now * 0.0004) * 0.08);
      const d = orbit.baseDist;
      camera.position.set(Math.sin(th) * Math.cos(orbit.phi) * d, Math.sin(orbit.phi) * d, Math.cos(th) * Math.cos(orbit.phi) * d);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };

    const ro = new ResizeObserver(fit);
    ro.observe(host);
    // only render while on screen
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(host);
    const themeWatch = new MutationObserver(applyTheme);
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeWatch.disconnect();
      dom.removeEventListener('pointerdown', onDown);
      dom.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerup', onUp);
      dom.removeEventListener('pointercancel', onUp);
      geos.forEach((g) => g.dispose());
      mats.forEach(({ m }) => m.dispose());
      wall.geometry.dispose();
      wallMat.dispose();
      renderer.dispose();
      dom.remove();
    };
  }, []);

  return <div ref={hostRef} className={className} aria-hidden="true" />;
}
