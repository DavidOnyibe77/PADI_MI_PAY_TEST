/* glass.js — floating glass ornament behind the hero headline (three.js). */
import * as THREE from './vendor/three.module.min.js';

const hero = document.querySelector('.hero');
const canvas = document.getElementById('glass');
const still = matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); }
catch (e) { /* the CSS fallback stays visible */ }

if (renderer) {
  hero.classList.add('has-glass');
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.z = 8;

  /* reflections made locally from a few coloured panels */
  const room = new THREE.Scene();
  room.background = new THREE.Color('#10281d');
  [['#fff3d0', 4, 5, 3], ['#e04848', -5, 0, 2], ['#5fae84', 3, -4, 3], ['#ffffff', -3, 4, -4]].forEach(([c, x, y, z]) => {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  });
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(room, 0.04).texture;

  const gem = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: '#e3c27e', metalness: 1, roughness: 0.25 });
  gem.add(new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), new THREE.MeshPhysicalMaterial({
    color: '#8d1c25', metalness: 0.65, roughness: 0.16, clearcoat: 1, envMapIntensity: 1.5 })));
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.002, 0.018, 12, 96), gold);
  band.rotation.x = Math.PI / 2;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.24, 32), gold);
  cap.position.y = 1.07;
  const loop_ = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 10, 32), gold);
  loop_.position.y = 1.31;
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 14, 6), gold);
  string.position.y = 8.4;
  gem.add(band, cap, loop_, string);
  scene.add(gem);

  const swipe = { x: 0, y: 0 }, tilt = { x: 0, y: 0 }, mouse = { x: 0, y: 0 }, now = { x: 0, y: 0 };
  let base = { x: 0, y: 0 }, last = null, zero = null, frame = 0, visible = true;

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const halfH = Math.tan(THREE.MathUtils.degToRad(17.5)) * camera.position.z;
    const halfW = halfH * camera.aspect;
    const wide = w >= 900;
    const size = Math.min(halfW * (wide ? 0.11 : 0.2), halfH * 0.2);
    gem.scale.setScalar(size);
    base = { x: halfW * (wide ? 0.12 : 0.76), y: halfH * (wide ? 0.5 : 0.62) };
    if (still.matches) draw(0);
  }

  function draw(t) {
    const s = t / 1000, ease = 0.06;
    swipe.x *= 0.94; swipe.y *= 0.94;
    now.x += (swipe.x + tilt.x + mouse.x - now.x) * ease;
    now.y += (swipe.y + tilt.y + mouse.y - now.y) * ease;
    gem.rotation.set(now.y * 0.4, s * 0.25 + now.x, Math.sin(s * 1.4) * (innerWidth < 700 ? 0.13 : 0.05) - now.x * 0.12);
    gem.position.set(base.x + now.x * 0.15, base.y + Math.sin(s * 0.9) * 0.12 - now.y * 0.15, 0);
    renderer.render(scene, camera);
  }

  function loop(t) { draw(t); frame = requestAnimationFrame(loop); }
  function sync() {
    cancelAnimationFrame(frame);
    if (still.matches) draw(0);
    else if (visible && !document.hidden) frame = requestAnimationFrame(loop);
  }

  addEventListener('touchstart', e => { last = e.touches[0]; }, { passive: true });
  addEventListener('touchmove', e => {
    const p = e.touches[0];
    if (last && visible) {
      swipe.x = THREE.MathUtils.clamp(swipe.x + (p.clientX - last.clientX) * 0.008, -1.2, 1.2);
      swipe.y = THREE.MathUtils.clamp(swipe.y + (p.clientY - last.clientY) * 0.003, -0.5, 0.5);
    }
    last = p;
  }, { passive: true });
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mouse.x = (e.clientX / innerWidth - 0.5) * 0.6;
    mouse.y = (e.clientY / innerHeight - 0.5) * 0.3;
  }, { passive: true });

  function onTilt(e) {
    if (e.gamma === null) return;
    zero = zero || { g: e.gamma, b: e.beta };
    tilt.x = THREE.MathUtils.clamp((e.gamma - zero.g) / 45, -0.6, 0.6);
    tilt.y = THREE.MathUtils.clamp((e.beta - zero.b) / 60, -0.4, 0.4);
  }
  const listen = () => addEventListener('deviceorientation', onTilt, { passive: true });
  const DOE = window.DeviceOrientationEvent;
  if (!still.matches && DOE) {
    if (typeof DOE.requestPermission === 'function') {
      const button = document.getElementById('motion-btn');
      button.hidden = false;
      button.addEventListener('click', () => {
        DOE.requestPermission().then(r => { if (r === 'granted') listen(); }).catch(() => {});
        button.hidden = true;
      });
    } else listen();
  }

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(hero);
  document.addEventListener('visibilitychange', sync);
  still.addEventListener('change', sync);
  new ResizeObserver(resize).observe(canvas);
  canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(frame); hero.classList.remove('has-glass'); });
  resize();
}
