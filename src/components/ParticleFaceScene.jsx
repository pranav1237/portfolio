import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const PORTRAIT_SRC = '/ezmaker_cabc36d0da9eb2aa3bc5eabb1113cfd1.png';

export default function ParticleFaceScene() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 7.4);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      host.dataset.fallback = 'true';
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    let geometry;
    let points;
    let frame = 0;
    let disposed = false;
    let ready = false;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const clock = new THREE.Clock();

    const makeParticles = (image) => {
      const sampleWidth = 132;
      const sampleHeight = 166;
      const scratch = document.createElement('canvas');
      scratch.width = sampleWidth;
      scratch.height = sampleHeight;
      const ctx = scratch.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const scale = Math.min(sampleWidth / image.width, sampleHeight / image.height);
      const drawWidth = image.width * scale;
      const drawHeight = image.height * scale;
      ctx.drawImage(image, (sampleWidth - drawWidth) / 2, (sampleHeight - drawHeight) / 2, drawWidth, drawHeight);
      const pixels = ctx.getImageData(0, 0, sampleWidth, sampleHeight).data;
      const targets = [];
      const colors = [];

      for (let y = 0; y < sampleHeight; y += 2) {
        for (let x = 0; x < sampleWidth; x += 2) {
          const index = (y * sampleWidth + x) * 4;
          const alpha = pixels[index + 3] / 255;
          const brightness = (pixels[index] + pixels[index + 1] + pixels[index + 2]) / 3;
          if (alpha < 0.12 || brightness > 248) continue;

          const centeredX = (x / sampleWidth - 0.5) * 3.1;
          const centeredY = (0.5 - y / sampleHeight) * 3.9;
          targets.push(centeredX, centeredY, (Math.random() - 0.5) * 0.12);
          const warmth = Math.max(0, Math.min(1, (brightness - 28) / 190));
          colors.push(0.64 + warmth * 0.26, 0.62 + warmth * 0.2, 0.56 + warmth * 0.16);
        }
      }

      if (!targets.length) return;
      const count = targets.length / 3;
      const positions = new Float32Array(targets.length);
      const targetArray = new Float32Array(targets);
      const colorArray = new Float32Array(colors);
      for (let i = 0; i < count; i += 1) {
        positions[i * 3] = (Math.random() - 0.5) * 8;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
      }

      geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('aTarget', new THREE.BufferAttribute(targetArray, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
      const material = new THREE.PointsMaterial({
        size: 0.021,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
      });
      points = new THREE.Points(geometry, material);
      group.add(points);
      ready = true;
    };

    const image = new Image();
    image.onload = () => {
      if (!disposed) {
        makeParticles(image);
        if (reducedMotion && ready) renderer.render(scene, camera);
      }
    };
    image.onerror = () => {
      host.dataset.fallback = 'true';
    };
    image.src = PORTRAIT_SRC;

    const resize = () => {
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width < 520 ? 8.1 : 7.4;
      camera.updateProjectionMatrix();
    };
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    observer?.observe(host);
    window.addEventListener('resize', resize, { passive: true });
    resize();

    const onPointerMove = (event) => {
      const rect = host.getBoundingClientRect();
      pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 0.28;
      pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 0.2;
    };
    host.addEventListener('pointermove', onPointerMove, { passive: true });
    host.addEventListener('pointerleave', () => {
      pointer.tx = 0;
      pointer.ty = 0;
    });

    const render = () => {
      if (disposed) return;
      const elapsed = clock.getElapsedTime();
      if (ready && geometry) {
        const positions = geometry.attributes.position.array;
        const targets = geometry.attributes.aTarget.array;
        const ease = reducedMotion ? 0.08 : 0.027;
        for (let i = 0; i < positions.length; i += 3) {
          const drift = reducedMotion ? 0 : Math.sin(elapsed * 0.42 + i * 0.013) * 0.012;
          positions[i] += (targets[i] - positions[i]) * ease;
          positions[i + 1] += (targets[i + 1] + drift - positions[i + 1]) * ease;
          positions[i + 2] += (targets[i + 2] - positions[i + 2]) * ease;
        }
        geometry.attributes.position.needsUpdate = true;
        pointer.x += (pointer.tx - pointer.x) * 0.035;
        pointer.y += (pointer.ty - pointer.y) * 0.035;
        group.rotation.y = pointer.x + (reducedMotion ? 0 : Math.sin(elapsed * 0.22) * 0.025);
        group.rotation.x = pointer.y;
      }
      renderer.render(scene, camera);
      if (!reducedMotion) frame = requestAnimationFrame(render);
    };

    render();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      host.removeEventListener('pointermove', onPointerMove);
      geometry?.dispose();
      points?.material?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="particle-face-scene" ref={hostRef} aria-label="A portrait of Pranav forming from thousands of particles" role="img">
    <div className="scene-fallback" aria-hidden="true" />
    <span className="scene-coordinate scene-coordinate-top">FIG. 01 <i>— IDENTITY STUDY</i></span>
    <span className="scene-coordinate scene-coordinate-bottom">PARTICLE FIELD / LIVE RENDER</span>
  </div>;
}
