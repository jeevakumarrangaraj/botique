import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type SilkMood = 'cobalt' | 'emerald' | 'bronze';

interface ThreeSilkCanvasProps {
  mood?: SilkMood;
  variant?: 'splash' | 'ambient';
  className?: string;
}

const MOOD_COLORS: Record<SilkMood, number> = {
  cobalt: 0xc9962e,
  emerald: 0xd4a43b,
  bronze: 0xb8862a,
};

// Pre-allocated math helpers outside animation loop (zero GC)
const _dummy = new THREE.Object3D();
const _targetColor = new THREE.Color();

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Lightweight, instant-mount Three.js 3D Atelier Sculpture.
 * Defers initialization by one animation frame so the Yashika Boutique logo
 * paints immediately at 0ms with zero blocking. Skips heavy PMREM scene baking
 * for fast startup across mobile, desktop, and software WebGL.
 */
export const ThreeSilkCanvas: React.FC<ThreeSilkCanvasProps> = ({
  mood = 'cobalt',
  variant = 'splash',
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const moodRef = useRef<SilkMood>(mood);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let frameId = 0;
    let cleanup: (() => void) | null = null;

    // Defer WebGL setup by 1 frame so first paint (logo) is instantaneous
    const startTimer = requestAnimationFrame(() => {
      if (disposed || !container) return;

      const isSoftwareGl = detectSoftwareGl();
      const isSplash = variant === 'splash';
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const scene = new THREE.Scene();
      const baseZ = isSplash ? 10.6 : 12.6;
      const computeResponsiveFit = (w: number, h: number) => {
        const aspect = w / Math.max(1, h);
        if (aspect < 1) {
          return {
            z: baseZ / Math.max(0.72, Math.sqrt(aspect)),
            scale: Math.max(0.51, Math.min(0.95, aspect * 1.12)),
          };
        }
        return { z: baseZ, scale: 1 };
      };
      const initialFit = computeResponsiveFit(width, height);
      let targetLayoutScale = initialFit.scale;

      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
      camera.position.set(0, 0, initialFit.z);

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = isSplash ? 1.18 : 1.05;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      container.appendChild(renderer.domElement);

      // Fast, rich 3-point jewelry lighting (no slow synchronous PMREM bake)
      const hemiLight = new THREE.HemisphereLight(
        isSplash ? 0xfffaf0 : 0xd9e8e3,
        isSplash ? 0xd9c5a0 : 0x0e1c1a,
        isSplash ? 1.65 : 1.1
      );
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff1cf, isSplash ? 2.8 : 2.1);
      keyLight.position.set(6, 7, 9);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(isSplash ? 0x2b6cb0 : 0x3b82f6, 1.55);
      rimLight.position.set(-7, -3, 6);
      scene.add(rimLight);

      const rubyFill = new THREE.DirectionalLight(0x9b1c4f, isSplash ? 0.7 : 0.45);
      rubyFill.position.set(4, -6, 4);
      scene.add(rubyFill);

      const sculpture = new THREE.Group();
      scene.add(sculpture);

      // Lightweight metallic & jewel materials
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xd9a83c,
        metalness: 0.78,
        roughness: 0.24,
        emissive: 0x3c2a06,
        emissiveIntensity: 0.22,
      });
      const warmBronzeMat = new THREE.MeshStandardMaterial({
        color: 0xb8862a,
        metalness: 0.72,
        roughness: 0.34,
        emissive: 0x2b1d05,
        emissiveIntensity: 0.18,
      });
      const champagneMat = new THREE.MeshStandardMaterial({
        color: 0xe6c97a,
        metalness: 0.65,
        roughness: 0.3,
        transparent: true,
        opacity: isSplash ? 0.65 : 0.32,
      });

      const gemSapphire = new THREE.MeshStandardMaterial({
        color: 0x0e4696,
        roughness: 0.15,
        metalness: 0.45,
        emissive: 0x06204f,
        emissiveIntensity: 0.35,
      });
      const gemEmerald = new THREE.MeshStandardMaterial({
        color: 0x0a7c66,
        roughness: 0.16,
        metalness: 0.4,
        emissive: 0x04332a,
        emissiveIntensity: 0.3,
      });
      const gemRuby = new THREE.MeshStandardMaterial({
        color: 0x9b1548,
        roughness: 0.16,
        metalness: 0.4,
        emissive: 0x3d081d,
        emissiveIntensity: 0.3,
      });

      // Lower-segment fast concentric zari astrolabe rings
      const r1 = isSplash ? 3.25 : 4.6;
      const r2 = isSplash ? 3.92 : 3.7;
      const r3 = isSplash ? 4.65 : 5.4;

      const ring1Geo = new THREE.TorusGeometry(r1, isSplash ? 0.03 : 0.022, 10, 68);
      const ring1 = new THREE.Mesh(ring1Geo, goldMat);
      ring1.rotation.set(0.42, -0.22, 0.12);
      ring1.position.z = -1.2;
      sculpture.add(ring1);

      const ring2Geo = new THREE.TorusGeometry(r2, isSplash ? 0.02 : 0.016, 8, 64);
      const ring2 = new THREE.Mesh(ring2Geo, warmBronzeMat);
      ring2.rotation.set(-0.55, 0.38, -0.18);
      ring2.position.z = -1.8;
      sculpture.add(ring2);

      const ring3Geo = new THREE.TorusGeometry(r3, isSplash ? 0.014 : 0.012, 8, 64);
      const ring3 = new THREE.Mesh(ring3Geo, champagneMat);
      ring3.rotation.set(0.18, 0.25, 0.4);
      ring3.position.z = -2.4;
      sculpture.add(ring3);

      // Mounted jewel cabochons
      const gemGeo = new THREE.OctahedronGeometry(isSplash ? 0.095 : 0.068, 0);
      const beadGeo = new THREE.OctahedronGeometry(isSplash ? 0.048 : 0.034, 1);
      const gemMats = [gemSapphire, gemEmerald, gemRuby];

      const gemCount = 8;
      for (let i = 0; i < gemCount; i++) {
        const a = (i / gemCount) * Math.PI * 2;
        const isGem = i % 2 === 0;
        const mesh = new THREE.Mesh(
          isGem ? gemGeo : beadGeo,
          isGem ? gemMats[(i / 2) % gemMats.length] : goldMat
        );
        mesh.position.set(Math.cos(a) * r1, Math.sin(a) * r1, 0);
        mesh.rotation.set(a, a * 0.5, 0);
        ring1.add(mesh);
      }

      // Instanced floating silk & zari motes
      const moteCount = isSplash ? 52 : 34;
      const moteGeo = new THREE.OctahedronGeometry(isSplash ? 0.056 : 0.05, 0);
      const moteMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.65,
        roughness: 0.22,
      });
      const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
      const moteSeeds = new Float32Array(moteCount * 4);
      const palette = [0xd4a43b, 0x1f55a8, 0x0e7a5f, 0x9b1548, 0xe8cf86];

      for (let i = 0; i < moteCount; i++) {
        const angle = (i / moteCount) * Math.PI * 2 + Math.random() * 0.5;
        const rad = 2.4 + Math.random() * 4.8;
        moteSeeds[i * 4 + 0] = Math.cos(angle) * rad;
        moteSeeds[i * 4 + 1] = Math.sin(angle) * (rad * 0.64);
        moteSeeds[i * 4 + 2] = (Math.random() - 0.5) * 4.4 - 1.2;
        moteSeeds[i * 4 + 3] = 0.55 + Math.random() * 0.85;
        _targetColor.setHex(palette[i % palette.length]);
        motes.setColorAt(i, _targetColor);
      }
      motes.frustumCulled = false;
      sculpture.add(motes);

      const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
      const onPointerMove = (e: PointerEvent) => {
        pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });

      const onResize = () => {
        if (!container) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const fit = computeResponsiveFit(w, h);
        targetLayoutScale = fit.scale;
        camera.aspect = w / h;
        camera.position.z = fit.z;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      const startMs = performance.now();
      let lastMs = startMs;

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush?.();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync?.(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter?.(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (sync && state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync?.(sync);
            frameId = window.setTimeout(cb, 85);
          }
        };
        frameId = window.setTimeout(poll, 6);
      }

      function tick() {
        if (disposed) return;
        const nowMs = performance.now();
        const dt = Math.min((nowMs - lastMs) / 1000, 0.05);
        lastMs = nowMs;
        const t = (nowMs - startMs) / 1000;

        pointer.x = THREE.MathUtils.damp(pointer.x, pointer.tx, 3.6, dt);
        pointer.y = THREE.MathUtils.damp(pointer.y, pointer.ty, 3.6, dt);

        const easeIn = Math.min(1, t / 0.85);
        const introFactor = isSplash ? 0.9 + 0.1 * (1 - Math.pow(1 - easeIn, 3)) : 1;
        sculpture.scale.setScalar(targetLayoutScale * introFactor);

        sculpture.rotation.y = pointer.x * 0.24 + Math.sin(t * 0.42) * 0.09;
        sculpture.rotation.x = pointer.y * 0.15;

        _targetColor.setHex(MOOD_COLORS[moodRef.current]);
        goldMat.color.lerp(_targetColor, Math.min(1, dt * 2.5));

        ring1.rotation.z = t * 0.28;
        ring1.rotation.x = 0.42 + Math.sin(t * 0.5) * 0.12;
        ring2.rotation.z = -t * 0.2;
        ring2.rotation.y = 0.38 + Math.cos(t * 0.42) * 0.15;
        ring3.rotation.z = t * 0.12;

        for (let i = 0; i < moteCount; i++) {
          const bx = moteSeeds[i * 4 + 0];
          const by = moteSeeds[i * 4 + 1];
          const bz = moteSeeds[i * 4 + 2];
          const sc = moteSeeds[i * 4 + 3];
          const orbit = t * 0.22;
          const rx = bx * Math.cos(orbit * 0.35) - by * Math.sin(orbit * 0.35);
          const ry = bx * Math.sin(orbit * 0.35) + by * Math.cos(orbit * 0.35);

          _dummy.position.set(
            rx + Math.sin(t * 0.6 + sc * 5) * 0.25,
            ry + Math.cos(t * 0.55 + sc * 3) * 0.22,
            bz
          );
          _dummy.rotation.set(t * 0.85 + sc, t * 0.65 + sc, 0);
          _dummy.scale.setScalar(sc * (0.75 + Math.sin(t * 1.8 + i) * 0.25));
          _dummy.updateMatrix();
          motes.setMatrixAt(i, _dummy.matrix);
        }
        motes.instanceMatrix.needsUpdate = true;

        renderer.render(scene, camera);

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      }

      tick();

      cleanup = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        ring1Geo.dispose();
        ring2Geo.dispose();
        ring3Geo.dispose();
        gemGeo.dispose();
        beadGeo.dispose();
        moteGeo.dispose();
        goldMat.dispose();
        warmBronzeMat.dispose();
        champagneMat.dispose();
        gemSapphire.dispose();
        gemEmerald.dispose();
        gemRuby.dispose();
        moteMat.dispose();
        renderer.dispose();
        if (renderer.domElement.parentElement === container) {
          container.removeChild(renderer.domElement);
        }
      };
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(startTimer);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      cleanup?.();
    };
  }, [variant]);

  return (
    <div
      ref={mountRef}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
};
