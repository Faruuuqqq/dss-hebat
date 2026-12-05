"use client";
import * as React from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RotateCcw, Play, Pause, Maximize2, Minimize2 } from 'lucide-react';
import { CONCEPT_PINS, HERO_MODES, HeroMode, Route, routeFor, nearestDistance, poseAt } from './hero-motion';
export interface Jatinangor3DHeroProps {
  modelUrl?: string;
  fallbackUrl?: string;
  className?: string;
  autoRotate?: boolean;
  animateTraffic?: boolean;
}
type Traffic = {
  object: THREE.Object3D;
  route: Route;
  offset: number;
};
function disposeModel(root: THREE.Object3D) {
  const geometry = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>(), textures = new Set<THREE.Texture>();
  root.traverse(o => {
    if (o instanceof THREE.Mesh) {
      geometry.add(o.geometry);
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => materials.add(m));
    }
    else if (o instanceof THREE.Sprite)
      materials.add(o.material);
  });
  materials.forEach(m => {
    Object.values(m).forEach(v => {
      if (v instanceof THREE.Texture)
        textures.add(v);
    });
    m.dispose();
  });
  textures.forEach(t => {
    t.dispose();
    if (typeof ImageBitmap !== 'undefined' && t.image instanceof ImageBitmap)
      t.image.close();
  });
  geometry.forEach(g => g.dispose());
}
function pin(text: string, color: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.beginPath();
  ctx.arc(64, 64, 53, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#fff';
  ctx.stroke();
  ctx.font = '600 45px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.fillText(text, 64, 65);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false, depthWrite: false, toneMapped: false }));
  sprite.scale.set(1.65, 1.65, 1);
  sprite.renderOrder = 10;
  return sprite;
}
function makeOverlay(mode: HeroMode) {
  const group = new THREE.Group();
  group.visible = false;
  if (mode === 'environment')
    return group;
  for (const p of CONCEPT_PINS) {
    if (mode === 'planning' && !p.planned)
      continue;
    const s = pin(mode === 'analysis' ? String(p.rank).padStart(2, '0') : '✓', mode === 'analysis' && p.rank === 1 ? '#0B1220' : '#0062D3');
    s.position.set(p.position[0], p.position[1], p.position[2]);
    group.add(s);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, p.position[1] - .1, 8), new THREE.MeshBasicMaterial({ color: 0xdce9ff, transparent: true, opacity: .85, depthWrite: false }));
    stem.position.set(p.position[0], (p.position[1] - .1) / 2, p.position[2]);
    group.add(stem);
  }
  return group;
}
/** Real GLB scene; no geographic or analytical claims are inferred from the illustration. */
export function Jatinangor3DHero({ modelUrl = '/models/jatinangor-twilight.glb', fallbackUrl = '/models/jatinangor-twilight-poster.webp', className = '', autoRotate = false, animateTraffic = false }: Jatinangor3DHeroProps) {
  const figureRef = React.useRef<HTMLElement>(null), hostRef = React.useRef<HTMLDivElement>(null), canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = React.useState<'loading' | 'ready' | 'fallback'>('loading'), [mode, setMode] = React.useState<HeroMode>('environment'), [paused, setPaused] = React.useState(true), [reducedMotion, setReducedMotion] = React.useState(false), [expanded, setExpanded] = React.useState(false), [fullscreenAvailable, setFullscreenAvailable] = React.useState(false);
  const motion = React.useRef({ autoRotate, animateTraffic, paused }), wakeRef = React.useRef<() => void>(() => { }), modeRef = React.useRef<HeroMode>('environment'), changeModeRef = React.useRef<(m: HeroMode) => void>(() => { }), resetRef = React.useRef<() => void>(() => { }), keyboardRef = React.useRef<(key: string) => void>(() => { });
  React.useEffect(() => {
    motion.current = { autoRotate, animateTraffic, paused };
    wakeRef.current();
  }, [autoRotate, animateTraffic, paused]);
  React.useEffect(() => {
    modeRef.current = mode;
    changeModeRef.current(mode);
  }, [mode]);
  React.useEffect(() => {
    setFullscreenAvailable(document.fullscreenEnabled);
    const handler = () => setExpanded(document.fullscreenElement === figureRef.current);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);
  React.useEffect(() => {
    const host = hostRef.current, canvas = canvasRef.current;
    if (!host || !canvas)
      return;
    let renderer: THREE.WebGLRenderer;
    setStatus('loading');
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    }
    catch {
      setStatus('fallback');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.13;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-26, 26, 15, -15, .1, 180), controls = new OrbitControls(camera, canvas);
    const home = HERO_MODES[0];
    camera.position.set(home.camera[0], home.camera[1], home.camera[2]);
    controls.target.set(home.target[0], home.target[1], home.target[2]);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = true;
    controls.dampingFactor = .10;
    controls.minPolarAngle = .24;
    controls.maxPolarAngle = Math.PI * .46;
    controls.minZoom = .75;
    controls.maxZoom = 2.3;
    controls.autoRotateSpeed = .36;
    controls.update();
    const hemi = new THREE.HemisphereLight(0xb9d1ff, 0x746056, 2.15);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffc68d, 3.0);
    key.position.set(12, 20, 14);
    key.castShadow = true;
    key.shadow.mapSize.set(1536, 1536);
    Object.assign(key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: .5, far: 65 });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = .04;
    key.shadow.bias = -.00012;
    key.shadow.radius = 3;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x84acff, 1.5);
    rim.position.set(-17, 18, -8);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0xc1d5ff, .55);
    fill.position.set(0, 10, 25);
    scene.add(fill);
    for (const [x, z] of [[-13, -4.2], [-2.7, -4.2], [8.45, -4.2], [12.3, -4.2]]) {
      const glow = new THREE.PointLight(0xffb66d, 3.0, 3.8, 2);
      glow.position.set(x, 1.55, z);
      scene.add(glow);
    }
    const overlays = {
      environment: makeOverlay('environment'),
      analysis: makeOverlay('analysis'),
      planning: makeOverlay('planning')
    };
    Object.values(overlays).forEach(o => scene.add(o));
    const traffic: Traffic[] = [];
    let model: THREE.Group | null = null, disposed = false, lost = false, raf = 0, inView = true, last = 0, elapsed = 0, dirty = true, interacting = false, hovered = false;
    let transition: {
      from: THREE.Vector3;
      to: THREE.Vector3;
      fromTarget: THREE.Vector3;
      toTarget: THREE.Vector3;
      fromZoom: number;
      toZoom: number;
      elapsed: number;
    } | null = null;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(reduced.matches);
    const schedule = () => {
      dirty = true;
      if (!raf && !disposed && !lost && inView && !document.hidden && model)
        raf = requestAnimationFrame(frame);
    };
    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h)
        return;
      const a = w / h, half = Math.max(13.6, 20.4 / a);
      camera.left = -half * a;
      camera.right = half * a;
      camera.top = half;
      camera.bottom = -half;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      schedule();
    };
    const setView = (next: HeroMode, instant = false) => {
      for (const [k, v] of Object.entries(overlays))
        v.visible = k === next && k !== 'environment';
      const config = HERO_MODES.find(x => x.id === next)!;
      const to = new THREE.Vector3(config.camera[0], config.camera[1], config.camera[2]), toTarget = new THREE.Vector3(config.target[0], config.target[1], config.target[2]);
      if (instant || reduced.matches || !model) {
        camera.position.copy(to);
        controls.target.copy(toTarget);
        camera.zoom = config.zoom;
        camera.updateProjectionMatrix();
        controls.update();
        transition = null;
      }
      else {
        transition = {
          from: camera.position.clone(),
          to,
          fromTarget: controls.target.clone(),
          toTarget,
          fromZoom: camera.zoom,
          toZoom: config.zoom,
          elapsed: 0
        };
      }
      schedule();
    };
    function frame(ms: number) {
      raf = 0;
      if (disposed || lost || !inView || document.hidden || !model) {
        last = 0;
        return;
      }
      const dt = last ? Math.min((ms - last) / 1000, .05) : 1 / 60;
      last = ms;
      const state = motion.current, animate = !state.paused && !reduced.matches;
      if (transition) {
        const t = transition;
        t.elapsed += dt;
        const p = Math.min(1, t.elapsed / .78), ease = p * p * (3 - 2 * p);
        camera.position.lerpVectors(t.from, t.to, ease);
        controls.target.lerpVectors(t.fromTarget, t.toTarget, ease);
        camera.zoom = THREE.MathUtils.lerp(t.fromZoom, t.toZoom, ease);
        camera.updateProjectionMatrix();
        if (p === 1)
          transition = null;
        dirty = true;
      }
      controls.autoRotate = animate && state.autoRotate && !interacting && !hovered && !transition && modeRef.current === 'environment';
      const moving = animate && state.animateTraffic;
      if (moving) {
        elapsed += dt;
        for (const t of traffic) {
          const p = poseAt(t.route, t.offset, elapsed);
          t.object.position.x = p.x;
          t.object.position.z = p.z;
          t.object.rotation.y = p.yaw;
          t.object.visible = p.visible;
        }
        renderer.shadowMap.needsUpdate = true;
        dirty = true;
      }
      const changed = controls.update(dt);
      if (changed)
        dirty = true;
      if (dirty) {
        dirty = false;
        renderer.render(scene, camera);
      }
      if (moving || controls.autoRotate || transition || changed)
        schedule();
      else
        last = 0;
    }
    const change = () => schedule(), start = () => {
      interacting = true;
      transition = null;
      schedule();
    }, end = () => {
      interacting = false;
      schedule();
    }, enter = () => {
      hovered = true;
      schedule();
    }, leave = () => {
      hovered = false;
      schedule();
    };
    const wheel = (e: WheelEvent) => {
      controls.enableZoom = e.ctrlKey || document.activeElement === canvas;
    };
    const pointer = (e: PointerEvent) => {
      controls.enableZoom = true;
      if (e.pointerType === 'mouse')
        canvas.focus({ preventScroll: true });
    };
    canvas.addEventListener('wheel', wheel, { capture: true, passive: true });
    canvas.addEventListener('pointerdown', pointer, true);
    const wake = () => {
      last = 0;
      schedule();
    }, visibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
      else
        wake();
    }, reduction = () => {
      setReducedMotion(reduced.matches);
      if (reduced.matches)
        setView(modeRef.current, true);
      wake();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();
    const io = new IntersectionObserver(entries => {
      inView = entries[0]?.isIntersecting ?? true;
      if (!inView) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
      else
        wake();
    });
    io.observe(host);
    document.addEventListener('visibilitychange', visibility);
    reduced.addEventListener('change', reduction);
    controls.addEventListener('change', change);
    controls.addEventListener('start', start);
    controls.addEventListener('end', end);
    host.addEventListener('pointerenter', enter);
    host.addEventListener('pointerleave', leave);
    wakeRef.current = wake;
    changeModeRef.current = setView;
    resetRef.current = () => setView(modeRef.current);
    keyboardRef.current = keyName => {
      if (keyName === 'Home' || keyName === 'Escape') {
        setView(modeRef.current);
        return;
      }
      transition = null;
      if (keyName === '+' || keyName === '=')
        camera.zoom = Math.min(controls.maxZoom, camera.zoom * 1.12);
      else if (keyName === '-')
        camera.zoom = Math.max(controls.minZoom, camera.zoom / 1.12);
      else {
        const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
        if (keyName === 'ArrowLeft')
          s.theta -= .12;
        if (keyName === 'ArrowRight')
          s.theta += .12;
        if (keyName === 'ArrowUp')
          s.phi = Math.max(controls.minPolarAngle, s.phi - .08);
        if (keyName === 'ArrowDown')
          s.phi = Math.min(controls.maxPolarAngle, s.phi + .08);
        camera.position.copy(new THREE.Vector3().setFromSpherical(s).add(controls.target));
      }
      camera.updateProjectionMatrix();
      controls.update();
      schedule();
    };
    new GLTFLoader().load(modelUrl, gltf => {
      if (disposed || lost) {
        disposeModel(gltf.scene);
        return;
      }
      model = gltf.scene;
      scene.add(model);
      model.traverse(o => {
        if (o instanceof THREE.Mesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
        const route = routeFor(o.name);
        if (route)
          traffic.push({ object: o, route, offset: nearestDistance(route, o.position.x, o.position.z) });
      });
      renderer.shadowMap.needsUpdate = true;
      setView(modeRef.current, true);
      renderer.render(scene, camera);
      setStatus('ready');
      schedule();
    }, undefined, () => {
      if (!disposed)
        setStatus('fallback');
    });
    const contextLost = (event: Event) => {
      event.preventDefault();
      lost = true;
      cancelAnimationFrame(raf);
      raf = 0;
      setStatus('fallback');
    };
    canvas.addEventListener('webglcontextlost', contextLost);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      reduced.removeEventListener('change', reduction);
      canvas.removeEventListener('webglcontextlost', contextLost);
      controls.removeEventListener('change', change);
      controls.removeEventListener('start', start);
      controls.removeEventListener('end', end);
      host.removeEventListener('pointerenter', enter);
      host.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('wheel', wheel, true);
      canvas.removeEventListener('pointerdown', pointer, true);
      controls.dispose();
      if (model)
        disposeModel(model);
      Object.values(overlays).forEach(disposeModel);
      key.shadow.dispose();
      renderer.dispose();
      wakeRef.current = () => { };
      changeModeRef.current = () => { };
      resetRef.current = () => { };
      keyboardRef.current = () => { };
    };
  }, [modelUrl]);
  const config = HERO_MODES.find(x => x.id === mode)!;
  const poster = fallbackUrl === '/models/jatinangor-twilight-poster.webp' && mode !== 'environment' ? `/models/jatinangor-twilight-${mode}.webp` : fallbackUrl;
  return <figure ref={figureRef} className={`diorama immersive40 ${className}`}>
    <div className="immersive-top40">
      <div className="immersive-label40">
        <span className="mono">0{HERO_MODES.indexOf(config) + 1} / 03</span>
        <span>Jatinangor · Diorama konseptual</span>
      </div>
      <div className="immersive-controls40">
        {status === 'ready' && <>
          <button
            type="button"
            onClick={() => resetRef.current()}
            title="Reset sudut"
            aria-label="Reset sudut"
          >
            <RotateCcw size={17} />
          </button>
          {(autoRotate || animateTraffic) && !reducedMotion && <button
            type="button"
            onClick={() => setPaused(v => !v)}
            aria-pressed={!paused}
            title={paused ? 'Aktifkan animasi' : 'Jeda animasi'}
            aria-label={paused ? 'Aktifkan animasi' : 'Jeda animasi'}
          >
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </button>}
        </>}
        {fullscreenAvailable && <button
          type="button"
          title={expanded ? 'Keluar layar penuh' : 'Layar penuh'}
          aria-label={expanded ? 'Keluar layar penuh' : 'Layar penuh'}
          onClick={() => {
            if (document.fullscreenElement === figureRef.current)
              void document.exitFullscreen().catch(() => { });
            else
              void figureRef.current?.requestFullscreen().catch(() => { });
          }}
        >
          {expanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
        </button>}
      </div>
    </div>
    <div ref={hostRef} className="diorama-stage">
      <img
        src={poster}
        className={`diorama-poster ${status === 'ready' ? 'poster-hidden40' : ''}`}
        alt={`Render diorama Jatinangor, mode ${config.label}; ilustrasi konseptual`}
        fetchPriority="high"
      />
      <canvas
        ref={canvasRef}
        tabIndex={status === 'ready' ? 0 : -1}
        aria-label="Model 3D konseptual. Geser atau gunakan panah untuk memutar, plus minus untuk zoom, Home untuk reset."
        role="img"
        className={`diorama-canvas ${status === 'ready' ? 'is-ready' : 'is-hidden'}`}
        onKeyDown={e => {
          if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', 'Home', 'Escape'].includes(e.key)) {
            e.preventDefault();
            keyboardRef.current(e.key);
          }
        }}
      />
      {status !== 'ready' && <span className="immersive-state40" role="status">
        {status === 'loading' ? 'Memuat model 3D…' : 'Pratinjau statis'}
      </span>}
    </div>
    <figcaption className="immersive-caption40">
      <div role="group" aria-label="Mode visualisasi" className="immersive-modes40">
        {HERO_MODES.map(m => <button
          type="button"
          key={m.id}
          aria-pressed={mode === m.id}
          className={mode === m.id ? 'active40' : ''}
          onClick={() => setMode(m.id)}
        >
          <span className="mono">
            {m.number}
          </span>
          {m.label}
        </button>)}
      </div>
      <div className="immersive-description40" aria-live="polite">
        <strong>
          {config.title}
        </strong>
        <p>
          {config.description}
        </p>
      </div>
    </figcaption>
    <div className="immersive-foot40">
      <span>Interpretasi visual Cikeruh · bukan rekonstruksi survei.</span>
      <span>
        {status === 'ready' ? 'Geser untuk memutar · fokuskan kanvas untuk zoom' : 'Render dari model GLB yang sama'}
      </span>
    </div>
  </figure>;
}
