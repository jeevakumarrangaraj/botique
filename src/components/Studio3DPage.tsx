import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { SareeCategory } from '../types/store';

interface Studio3DPageProps {
  onShopCategory: (category: SareeCategory) => void;
}

type SilhouetteId = 'saree' | 'gown' | 'anarkali' | 'cape';

interface SilhouetteDef {
  id: SilhouetteId;
  label: string;
  subtitle: string;
  category: SareeCategory;
  priceFrom: string;
  yardage: string;
  craftHours: string;
}

interface DyeSwatch {
  id: string;
  label: string;
  hex: string;
  accentHex: string;
  weaveNote: string;
}

const SILHOUETTES: SilhouetteDef[] = [
  {
    id: 'saree',
    label: 'Saree Drape',
    subtitle: 'Handloom column with sweeping diagonal zari pallu',
    category: 'Kanjeevaram',
    priceFrom: '₹14,200',
    yardage: '6.2 m + 1.0 m blouse',
    craftHours: '28 loom days',
  },
  {
    id: 'gown',
    label: 'Evening Gown',
    subtitle: 'Sculpted sweetheart bodice with sweeping A-line flare',
    category: 'Gowns',
    priceFrom: '₹28,500',
    yardage: '5.5 m mulberry silk',
    craftHours: '18 couture days',
  },
  {
    id: 'anarkali',
    label: 'Anarkali Frock',
    subtitle: '24-kali fluted festive flare with gota patti hem',
    category: 'Frocks',
    priceFrom: '₹24,600',
    yardage: '4.8 m + organza dupatta',
    craftHours: '21 artisan days',
  },
  {
    id: 'cape',
    label: 'Cape Fusion',
    subtitle: 'Architectural shoulder cape over sleek modern drape',
    category: 'Modern',
    priceFrom: '₹13,800',
    yardage: '3.4 m fluid crepe',
    craftHours: '12 studio days',
  },
];

const DYE_SWATCHES: DyeSwatch[] = [
  {
    id: 'cobalt',
    label: 'Royal Cobalt',
    hex: '#1F55A8',
    accentHex: '#E2B85A',
    weaveNote: 'Signature peacock-neck indigo bath',
  },
  {
    id: 'emerald',
    label: 'Katan Emerald',
    hex: '#0E7A5F',
    accentHex: '#E5BF6A',
    weaveNote: 'Deep Banarasi botanical green dye',
  },
  {
    id: 'vermilion',
    label: 'Bridal Vermilion',
    hex: '#8E191B',
    accentHex: '#E6C275',
    weaveNote: 'Heirloom sindoor ceremonial lacquer',
  },
  {
    id: 'teal',
    label: 'Peacock Teal',
    hex: '#0A5E72',
    accentHex: '#DFB660',
    weaveNote: 'Iridescent lagoon silk satin wash',
  },
  {
    id: 'bronze',
    label: 'Antique Bronze',
    hex: '#9A6D22',
    accentHex: '#F3D899',
    weaveNote: 'Burnished champagne zardozi shimmer',
  },
  {
    id: 'ivory',
    label: 'Pearl Ivory',
    hex: '#DDD4C0',
    accentHex: '#B8862A',
    weaveNote: 'Unbleached Chanderi tissue sheen',
  },
];

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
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

/** Procedural diagonal silk weave + fine zari motif canvas texture (zero external files) */
function createSilkWeaveTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(0, 0, size, size);

    // Fine warp & weft weave lines
    for (let i = 0; i < size; i += 4) {
      ctx.fillStyle = i % 8 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(i, 0, 1, size);
      ctx.fillStyle = i % 8 === 0 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.14)';
      ctx.fillRect(0, i, size, 1);
    }

    // Subtle diamond zari micro-butti motifs
    ctx.fillStyle = 'rgba(255,244,206,0.34)';
    const step = 32;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const ox = (y / step) % 2 === 0 ? x : x + step / 2;
        ctx.beginPath();
        ctx.moveTo(ox, y + 6);
        ctx.lineTo(ox + 4, y + 11);
        ctx.lineTo(ox, y + 16);
        ctx.lineTo(ox - 4, y + 11);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Build radial pleated skirt Lathe/Buffer geometry for couture silhouettes */
