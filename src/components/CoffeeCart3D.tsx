import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCw } from 'lucide-react';
import { buildCoffeeCart } from './three/buildCoffeeCart';

import {
  CART_BACK_PHOTO_PATH,
  CART_FRONT_PHOTO_PATH,
} from './three/cartTextures';

type CameraPreset = 'front' | 'back';

const FRONT_PHOTO = CART_FRONT_PHOTO_PATH;
const BACK_PHOTO = CART_BACK_PHOTO_PATH;

// Pre-allocated vectors for zero-GC animation ticks
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3(0, 0.5, 0);

const PRESETS: Record<CameraPreset, { pos: [number, number, number]; look: [number, number, number] }> = {
  front: { pos: [1.15, 0.92, 2.38], look: [0, 0.49, 0] },
  back: { pos: [-1.05, 1.02, -2.28], look: [0, 0.48, 0] },
};

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function CoffeeCart3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<CameraPreset>('front');
  const [wingsOpen, setWingsOpen] = useState(true);
  const [webglSupported, setWebglSupported] = useState(true);

  const wingsTargetRef = useRef(0); // 0 = open horizontal, 1.48 rad = folded down
  const cameraGoalRef = useRef<{ pos: THREE.Vector3; look: THREE.Vector3 } | null>(null);
  const triggerRenderRef = useRef<() => void>(() => {});
  const autoSpinRef = useRef(false);

  useEffect(() => {
    wingsTargetRef.current = wingsOpen ? 0 : 1.42;
    triggerRenderRef.current();
  }, [wingsOpen]);

  const handleSelectView = (preset: CameraPreset) => {
    setView(preset);
    autoSpinRef.current = false;
    const cfg = PRESETS[preset];
    cameraGoalRef.current = {
      pos: new THREE.Vector3(...cfg.pos),
      look: new THREE.Vector3(...cfg.look),
    };
    triggerRenderRef.current();
  };

  const handleToggleWings = () => {
    setWingsOpen((prev) => !prev);
  };

  const handleToggleSpin = () => {
    autoSpinRef.current = !autoSpinRef.current;
    cameraGoalRef.current = null;
    triggerRenderRef.current();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Basic WebGL check
    let renderer: THREE.WebGLRenderer;
    const isSoftwareGl = detectSoftwareGl();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglSupported(false);
      return;
    }

    const width = Math.max(container.clientWidth, 240);
    const height = Math.max(container.clientHeight, 260);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute(
      'aria-label',
      'Model meja booth kopi 3D interaktif RumaNgopi. Seret untuk pusing 360 darjah.'
    );
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = 0xefece4;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 6.2, 12);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    camera.position.set(...PRESETS.front.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...PRESETS.front.look);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 1.55;
    controls.maxDistance = 4.2;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    // Warm/cool 3-point studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xf6f8fc, 0xd8cfc1, 0.92);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e2, 1.85);
    keyLight.position.set(2.8, 4.4, 3.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 11;
    keyLight.shadow.camera.left = -1.6;
    keyLight.shadow.camera.right = 1.6;
    keyLight.shadow.camera.top = 1.6;
    keyLight.shadow.camera.bottom = -1.6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdce6f5, 0.65);
    rimLight.position.set(-2.6, 2.4, -2.8);
    scene.add(rimLight);

    // Subtle studio floor receiving soft key shadow
    const floorGeo = new THREE.CircleGeometry(4.5, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xe6e1d7,
      roughness: 0.92,
      metalness: 0.0,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.002;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Build faithful composite 3D RumaNgopi folding booth cart
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const cart = buildCoffeeCart(maxAnisotropy, () => {
      if (!disposed) {
        triggerRenderRef.current();
      }
    });
    scene.add(cart.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // On-demand coalesced rendering + software WebGL afterDraw pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();
    let wingAngle = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;

        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        let needsMoreFrames = false;

        // Smooth folding side wings animation
        const targetWing = wingsTargetRef.current;
        if (Math.abs(wingAngle - targetWing) > 0.003) {
          wingAngle = THREE.MathUtils.damp(wingAngle, targetWing, 9, dt);
          cart.leftWingPivot.rotation.z = wingAngle;
          cart.rightWingPivot.rotation.z = -wingAngle;
          needsMoreFrames = true;
        } else if (wingAngle !== targetWing) {
          wingAngle = targetWing;
          cart.leftWingPivot.rotation.z = wingAngle;
          cart.rightWingPivot.rotation.z = -wingAngle;
        }

        // Smooth camera preset transition
        const goal = cameraGoalRef.current;
        if (goal) {
          _targetPos.copy(goal.pos);
          _targetLook.copy(goal.look);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 7, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 7, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 7, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 7, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 7, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 7, dt);

          const dist = camera.position.distanceTo(_targetPos);
          if (dist < 0.015) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            cameraGoalRef.current = null;
          } else {
            needsMoreFrames = true;
          }
        }

        // Gentle optional auto-orbit spin
        if (autoSpinRef.current && !isSoftwareGl) {
          controls.autoRotate = true;
          controls.autoRotateSpeed = 1.65;
          needsMoreFrames = true;
        } else {
          controls.autoRotate = false;
        }

        const changed = controls.update();
        if (changed && !isSoftwareGl) {
          needsMoreFrames = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (disposed) return;
          if (renderDirty || needsMoreFrames) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    triggerRenderRef.current = requestRender;

    const handleControlStart = () => {
      cameraGoalRef.current = null;
      autoSpinRef.current = false;
    };
    const handleControlChange = () => {
      requestRender();
    };

    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('change', handleControlChange);

    // ResizeObserver deferred via rAF so WebGL setSize never triggers a layout loop
    let resizeRafId = 0;
    let lastW = width;
    let lastH = height;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const nextW = Math.max(Math.round(entry.contentRect.width), 200);
      const nextH = Math.max(Math.round(entry.contentRect.height), 220);
      if (nextW === lastW && nextH === lastH) return;
      if (resizeRafId) window.cancelAnimationFrame(resizeRafId);
      resizeRafId = window.requestAnimationFrame(() => {
        resizeRafId = 0;
        if (disposed) return;
        lastW = nextW;
        lastH = nextH;
        camera.aspect = nextW / nextH;
        camera.updateProjectionMatrix();
        renderer.setSize(nextW, nextH, false);
        requestRender();
      });
    });
    resizeObserver.observe(container);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      if (resizeRafId) window.cancelAnimationFrame(resizeRafId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      cart.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglSupported) {
    return (
      <div className="flex flex-1 flex-col gap-3">
        <div className="relative overflow-hidden rounded-md bg-oat">
          <img
            src={view === 'front' ? FRONT_PHOTO : BACK_PHOTO}
            alt={
              view === 'front'
                ? 'Meja booth kopi RumaNgopi pandangan depan'
                : 'Meja booth kopi RumaNgopi pandangan belakang'
            }
            referrerPolicy="no-referrer"
            className="h-[300px] w-full object-cover sm:h-[340px]"
          />
        </div>
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setView('front')}
            className={`tap-press min-h-[36px] rounded px-3 py-1.5 text-xs font-semibold ${
              view === 'front' ? 'bg-espresso text-white' : 'bg-oat text-espresso-dark'
            }`}
          >
            Depan
          </button>
          <button
            type="button"
            onClick={() => setView('back')}
            className={`tap-press min-h-[36px] rounded px-3 py-1.5 text-xs font-semibold ${
              view === 'back' ? 'bg-espresso text-white' : 'bg-oat text-espresso-dark'
            }`}
          >
            Belakang
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Unobstructed 3D Canvas Stage */}
      <div className="relative min-h-[300px] w-full flex-1 overflow-hidden rounded-md bg-[#EFECE4] sm:min-h-[340px]">
        <div ref={mountRef} className="absolute inset-0" />
      </div>

      {/* Compact single-row bottom control bar outside WebGL canvas (zero backdrop-blur) */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-rule bg-canvas px-2.5 py-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleSelectView('front')}
            className={`tap-press min-h-[34px] rounded px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
              view === 'front'
                ? 'bg-espresso text-white'
                : 'bg-surface text-walnut hover:text-espresso-dark'
            }`}
          >
            Depan
          </button>
          <button
            type="button"
            onClick={() => handleSelectView('back')}
            className={`tap-press min-h-[34px] rounded px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
              view === 'back'
                ? 'bg-espresso text-white'
                : 'bg-surface text-walnut hover:text-espresso-dark'
            }`}
          >
            Belakang
          </button>
          <button
            type="button"
            onClick={handleToggleWings}
            className={`tap-press min-h-[34px] rounded px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
              wingsOpen
                ? 'bg-surface text-espresso-dark border border-rule hover:bg-oat'
                : 'bg-olive text-white'
            }`}
          >
            {wingsOpen ? 'Lipat Sayap' : 'Buka Sayap'}
          </button>
        </div>

        <button
          type="button"
          onClick={handleToggleSpin}
          aria-label="Pusing meja 3D secara automatik"
          className="tap-press inline-flex min-h-[34px] items-center gap-1 rounded px-2 py-1 text-xs font-semibold text-espresso-dark hover:text-olive whitespace-nowrap"
        >
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Pusing</span>
        </button>
      </div>
    </div>
  );
}
