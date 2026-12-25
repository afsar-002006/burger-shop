import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeCanvas({
  onSetup,
  onFrame,
  className = '',
  cameraPos = [0, 2.1, 5.2],
  lookAt = [0, 0.8, 0],
  fov = 38,
  interactiveRotate = true,
}) {
  const mountRef = useRef(null);
  const setupRef = useRef(onSetup);
  const frameRef = useRef(onFrame);

  setupRef.current = onSetup;
  frameRef.current = onFrame;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 100);
    camera.position.set(...cameraPos);
    camera.lookAt(...lookAt);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // Warm studio lighting
    const hemi = new THREE.HemisphereLight('#FFF5E4', '#5A2A1A', 1.25);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#FFF6EA', 2.0);
    key.position.set(4.5, 8, 5.5);
    scene.add(key);

    const rim = new THREE.DirectionalLight('#FFD9A8', 0.9);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const ctx = {
      scene,
      camera,
      renderer,
      rootGroup,
      pointer: { down: false, dragX: 0, dragY: 0, targetRotY: 0, targetRotX: 0 },
    };

    let cleanupUser = null;
    if (setupRef.current) {
      cleanupUser = setupRef.current(ctx);
    }

    const onPointerDown = (e) => {
      if (!interactiveRotate) return;
      ctx.pointer.down = true;
      ctx.pointer.lastX = e.clientX;
      ctx.pointer.lastY = e.clientY;
    };
    const onPointerMove = (e) => {
      if (!interactiveRotate || !ctx.pointer.down) return;
      const dx = e.clientX - ctx.pointer.lastX;
      const dy = e.clientY - ctx.pointer.lastY;
      ctx.pointer.lastX = e.clientX;
      ctx.pointer.lastY = e.clientY;
      ctx.pointer.targetRotY += dx * 0.01;
      ctx.pointer.targetRotX = Math.max(-0.4, Math.min(0.4, ctx.pointer.targetRotX + dy * 0.006));
    };
    const onPointerUp = () => {
      ctx.pointer.down = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(container);

    let isVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    io.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      if (frameRef.current) {
        frameRef.current(ctx, elapsed, dt);
      } else if (interactiveRotate) {
        rootGroup.rotation.y += (ctx.pointer.targetRotY - rootGroup.rotation.y) * 0.1;
        rootGroup.rotation.x += (ctx.pointer.targetRotX - rootGroup.rotation.x) * 0.1;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (typeof cleanupUser === 'function') cleanupUser();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return <div ref={mountRef} className={className} style={{ touchAction: 'pan-y' }} />;
}
