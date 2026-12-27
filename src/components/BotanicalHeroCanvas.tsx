import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

interface LeafSeed {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  tintHex: number;
}

export default function BotanicalHeroCanvas() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || 680;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b2217, 0.048);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 0, 14);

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
    renderer.toneMappingExposure = 1.05;
    const maxDpr = window.innerWidth < 768 ? 1.5 : 2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, maxDpr));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Studio reflection environment for crisp botanical wax-leaf sheen
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Warm golden key + cool emerald hemisphere fill
    const hemiLight = new THREE.HemisphereLight(0xdff2e4, 0x0c2418, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf6dfb0, 1.55);
    keyLight.position.set(8, 10, 12);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x52a376, 1.1);
    rimLight.position.set(-9, -4, 6);
    scene.add(rimLight);

    // Sculpted botanical leaf geometry (beveled Bezier leaf silhouette)
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, -0.85);
    leafShape.bezierCurveTo(0.48, -0.45, 0.56, 0.28, 0, 0.95);
    leafShape.bezierCurveTo(-0.56, 0.28, -0.48, -0.45, 0, -0.85);

    const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.014,
      bevelSegments: 2,
      curveSegments: 10,
    });
    leafGeo.center();

    const leafMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.08,
      clearcoat: 0.35,
      clearcoatRoughness: 0.38,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
    });

    const LEAF_COUNT = 28;
    const leaves = new THREE.InstancedMesh(leafGeo, leafMat, LEAF_COUNT);
    const palette = [0x1c593c, 0x2c7a52, 0x3f8f63, 0x8cb393, 0xb89348];
    const seeds: LeafSeed[] = [];

    for (let i = 0; i < LEAF_COUNT; i++) {
      const seed: LeafSeed = {
        x: (Math.random() - 0.5) * 24,
        y: (Math.random() - 0.5) * 14,
        z: -1 - Math.random() * 11,
        rotX: Math.random() * Math.PI * 2,
        rotY: Math.random() * Math.PI * 2,
        rotZ: Math.random() * Math.PI * 2,
        scale: 0.42 + Math.random() * 0.68,
        speedY: 0.08 + Math.random() * 0.14,
        swayAmp: 0.35 + Math.random() * 0.55,
        swayFreq: 0.25 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        tintHex: palette[i % palette.length],
      };
      seeds.push(seed);
      _dummy.position.set(seed.x, seed.y, seed.z);
      _dummy.rotation.set(seed.rotX, seed.rotY, seed.rotZ);
      _dummy.scale.setScalar(seed.scale);
      _dummy.updateMatrix();
      leaves.setMatrixAt(i, _dummy.matrix);
      _color.setHex(seed.tintHex);
      leaves.setColorAt(i, _color);
    }
    leaves.instanceMatrix.needsUpdate = true;
    if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
    leaves.frustumCulled = false;
    scene.add(leaves);

    // Subtle sunlit golden pollen motes
    const moteCount = 65;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 22;
      motePositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      motePositions[i * 3 + 2] = -2 - Math.random() * 8;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xe3c37f,
      size: 0.075,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 1.4;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.8;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || 680;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let elapsed = 0;
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function updateScene(t: number, dt: number) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointerX * 0.7, 2.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, -pointerY * 0.5, 2.2, dt);
      camera.lookAt(0, 0, -4);

      for (let i = 0; i < LEAF_COUNT; i++) {
        const s = seeds[i];
        const yPos = ((s.y + t * s.speedY + 8) % 16) - 8;
        const xPos = s.x + Math.sin(t * s.swayFreq + s.phase) * s.swayAmp;
        _dummy.position.set(xPos, yPos, s.z);
        _dummy.rotation.set(
          s.rotX + Math.sin(t * 0.35 + s.phase) * 0.38,
          s.rotY + t * 0.14,
          s.rotZ + Math.cos(t * 0.28 + s.phase) * 0.3
        );
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        leaves.setMatrixAt(i, _dummy.matrix);
      }
      leaves.instanceMatrix.needsUpdate = true;
      motes.rotation.y = t * 0.018;
      motes.position.y = Math.sin(t * 0.2) * 0.25;
    }

    // Initial render
    renderer.render(scene, camera);

    if (!prefersReduced) {
      const tick = () => {
        if (disposed) return;
        const dt = Math.min(clock.getDelta(), 0.08);
        elapsed += dt;
        updateScene(elapsed, dt);
        renderer.render(scene, camera);
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      leafGeo.dispose();
      leafMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    />
  );
}
