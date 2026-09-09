import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function NeuralBackground() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current || import.meta.env.MODE === 'test') return;
    const container = mountRef.current;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !isMobile, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / Math.max(container.clientHeight, 1), 0.1, 1000);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.15 : 1.5));
    renderer.domElement.style.pointerEvents = 'none';
    container.replaceChildren(renderer.domElement);

    const pointCount = isMobile ? 90 : 150;
    const positions = new Float32Array(pointCount * 3);
    const bases = new Float32Array(pointCount * 3);
    const phases = new Float32Array(pointCount);
    for (let index = 0; index < pointCount; index += 1) {
      const offset = index * 3;
      positions[offset] = (Math.random() - 0.5) * 20;
      positions[offset + 1] = (Math.random() - 0.5) * 14;
      positions[offset + 2] = (Math.random() - 0.5) * 10;
      bases.set(positions.slice(offset, offset + 3), offset);
      phases[index] = Math.random() * Math.PI * 2;
    }

    const pointGeometry = new THREE.BufferGeometry();
    pointGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pointMaterial = new THREE.PointsMaterial({ color: 0x3f6783, size: isMobile ? 0.12 : 0.1, transparent: true, opacity: 0.85 });
    const points = new THREE.Points(pointGeometry, pointMaterial);
    scene.add(points);

    const connections: number[] = [];
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    for (let first = 0; first < pointCount; first += 1) {
      for (let second = first + 1; second < pointCount; second += 1) {
        a.fromArray(positions, first * 3);
        b.fromArray(positions, second * 3);
        if (a.distanceTo(b) < (isMobile ? 2.8 : 2.5)) connections.push(first, second);
      }
    }
    const linePositions = new Float32Array(connections.length * 3);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0x90b4c6, transparent: true, opacity: 0.2 });
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);
    camera.position.z = 7;

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
        target.x = 0;
        target.y = 0;
        return;
      }
      target.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      target.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let frameId = 0;
    let visible = true;
    let previous = 0;
    const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.01 });
    visibilityObserver.observe(container);

    const animate = (time: number) => {
      frameId = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      const scale = previous ? Math.min((time - previous) / 16.67, 2) : 1;
      previous = time;
      const elapsed = time * 0.001;
      const ease = 1 - Math.pow(0.78, scale);
      current.x += (target.x - current.x) * ease;
      current.y += (target.y - current.y) * ease;
      const targetY = current.x * 0.14 + (reduced ? 0 : Math.sin(elapsed * 0.18) * 0.035);
      const targetX = -current.y * 0.09 + (reduced ? 0 : Math.cos(elapsed * 0.14) * 0.018);
      points.rotation.y += (targetY - points.rotation.y) * 0.04 * scale;
      points.rotation.x += (targetX - points.rotation.x) * 0.04 * scale;
      points.position.x += (current.x * 0.5 - points.position.x) * 0.055 * scale;
      points.position.y += (current.y * 0.35 - points.position.y) * 0.055 * scale;
      lines.rotation.copy(points.rotation);
      lines.position.copy(points.position);

      const values = pointGeometry.attributes.position.array as Float32Array;
      for (let index = 0; index < pointCount; index += 1) {
        const offset = index * 3;
        const drift = reduced ? 0 : 0.12;
        values[offset] = bases[offset] + Math.sin(elapsed * 0.42 + phases[index]) * drift;
        values[offset + 1] = bases[offset + 1] + Math.cos(elapsed * 0.36 + phases[index]) * drift;
        values[offset + 2] = bases[offset + 2] + Math.sin(elapsed * 0.28 + phases[index]) * drift * 0.7;
      }
      pointGeometry.attributes.position.needsUpdate = true;
      const lineValues = lineGeometry.attributes.position.array as Float32Array;
      connections.forEach((pointIndex, index) => {
        lineValues[index * 3] = values[pointIndex * 3];
        lineValues[index * 3 + 1] = values[pointIndex * 3 + 1];
        lineValues[index * 3 + 2] = values[pointIndex * 3 + 2];
      });
      lineGeometry.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    };

    const onResize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);
    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      renderer.dispose();
      pointGeometry.dispose();
      pointMaterial.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      if (renderer.domElement.parentElement === container) renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} className="neural-background" aria-hidden="true" />;
}