function buildPleatedSkirtGeometry(
  profile: [number, number][],
  radialSegs: number,
  pleatCount: number,
  pleatAmpTop: number,
  pleatAmpBottom: number
): THREE.BufferGeometry {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, radialSegs);
  const pos = geo.attributes.position;
  const minY = profile[profile.length - 1][1];
  const maxY = profile[0][1];
  const span = Math.max(0.001, maxY - minY);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = THREE.MathUtils.clamp((maxY - y) / span, 0, 1);
    const angle = Math.atan2(z, x);
    const amp = THREE.MathUtils.lerp(pleatAmpTop, pleatAmpBottom, Math.pow(t, 1.35));
    const ripple = Math.sin(angle * pleatCount) * amp + Math.cos(angle * (pleatCount * 0.5) + t * 1.4) * (amp * 0.25);
    const r = Math.hypot(x, z);
    if (r > 0.001) {
      const nextR = r + ripple;
      pos.setX(i, (x / r) * nextR);
      pos.setZ(i, (z / r) * nextR);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export const Studio3DPage: React.FC<Studio3DPageProps> = ({ onShopCategory }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [silhouette, setSilhouette] = useState<SilhouetteId>('saree');
  const [dye, setDye] = useState<DyeSwatch>(DYE_SWATCHES[0]);
  const [shimmer, setShimmer] = useState<number>(68);
  const [autoSpin, setAutoSpin] = useState<boolean>(true);
  const [webglReady, setWebglReady] = useState<boolean>(false);

  // Refs synced into the Three.js render loop without tearing down the WebGL context
  const stateRef = useRef({
    silhouette: 'saree' as SilhouetteId,
    hex: DYE_SWATCHES[0].hex,
    accentHex: DYE_SWATCHES[0].accentHex,
    shimmer: 0.68,
    autoSpin: true,
    targetYaw: 0.42,
    currentYaw: 0.42,
    targetPitch: 0.06,
    currentPitch: 0.06,
    targetZoom: 7.2,
    currentZoom: 7.2,
    isDragging: false,
    lastX: 0,
    lastY: 0,
  });

  const applyVisualRef = useRef<() => void>(() => {});

  useEffect(() => {
    stateRef.current.silhouette = silhouette;
    stateRef.current.hex = dye.hex;
    stateRef.current.accentHex = dye.accentHex;
    stateRef.current.shimmer = shimmer / 100;
    stateRef.current.autoSpin = autoSpin;
    applyVisualRef.current();
  }, [silhouette, dye, shimmer, autoSpin]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let disposed = false;
    let frameId = 0;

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
    renderer.toneMappingExposure = 1.04;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 560;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Procedural studio reflection map so metallic zari gold gleams richly
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 45);
    camera.position.set(0, 2.0, 7.2);

    // Three-point editorial atelier lighting (soft key so silk reads woven, not plastic)
    const hemi = new THREE.HemisphereLight('#f6f3ea', '#1b2b29', 0.92);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff4de', 1.75);
    keyLight.position.set(3.8, 5.4, 4.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.radius = 4;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#7ec8e3', 1.15);
    rimLight.position.set(-4.2, 3.8, -3.2);
    scene.add(rimLight);

    const goldKick = new THREE.PointLight('#e2b85a', 1.1, 10, 1.6);
    goldKick.position.set(2.2, 1.0, 2.4);
    scene.add(goldKick);

    // Shared procedural weave texture & authentic silk materials
    const weaveTex = createSilkWeaveTexture();

    const fabricMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(stateRef.current.hex),
      map: weaveTex,
      roughness: 0.62,
      metalness: 0.1,
      sheen: 1.0,
      sheenRoughness: 0.48,
      sheenColor: new THREE.Color(stateRef.current.accentHex),
      clearcoat: 0.05,
      clearcoatRoughness: 0.65,
      side: THREE.DoubleSide,
    });

    const zariMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(stateRef.current.accentHex),
      roughness: 0.28,
      metalness: 0.9,
      emissive: new THREE.Color('#4a340b'),
      emissiveIntensity: 0.18,
      side: THREE.DoubleSide,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c89c42'),
      roughness: 0.24,
      metalness: 0.88,
    });

    const darkWalnutMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#27211b'),
      roughness: 0.68,
      metalness: 0.06,
    });

    const plinthMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#162826'),
      roughness: 0.56,
      metalness: 0.2,
    });

    const linenFormMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e3dbcc'),
      roughness: 0.9,
      metalness: 0.0,
    });

    // Helper: create flat sculpted silk cloth ribbon along a 3D curve (replaces round tubes)
    const createFlatRibbon = (
      curve: THREE.CatmullRomCurve3,
      widthHalf: number,
      segments: number,
      mat: THREE.Material,
      normalHint = new THREE.Vector3(0, 0, 1)
    ) => {
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];
      const up = new THREE.Vector3();
      const side = new THREE.Vector3();

      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const p = curve.getPoint(t);
        const tangent = curve.getTangent(t).normalize();
        side.crossVectors(tangent, normalHint);
        if (side.lengthSq() < 0.001) {
          side.set(1, 0, 0);
        } else {
          side.normalize();
        }
        up.copy(side).multiplyScalar(widthHalf * (0.85 + Math.sin(t * Math.PI) * 0.22));
        const wave = Math.sin(t * Math.PI * 5) * 0.015;
        const pL = p.clone().add(up).addScaledVector(normalHint, wave);
        const pR = p.clone().sub(up).addScaledVector(normalHint, -wave);
        positions.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
        uvs.push(0, t * 2, 1, t * 2);
        if (i < segments) {
          const a = i * 2;
          const b = a + 1;
          const c = a + 2;
          const d = a + 3;
          indices.push(a, b, c, b, d, c);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, mat);
    };

    // Helper: create matching wavy zari border hugging the pleated skirt outer edge
    const createPleatedBorderRing = (
      baseR: number,
      y: number,
      pleatCount: number,
      amp: number,
      heightHalf: number
    ) => {
      const segs = 96;
      const positions: number[] = [];
      const indices: number[] = [];
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const r = baseR + Math.sin(a * pleatCount) * amp + 0.012;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        positions.push(x, y + heightHalf, z, x, y - heightHalf, z);
        if (i < segs) {
          const k = i * 2;
          indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, zariMat);
    };

    // Root stage group rotated by user drag / auto-spin
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Circular bevelled studio plinth flush at y = 0
    const plinthBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.36, 1.46, 0.14, 56),
      plinthMat
    );
    plinthBase.position.y = 0.07;
    plinthBase.receiveShadow = true;
    stageGroup.add(plinthBase);

    const plinthRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.38, 0.016, 12, 64),
      brassMat
    );
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.14;
    stageGroup.add(plinthRing);

    const plinthTop = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.24, 0.04, 56),
      darkWalnutMat
    );
    plinthTop.position.y = 0.16;
    stageGroup.add(plinthTop);

    // Brass atelier pole + tailored dress-form collar/neck finial
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.036, 2.75, 16),
      brassMat
    );
    pole.position.y = 1.54;
    stageGroup.add(pole);

    const neckForm = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.001, 2.78),
          new THREE.Vector2(0.18, 2.8),
          new THREE.Vector2(0.11, 2.94),
          new THREE.Vector2(0.075, 3.06),
          new THREE.Vector2(0.078, 3.16),
          new THREE.Vector2(0.001, 3.18),
        ],
        28
      ),
      linenFormMat
    );
    stageGroup.add(neckForm);

    const collarRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.092, 0.014, 10, 36),
      brassMat
    );
    collarRing.rotation.x = Math.PI / 2;
    collarRing.position.y = 2.98;
    stageGroup.add(collarRing);

    const finialCap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), brassMat);
    finialCap.position.y = 3.22;
    stageGroup.add(finialCap);

    // Sculpted couture torso bodice (tapered graceful shoulders instead of bulb)
    const createBodice = (waistR: number, bustR: number, shoulderR: number, yBase: number) => {
      const geo = new THREE.LatheGeometry(
        [
          new THREE.Vector2(waistR, yBase),
          new THREE.Vector2(waistR + 0.03, yBase + 0.16),
          new THREE.Vector2(bustR, yBase + 0.36),
          new THREE.Vector2(bustR * 1.02, yBase + 0.5),
          new THREE.Vector2(shoulderR, yBase + 0.66),
          new THREE.Vector2(shoulderR * 0.62, yBase + 0.74),
          new THREE.Vector2(0.11, yBase + 0.78),
        ],
        40
      );
      geo.scale(1.08, 1.0, 0.78);
      const mesh = new THREE.Mesh(geo, fabricMat);
      mesh.castShadow = true;
      return mesh;
    };

    const createWaistBand = (radius: number, y: number) => {
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.018, 10, 56),
        zariMat
      );
      mesh.rotation.x = Math.PI / 2;
      mesh.scale.set(1.08, 0.78, 1.0);
      mesh.position.y = y;
      return mesh;
    };

    // === SILHOUETTE 1: SAREE DRAPE ===
    const sareeGroup = new THREE.Group();
    sareeGroup.add(createBodice(0.24, 0.34, 0.32, 2.02));
    sareeGroup.add(
      new THREE.Mesh(
        buildPleatedSkirtGeometry(
          [
            [0.25, 2.02],
            [0.36, 1.72],
            [0.41, 1.24],
            [0.45, 0.72],
            [0.5, 0.22],
          ],
          64,
          16,
          0.01,
          0.042
        ),
        fabricMat
      )
    );
    sareeGroup.add(createWaistBand(0.255, 2.02));
    sareeGroup.add(createPleatedBorderRing(0.5, 0.265, 16, 0.042, 0.055));
    sareeGroup.add(createPleatedBorderRing(0.485, 0.35, 16, 0.036, 0.012));

    // Flat sculpted diagonal pleated pallu sash across shoulder and trailing behind
    const palluCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.27, 2.02, 0.19),
      new THREE.Vector3(0.06, 2.34, 0.31),
      new THREE.Vector3(-0.24, 2.68, 0.16),
      new THREE.Vector3(-0.34, 2.62, -0.22),
      new THREE.Vector3(-0.42, 1.98, -0.34),
      new THREE.Vector3(-0.52, 1.22, -0.28),
      new THREE.Vector3(-0.62, 0.68, -0.14),
    ]);
    sareeGroup.add(createFlatRibbon(palluCurve, 0.19, 44, fabricMat, new THREE.Vector3(0.2, 0.1, 1)));
    const palluEdgeCurve = new THREE.CatmullRomCurve3(
      palluCurve.points.map((p) => p.clone().add(new THREE.Vector3(0.11, -0.02, 0.03)))
    );
    sareeGroup.add(createFlatRibbon(palluEdgeCurve, 0.025, 44, zariMat, new THREE.Vector3(0.2, 0.1, 1)));

    // === SILHOUETTE 2: EVENING GOWN ===
    const gownGroup = new THREE.Group();
    gownGroup.add(createBodice(0.23, 0.35, 0.29, 2.06));
    gownGroup.add(
      new THREE.Mesh(
        buildPleatedSkirtGeometry(
          [
            [0.24, 2.06],
            [0.42, 1.66],
            [0.62, 1.12],
            [0.82, 0.58],
            [0.95, 0.2],
          ],
          64,
          12,
          0.014,
          0.062
        ),
        fabricMat
      )
    );
    gownGroup.add(createWaistBand(0.248, 2.06));
    gownGroup.add(createPleatedBorderRing(0.95, 0.235, 12, 0.062, 0.038));

    // Flowing back satin cape train ribbon
    const trainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 2.05, -0.22),
      new THREE.Vector3(0.0, 1.5, -0.52),
      new THREE.Vector3(0.0, 0.78, -0.86),
      new THREE.Vector3(0.0, 0.22, -1.12),
    ]);
    gownGroup.add(createFlatRibbon(trainCurve, 0.34, 32, fabricMat, new THREE.Vector3(0, 0.2, 1)));

    // === SILHOUETTE 3: ANARKALI FROCK ===
    const anarkaliGroup = new THREE.Group();
    anarkaliGroup.add(createBodice(0.24, 0.34, 0.32, 2.1));
    anarkaliGroup.add(
      new THREE.Mesh(
        buildPleatedSkirtGeometry(
          [
            [0.25, 2.1],
            [0.42, 1.72],
            [0.65, 1.24],
            [0.92, 0.68],
            [1.08, 0.23],
          ],
          76,
          24,
          0.016,
          0.072
        ),
        fabricMat
      )
    );
    anarkaliGroup.add(createWaistBand(0.256, 2.1));
    anarkaliGroup.add(createPleatedBorderRing(1.08, 0.265, 24, 0.072, 0.048));
    anarkaliGroup.add(createPleatedBorderRing(0.99, 0.44, 24, 0.056, 0.016));
    anarkaliGroup.add(createPleatedBorderRing(0.86, 0.68, 24, 0.042, 0.012));

    // Delicate flat sheer gold-bordered dupatta draped softly across shoulders
    const dupCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.33, 2.66, 0.02),
      new THREE.Vector3(-0.44, 2.12, 0.24),
      new THREE.Vector3(0.0, 1.78, 0.42),
      new THREE.Vector3(0.44, 2.12, 0.24),
      new THREE.Vector3(0.33, 2.66, 0.02),
    ]);
    anarkaliGroup.add(createFlatRibbon(dupCurve, 0.11, 36, fabricMat, new THREE.Vector3(0, 0.25, 1)));
    const dupEdgeCurve = new THREE.CatmullRomCurve3(
      dupCurve.points.map((p) => p.clone().add(new THREE.Vector3(0, -0.085, 0.02)))
    );
    anarkaliGroup.add(createFlatRibbon(dupEdgeCurve, 0.016, 36, zariMat, new THREE.Vector3(0, 0.25, 1)));

    // === SILHOUETTE 4: CAPE FUSION ===
    const capeGroup = new THREE.Group();
    capeGroup.add(createBodice(0.24, 0.34, 0.32, 2.05));
    capeGroup.add(
      new THREE.Mesh(
        buildPleatedSkirtGeometry(
          [
            [0.24, 2.05],
            [0.37, 1.62],
            [0.41, 1.02],
            [0.51, 0.22],
          ],
          56,
          10,
          0.01,
          0.032
        ),
        fabricMat
      )
    );
    capeGroup.add(createWaistBand(0.248, 2.05));
    capeGroup.add(createPleatedBorderRing(0.51, 0.245, 10, 0.032, 0.028));

    // Architectural twin flat shoulder cape wings
    [-1, 1].forEach((side) => {
      const wingCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.18, 2.74, 0.06),
        new THREE.Vector3(side * 0.44, 2.54, -0.04),
        new THREE.Vector3(side * 0.58, 1.98, -0.14),
        new THREE.Vector3(side * 0.52, 1.24, -0.22),
      ]);
      capeGroup.add(createFlatRibbon(wingCurve, 0.16, 28, fabricMat, new THREE.Vector3(0, 0, 1)));
      const edgeCurve = new THREE.CatmullRomCurve3(
        wingCurve.points.map((p) => p.clone().add(new THREE.Vector3(side * 0.12, 0, 0.01)))
      );
      capeGroup.add(createFlatRibbon(edgeCurve, 0.018, 28, zariMat, new THREE.Vector3(0, 0, 1)));
    });

    const silhouettesMap: Record<SilhouetteId, THREE.Group> = {
      saree: sareeGroup,
      gown: gownGroup,
      anarkali: anarkaliGroup,
      cape: capeGroup,
    };

    Object.values(silhouettesMap).forEach((g) => stageGroup.add(g));

    // Subtle floating gold dust ring around the mannequin
    const dustCount = 48;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const a = (i / dustCount) * Math.PI * 2;
      const r = 1.65 + Math.sin(i * 3.1) * 0.35;
      dustPositions[i * 3] = Math.cos(a) * r;
      dustPositions[i * 3 + 1] = 0.45 + ((i * 0.29) % 2.8);
      dustPositions[i * 3 + 2] = Math.sin(a) * r;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: new THREE.Color('#e2b85a'),
      size: 0.04,
      transparent: true,
      opacity: 0.6,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    stageGroup.add(dustPoints);

    // Sync React state into live Three.js materials & visible silhouette
    const applyVisuals = () => {
      const s = stateRef.current;
      fabricMat.color.set(s.hex);
      fabricMat.sheenColor.set(s.accentHex);
      fabricMat.metalness = 0.04 + s.shimmer * 0.2;
      fabricMat.roughness = 0.72 - s.shimmer * 0.28;
      fabricMat.clearcoat = 0.02 + s.shimmer * 0.14;

      zariMat.color.set(s.accentHex);
      zariMat.emissiveIntensity = 0.08 + s.shimmer * 0.36;
      dustMat.opacity = 0.25 + s.shimmer * 0.55;

      (Object.keys(silhouettesMap) as SilhouetteId[]).forEach((id) => {
        silhouettesMap[id].visible = id === s.silhouette;
      });
    };
    applyVisualRef.current = applyVisuals;
    applyVisuals();
    setWebglReady(true);

    // Resize handling
    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // Pointer drag orbit + wheel zoom
    const canvasEl = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      stateRef.current.isDragging = true;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      canvasEl.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!stateRef.current.isDragging) return;
      const dx = e.clientX - stateRef.current.lastX;
      const dy = e.clientY - stateRef.current.lastY;
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastY = e.clientY;
      stateRef.current.targetYaw += dx * 0.011;
      stateRef.current.targetPitch = THREE.MathUtils.clamp(
        stateRef.current.targetPitch + dy * 0.006,
        -0.28,
        0.38
      );
    };
    const onPointerUp = () => {
      stateRef.current.isDragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      stateRef.current.targetZoom = THREE.MathUtils.clamp(
        stateRef.current.targetZoom + e.deltaY * 0.003,
        5.2,
        9.4
      );
    };

    canvasEl.addEventListener('pointerdown', onPointerDown);
    canvasEl.addEventListener('pointermove', onPointerMove);
    canvasEl.addEventListener('pointerup', onPointerUp);
    canvasEl.addEventListener('pointercancel', onPointerUp);
    canvasEl.addEventListener('wheel', onWheel, { passive: false });

    // Software-safe pacing loop using performance.now() (no deprecated THREE.Clock)
    let lastTime = performance.now();
    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 85);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 8);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      if (s.autoSpin && !s.isDragging) {
        s.targetYaw += dt * 0.36;
      }
      s.currentYaw += (s.targetYaw - s.currentYaw) * Math.min(1, dt * 8);
      s.currentPitch += (s.targetPitch - s.currentPitch) * Math.min(1, dt * 8);
      s.currentZoom += (s.targetZoom - s.currentZoom) * Math.min(1, dt * 8);

      stageGroup.rotation.y = s.currentYaw;
      stageGroup.rotation.x = s.currentPitch * 0.4;
      dustPoints.rotation.y = -now * 0.00018;

      camera.position.z = s.currentZoom;
      camera.position.y = 1.9 + s.currentPitch * 1.1;
      camera.lookAt(0, 1.66, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.clearTimeout(frameId);
      cancelAnimationFrame(frameId);
      ro.disconnect();
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('pointermove', onPointerMove);
      canvasEl.removeEventListener('pointerup', onPointerUp);
      canvasEl.removeEventListener('pointercancel', onPointerUp);
      canvasEl.removeEventListener('wheel', onWheel);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
      fabricMat.dispose();
      zariMat.dispose();
      brassMat.dispose();
      darkWalnutMat.dispose();
      plinthMat.dispose();
      linenFormMat.dispose();
      dustMat.dispose();
      weaveTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentDef =
    SILHOUETTES.find((s) => s.id === silhouette) || SILHOUETTES[0];

  const handleResetView = () => {
    stateRef.current.targetYaw = 0.42;
    stateRef.current.targetPitch = 0.06;
    stateRef.current.targetZoom = 7.2;
  };

  return (
    <main className="min-h-[88vh] bg-[#0F1D1C] text-[#F3F0E7] py-10 sm:py-14 px-4 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1320px]">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-8 border-b border-white/10">
          <div>
            <p className="font-mono-label text-[10px] text-[#E2B85A] mb-2">
              Interactive 3D Atelier · Live Drape Customizer
            </p>
            <h1
              className="font-serif-display font-normal leading-[0.95] text-[#F3F0E7]"
              style={{ fontSize: 'clamp(38px, 4.8vw, 66px)' }}
            >
              3D Couture &amp; Fabric Studio
            </h1>
          </div>
          <p className="text-[14px] leading-[1.6] text-[#F3F0E7]/70 max-w-[40ch]">
            Drag directly across the dress form to inspect pleats, zari trims,
            and silhouette drape in full 360° before choosing your weave.
          </p>
        </div>

        {/* Main Studio Grid */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 items-start">
          {/* Left: Live WebGL 3D Stage (solid radial surface, no backdrop-blur over WebGL) */}
          <div className="relative rounded-[26px] border border-white/12 overflow-hidden bg-[radial-gradient(60%_65%_at_50%_42%,#21403D_0%,#122321_58%,#0B1615_100%)] shadow-[0_32px_80px_rgba(0,0,0,0.45)]">
            <div
              ref={mountRef}
              className="w-full h-[340px] sm:h-[580px] cursor-grab active:cursor-grabbing touch-none"
              aria-label="Interactive 3D couture mannequin — drag to rotate"
              data-testid="studio-3d-canvas"
            />

            {!webglReady && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <p className="font-mono-label text-[10px] text-[#E2B85A]">
                  Draping 3D atelier form…
                </p>
              </div>
            )}

            {/* Top subtle info label (solid rgba, zero backdrop-blur) */}
            <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
              <div className="rounded-full bg-[#0F1D1C]/88 border border-white/15 px-3.5 py-1.5 font-mono-label text-[9px] text-[#E2B85A]">
                {currentDef.label} · {dye.label}
              </div>
              <div className="rounded-full bg-[#0F1D1C]/88 border border-white/15 px-3 py-1.5 font-mono-label text-[9px] text-[#F3F0E7]/75 hidden sm:block">
                Drag to rotate · Scroll to zoom
              </div>
            </div>

            {/* Bottom Stage Controls */}
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoSpin((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0F1D1C]/92 border border-white/18 hover:border-[#E2B85A] px-3.5 py-2 font-mono-label text-[9px] text-[#F3F0E7] cursor-pointer transition-colors"
                >
                  {autoSpin ? (
                    <>
                      <Pause className="w-3 h-3" />
                      <span>Pause spin</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3" />
                      <span>Auto spin</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleResetView}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0F1D1C]/92 border border-white/18 hover:border-[#E2B85A] px-3.5 py-2 font-mono-label text-[9px] text-[#F3F0E7]/85 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset view</span>
                </button>
              </div>
              <span className="font-mono-label text-[9px] text-[#F3F0E7]/55 tabular-nums hidden sm:inline">
                Zari {shimmer}%
              </span>
            </div>
          </div>

          {/* Right: Atelier Control Console */}
          <div className="rounded-[24px] border border-white/12 bg-[#142523] p-5 sm:p-7 space-y-6 sm:space-y-7">
            {/* 1. Silhouette Selector */}
            <div>
              <p className="font-mono-label text-[9.5px] text-[#E2B85A] mb-3">
                01 · Choose Silhouette
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {SILHOUETTES.map((item) => {
                  const active = silhouette === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSilhouette(item.id)}
                      className={`text-left rounded-2xl border p-3.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-[#E2B85A] border-[#E2B85A] text-[#10201F] shadow-md'
                          : 'bg-[#0F1D1C] border-white/12 text-[#F3F0E7] hover:border-white/30'
                      }`}
                    >
                      <p className="font-serif-display text-[21px] leading-tight">
                        {item.label}
                      </p>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          active ? 'text-[#10201F]/75' : 'text-[#F3F0E7]/55'
                        }`}
                      >
                        From {item.priceFrom}
                      </p>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-[12.5px] text-[#F3F0E7]/70 leading-relaxed">
                {currentDef.subtitle}
              </p>
            </div>

            {/* 2. Fabric Dye Swatches */}
            <div className="pt-5 border-t border-white/10">
              <div className="flex items-center justify-between mb-3">
                <p className="font-mono-label text-[9.5px] text-[#E2B85A]">
                  02 · Silk Dye Bath
                </p>
                <span className="text-[12px] text-[#F3F0E7]/85">{dye.label}</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {DYE_SWATCHES.map((swatch) => {
                  const active = dye.id === swatch.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => setDye(swatch)}
                      className={`flex items-center gap-2 rounded-full border px-2.5 py-2 cursor-pointer transition-all ${
                        active
                          ? 'border-[#E2B85A] bg-white/12'
                          : 'border-white/12 bg-[#0F1D1C] hover:border-white/30'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full shrink-0 border border-white/25"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span className="text-[11px] text-[#F3F0E7] truncate">
                        {swatch.label.split(' ')[1] || swatch.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11.5px] text-[#F3F0E7]/55">{dye.weaveNote}</p>
            </div>

            {/* 3. Zari Shimmer Slider */}
            <div className="pt-5 border-t border-white/10">
              <div className="flex items-center justify-between mb-2.5">
                <label
                  htmlFor="zari-shimmer"
                  className="inline-flex items-center gap-1.5 font-mono-label text-[9.5px] text-[#E2B85A]"
                >
                  <Sparkles className="w-3 h-3" />
                  03 · Zari Shimmer &amp; Finish
                </label>
                <span className="font-mono-label text-[10px] text-[#F3F0E7] tabular-nums">
                  {shimmer}%
                </span>
              </div>
              <input
                id="zari-shimmer"
                type="range"
                min={10}
                max={100}
                step={2}
                value={shimmer}
                onChange={(e) => setShimmer(Number(e.target.value))}
                className="w-full accent-[#E2B85A] cursor-pointer"
              />
              <div className="mt-1 flex justify-between font-mono-label text-[8.5px] text-[#F3F0E7]/45">
                <span>Matte handloom</span>
                <span>Luminous bridal zari</span>
              </div>
            </div>

            {/* Specs & Shop CTA */}
            <div className="pt-5 border-t border-white/10 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-[12px]">
                <div className="rounded-xl bg-[#0F1D1C] border border-white/10 px-3.5 py-2.5">
                  <p className="font-mono-label text-[8.5px] text-[#F3F0E7]/45">
                    Fabric Cut
                  </p>
                  <p className="mt-0.5 text-[#F3F0E7]">{currentDef.yardage}</p>
                </div>
                <div className="rounded-xl bg-[#0F1D1C] border border-white/10 px-3.5 py-2.5">
                  <p className="font-mono-label text-[8.5px] text-[#F3F0E7]/45">
                    Atelier Lead Time
                  </p>
                  <p className="mt-0.5 text-[#F3F0E7]">{currentDef.craftHours}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onShopCategory(currentDef.category)}
                className="peacock-gold-btn w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-[13.5px] font-semibold cursor-pointer"
              >
                <span>Shop {currentDef.category} collection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
