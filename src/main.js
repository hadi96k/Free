import './style.css';
import * as THREE from 'three';

const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(0, 0, 10);

const knotGeometry = new THREE.TorusKnotGeometry(2.15, 0.035, 180, 12, 2, 3);
const knotMaterial = new THREE.MeshBasicMaterial({ color: 0x92d844, transparent: true, opacity: 0.12 });
const knot = new THREE.Mesh(knotGeometry, knotMaterial);
knot.position.set(3.7, 0.1, -1.5);
knot.rotation.set(0.35, 0.4, 0.2);
scene.add(knot);

const coreGeometry = new THREE.IcosahedronGeometry(1.55, 2);
const coreMaterial = new THREE.MeshBasicMaterial({
  color: 0x9ae64b,
  wireframe: true,
  transparent: true,
  opacity: 0.09
});
const core = new THREE.Mesh(coreGeometry, coreMaterial);
core.position.set(3.7, 0.1, -2);
scene.add(core);

const particleCount = 260;
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 12;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 7;
  positions[i * 3 + 2] = (Math.random() - 0.5) * 5 - 2;
}
const particleGeometry = new THREE.BufferGeometry();
particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particleMaterial = new THREE.PointsMaterial({
  color: 0xbaff75,
  size: 0.018,
  transparent: true,
  opacity: 0.38
});
const particles = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particles);

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
resize();
window.addEventListener('resize', resize);

const pointer = { x: 0, y: 0 };
window.addEventListener('pointermove', (event) => {
  pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
  pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
});

const clock = new THREE.Clock();
function animate() {
  const elapsed = clock.getElapsedTime();
  knot.rotation.y = elapsed * 0.08 + pointer.x * 0.08;
  knot.rotation.x = 0.35 + pointer.y * 0.04;
  core.rotation.x = elapsed * 0.06;
  core.rotation.y = elapsed * 0.09;
  particles.rotation.z = elapsed * 0.008;
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

const dashboard = document.querySelector('#dashboard-card');
const stage = document.querySelector('.orbital-stage');
stage.addEventListener('pointermove', (event) => {
  const rect = stage.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  dashboard.style.transform = `rotateX(${-y * 5}deg) rotateY(${x * 8}deg) translateZ(18px)`;
});
stage.addEventListener('pointerleave', () => {
  dashboard.style.transform = '';
});

const modal = document.querySelector('#demo-modal');
document.querySelector('#demo-button').addEventListener('click', () => {
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add('open'));
});
function closeModal() {
  modal.classList.remove('open');
  setTimeout(() => { modal.hidden = true; }, 300);
}
document.querySelector('#modal-close').addEventListener('click', closeModal);
modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });

const menu = document.querySelector('.menu');
const navLinks = document.querySelector('.nav-links');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!open));
  navLinks.classList.toggle('open', !open);
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.16 });
document.querySelectorAll('.feature-card').forEach((card) => observer.observe(card));
