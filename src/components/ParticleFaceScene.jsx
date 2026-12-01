import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const PORTRAIT_SRC = '/portrait-reference.jpg.b64';

export default function ParticleFaceScene({ light = false }) {
  const hostRef = useRef(null);
  const lightRef = useRef(light);
  useEffect(() => { lightRef.current = light; }, [light]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 7.8);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      host.dataset.fallback = 'true';
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const portrait = new THREE.Group();
    scene.add(portrait);
    const clock = new THREE.Clock();
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false };
    let geometry;
    let points;
    let frame = 0;
    let disposed = false;
    let ready = false;

    const buildPortrait = (image) => {
      const width = 180;
      const height = 216;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) return;

      const scale = Math.min(width / image.width, height / image.height);
      const drawWidth = image.width * scale;
      const drawHeight = image.height * scale;
      context.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
      const pixels = context.getImageData(0, 0, width, height).data;
      // Estimate the source background from four small corner patches. Only
      // discard pixels that closely match that sampled background; this keeps
      // dark hair, eyebrows and suit detail from being mistaken for empty space.
      const cornerSamples = [[2, 2], [width - 3, 2], [2, height - 3], [width - 3, height - 3]];
      const background = [0, 0, 0];
      cornerSamples.forEach(([cx, cy]) => {
        const index = (cy * width + cx) * 4;
        background[0] += pixels[index] / 255;
        background[1] += pixels[index + 1] / 255;
        background[2] += pixels[index + 2] / 255;
      });
      background.forEach((value, index) => { background[index] = value / cornerSamples.length; });
      const backgroundLuminance = background[0] * 0.2126 + background[1] * 0.7152 + background[2] * 0.0722;
      const positions = [];
      const targets = [];
      const colors = [];
      const sizes = [];
      const luminances = [];
      const hover = [];

      for (let y = 0; y < height; y += 2) {
        for (let x = 0; x < width; x += 2) {
          const index = (y * width + x) * 4;
          const alpha = pixels[index + 3] / 255;
          const r = pixels[index] / 255;
          const g = pixels[index + 1] / 255;
          const b = pixels[index + 2] / 255;
          const luminance = (r * 0.2126 + g * 0.7152 + b * 0.0722);
          if (alpha < 0.08) continue;
          if (lightRef.current) {
            const backgroundDistance = Math.sqrt(
              (r - background[0]) ** 2 +
              (g - background[1]) ** 2 +
              (b - background[2]) ** 2
            );
            const backgroundToneMatch = Math.abs(luminance - backgroundLuminance) < 0.045;
            if (backgroundDistance < 0.065 && backgroundToneMatch) continue;
          }

          const nx = x / width - 0.5;
          const ny = 0.5 - y / height;
          const depth = (luminance - 0.28) * 0.95 + (Math.random() - 0.5) * 0.16;
          const targetX = nx * 3.45;
          const targetY = ny * 4.15;
          const targetZ = depth + (Math.random() - 0.5) * 0.1;

          targets.push(targetX, targetY, targetZ);
          positions.push(targetX, targetY, targetZ); // Start as the complete, correctly formed portrait.

          const warm = Math.min(1, Math.max(0, luminance * 1.35));
          const detail = 0.24 + warm * 0.76;
          colors.push(detail * (0.82 + warm * 0.18), detail * (0.72 + warm * 0.16), detail * (0.55 + warm * 0.12));
          sizes.push(0.65 + Math.random() * 0.8);
          luminances.push(luminance);
          hover.push(0);
        }
      }

      if (!targets.length) return;
      geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('aTarget', new THREE.Float32BufferAttribute(targets, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
      geometry.setAttribute('aLuminance', new THREE.Float32BufferAttribute(luminances, 1));
      geometry.setAttribute('aHover', new THREE.Float32BufferAttribute(hover, 1));

      const material = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        vertexColors: true,
        uniforms: { uPixelRatio: { value: renderer.getPixelRatio() }, uTime: { value: 0 }, uLightMode: { value: lightRef.current ? 1 : 0 } },
        vertexShader: `
          attribute vec3 aTarget;
          attribute float aSize;
          attribute float aLuminance;
          attribute float aHover;
          uniform float uPixelRatio;
          uniform float uTime;
          uniform float uLightMode;
          varying vec3 vColor;
          varying float vAlpha;
          varying float vHover;
          void main() {
            vec3 ink = vec3(31.0, 28.0, 24.0) / 255.0;
            vec3 bronze = vec3(140.0, 122.0, 91.0) / 255.0;
            vColor = mix(mix(color, ink, uLightMode), bronze, aHover * uLightMode);
            float lightDetail = 1.0 - aLuminance;
            float lightSize = mix(0.16, 1.0, smoothstep(0.12, 0.82, lightDetail));
            float lightAlpha = mix(0.05, 0.95, smoothstep(0.08, 0.86, lightDetail));
            vec3 p = position;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            float sizeFactor = mix(1.0, lightSize, uLightMode);
            gl_PointSize = clamp(aSize * sizeFactor * uPixelRatio * (2.0 + 13.0 / -mv.z), 0.35, 5.0 * uPixelRatio);
            vAlpha = smoothstep(1.0, 7.5, -mv.z) * mix(0.92, lightAlpha, uLightMode);
            vHover = aHover;
          }`,
        fragmentShader: `
          varying vec3 vColor;
          varying float vAlpha;
          varying float vHover;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float glow = 1.0 - smoothstep(0.12, 0.5, d);
            float core = 1.0 - smoothstep(0.0, 0.16, d);
            if (glow < 0.02) discard;
            gl_FragColor = vec4(vColor * (0.78 + core * 0.55), glow * vAlpha);
          }`
      });
      points = new THREE.Points(geometry, material);
      portrait.add(points);
      ready = true;
    };

    const image = new Image();
    image.onload = () => {
      if (!disposed) {
        buildPortrait(image);
        if (reducedMotion && ready) {
          geometry.attributes.position.array.set(geometry.attributes.aTarget.array);
          geometry.attributes.position.needsUpdate = true;
        geometry.attributes.aHover.needsUpdate = true;
          renderer.render(scene, camera);
        }
      }
    };
    image.onerror = () => { host.dataset.fallback = 'true'; };
    fetch(PORTRAIT_SRC).then((response) => { if (!response.ok) throw new Error('Portrait asset unavailable'); return response.text(); }).then((encoded) => { if (!disposed) image.src = `data:image/jpeg;base64,${encoded.trim()}`; }).catch(() => { host.dataset.fallback = 'true'; });

    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 620 ? 8.8 : 7.8;
      portrait.position.x = w < 720 ? 0 : 0.62;
      portrait.position.y = w < 720 ? 0.2 : 0;
      camera.updateProjectionMatrix();
    };
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    observer?.observe(host);
    window.addEventListener('resize', resize, { passive: true });
    resize();

    const updatePointer = (clientX, clientY) => {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.active = true;
      pointer.tx = ((clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = -((clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerMove = (event) => updatePointer(event.clientX, event.clientY);
    const onPointerDown = (event) => updatePointer(event.clientX, event.clientY);
    const onTouchStart = (event) => {
      const touch = event.touches?.[0];
      if (touch) updatePointer(touch.clientX, touch.clientY);
    };
    const onTouchMove = (event) => {
      const touch = event.touches?.[0];
      if (touch) updatePointer(touch.clientX, touch.clientY);
    };
    const onPointerRelease = () => {
      // Let the render loop ease the point cloud back to its undisturbed portrait.
      pointer.active = false;
      pointer.tx = 0;
      pointer.ty = 0;
    };
    host.addEventListener('pointermove', onPointerMove, { passive: true });
    host.addEventListener('pointerdown', onPointerDown, { passive: true });
    host.addEventListener('mousemove', onPointerMove, { passive: true });
    host.addEventListener('pointerup', onPointerRelease, { passive: true });
    host.addEventListener('pointercancel', onPointerRelease, { passive: true });
    host.addEventListener('pointerleave', onPointerRelease, { passive: true });
    host.addEventListener('touchstart', onTouchStart, { passive: true });
    host.addEventListener('touchmove', onTouchMove, { passive: true });
    host.addEventListener('touchend', onPointerRelease, { passive: true });
    host.addEventListener('touchcancel', onPointerRelease, { passive: true });

    const render = () => {
      if (disposed) return;
      const elapsed = clock.getElapsedTime();
      if (ready && geometry) {
        const positions = geometry.attributes.position.array;
        const targets = geometry.attributes.aTarget.array;
        const hover = geometry.attributes.aHover.array;
        const ease = reducedMotion ? 1 : 0.12;
        pointer.x += (pointer.tx - pointer.x) * 0.075;
        pointer.y += (pointer.ty - pointer.y) * 0.075;
        for (let i = 0; i < positions.length; i += 3) {
          const wave = reducedMotion ? 0 : Math.sin(elapsed * 0.45 + i * 0.017) * 0.012;
          const dx = targets[i] - pointer.x * 1.72;
          const dy = targets[i + 1] - pointer.y * 2.05;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const interaction = pointer.active && !reducedMotion ? 1 : 0;
          // Keep the portrait's source shape dominant. Pointer motion adds only a
          // tiny local shimmer; it must never push a visible hole into the face.
          const touchRadius = window.matchMedia('(max-width: 767px)').matches ? 1.02 : 0.78;
          const influence = interaction ? Math.max(0, 1 - distance / touchRadius) : 0;
          const force = influence * influence * 0.145;
          hover[i / 3] += (influence - hover[i / 3]) * 0.16;
          const targetX = targets[i] + (distance > 0.001 ? dx / distance : 0) * force;
          const targetY = targets[i + 1] + (distance > 0.001 ? dy / distance : 0) * force + wave;
          const targetZ = targets[i + 2] + influence * 0.028;
          positions[i] += (targetX - positions[i]) * ease;
          positions[i + 1] += (targetY - positions[i + 1]) * ease;
          positions[i + 2] += (targetZ - positions[i + 2]) * ease;
        }
        geometry.attributes.position.needsUpdate = true;
        points.material.uniforms.uTime.value = elapsed;
        points.material.uniforms.uLightMode.value = lightRef.current ? 1 : 0;
        portrait.rotation.y = (pointer.active ? pointer.x * 0.045 : 0) + (reducedMotion ? 0 : Math.sin(elapsed * 0.2) * 0.008);
        portrait.rotation.x = pointer.active ? pointer.y * 0.025 : 0;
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
      host.removeEventListener('pointerdown', onPointerDown);
      host.removeEventListener('mousemove', onPointerMove);
      host.removeEventListener('pointerup', onPointerRelease);
      host.removeEventListener('pointercancel', onPointerRelease);
      host.removeEventListener('pointerleave', onPointerRelease);
      host.removeEventListener('touchstart', onTouchStart);
      host.removeEventListener('touchmove', onTouchMove);
      host.removeEventListener('touchend', onPointerRelease);
      host.removeEventListener('touchcancel', onPointerRelease);
      geometry?.dispose();
      points?.material?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="particle-face-scene" ref={hostRef} aria-label="A three-dimensional portrait of Pranav forming from warm particles" role="img">
    <div className="scene-fallback" aria-hidden="true" />
    <span className="scene-coordinate scene-coordinate-top">ISO 400 <i>— LIVE POINT CLOUD</i></span>
    <span className="scene-coordinate scene-coordinate-bottom">F / 1.2&nbsp;&nbsp; · &nbsp;&nbsp;50MM / IDENTITY STUDY</span>
  </div>;
}
