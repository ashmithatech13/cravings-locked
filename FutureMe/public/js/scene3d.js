/**
 * FutureMe – Interactive 3D Universe (Three.js)
 * Renders an animated spiral galaxy, starfield, glowing central portal,
 * floating interactive geometric crystals, and mouse-driven parallax.
 */

const canvas = document.getElementById('universe-canvas');
const fallbackEl = document.getElementById('universe-fallback');
const statusEl = document.getElementById('scene-status');

function showFallback() {
  if (canvas) {
    canvas.hidden = true;
  }
  if (fallbackEl) {
    fallbackEl.hidden = false;
  }
}

function isWebGLAvailable() {
  try {
    const testCanvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

function setSceneStatus(message) {
  if (statusEl) {
    statusEl.textContent = message;
  }
}

async function initUniverse() {
  if (!canvas || !isWebGLAvailable()) {
    showFallback();
    return;
  }

  let THREE;
  try {
    THREE = await import('three');
  } catch (error) {
    console.warn('Three.js could not be loaded, switching to fallback visual.', error);
    showFallback();
    return;
  }

  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scene, Camera, Renderer
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04050d, 0.028);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    120
  );
  const baseCameraZ = isMobile ? 16 : 13.5;
  camera.position.set(0, 0.4, baseCameraZ);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    showFallback();
    return;
  }

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  // Root group shifted slightly right on desktop so hero copy stays legible
  const universeGroup = new THREE.Group();
  scene.add(universeGroup);

  function updateLayoutOffset() {
    const desktop = window.innerWidth > 960;
    universeGroup.position.x = desktop ? 3.2 : 0;
    universeGroup.position.y = desktop ? 0 : -1.1;
  }
  updateLayoutOffset();

  // Lighting
  const ambientLight = new THREE.AmbientLight(0x8ea2ff, 0.75);
  scene.add(ambientLight);

  const portalLight = new THREE.PointLight(0x8b5cf6, 4.5, 28);
  portalLight.position.set(0, 0, 2.5);
  universeGroup.add(portalLight);

  const rimLight = new THREE.PointLight(0x38bdf8, 3.2, 32);
  rimLight.position.set(-6, 5, 4);
  scene.add(rimLight);

  // Soft circular glow texture for particles
  function createGlowTexture() {
    const size = 64;
    const texCanvas = document.createElement('canvas');
    texCanvas.width = size;
    texCanvas.height = size;
    const ctx = texCanvas.getContext('2d');
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.28, 'rgba(186, 230, 253, 0.85)');
    gradient.addColorStop(0.6, 'rgba(139, 92, 246, 0.25)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    const texture = new THREE.CanvasTexture(texCanvas);
    return texture;
  }

  const particleTexture = createGlowTexture();

  // --------------------------------------------------------------------------
  // 1. Spiral Galaxy Particles
  // --------------------------------------------------------------------------
  const galaxyCount = isMobile ? 1600 : 4000;
  const galaxyPositions = new Float32Array(galaxyCount * 3);
  const galaxyColors = new Float32Array(galaxyCount * 3);

  const colorInside = new THREE.Color(0x38bdf8);
  const colorMid = new THREE.Color(0x8b5cf6);
  const colorOutside = new THREE.Color(0xd946ef);

  const branches = 4;
  const maxRadius = 17;

  for (let i = 0; i < galaxyCount; i++) {
    const i3 = i * 3;
    const radius = Math.pow(Math.random(), 1.35) * maxRadius + 1.4;
    const spinAngle = radius * 0.42;
    const branchAngle = ((i % branches) / branches) * Math.PI * 2;

    const randomX = (Math.random() - 0.5) * 0.65 * (radius * 0.22);
    const randomY = (Math.random() - 0.5) * 0.55 * (radius * 0.16);
    const randomZ = (Math.random() - 0.5) * 0.65 * (radius * 0.22);

    galaxyPositions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
    galaxyPositions[i3 + 1] = randomY;
    galaxyPositions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

    const t = Math.min(radius / maxRadius, 1);
    const mixedColor = colorInside.clone();
    if (t < 0.5) {
      mixedColor.lerp(colorMid, t * 2);
    } else {
      mixedColor.copy(colorMid).lerp(colorOutside, (t - 0.5) * 2);
    }

    galaxyColors[i3] = mixedColor.r;
    galaxyColors[i3 + 1] = mixedColor.g;
    galaxyColors[i3 + 2] = mixedColor.b;
  }

  const galaxyGeometry = new THREE.BufferGeometry();
  galaxyGeometry.setAttribute('position', new THREE.BufferAttribute(galaxyPositions, 3));
  galaxyGeometry.setAttribute('color', new THREE.BufferAttribute(galaxyColors, 3));

  const galaxyMaterial = new THREE.PointsMaterial({
    size: isMobile ? 0.17 : 0.15,
    map: particleTexture,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
  });

  const galaxyPoints = new THREE.Points(galaxyGeometry, galaxyMaterial);
  galaxyPoints.rotation.x = 0.48;
  galaxyPoints.rotation.z = -0.18;
  universeGroup.add(galaxyPoints);

  // --------------------------------------------------------------------------
  // 2. Deep Ambient Starfield
  // --------------------------------------------------------------------------
  const starCount = isMobile ? 700 : 1600;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const i3 = i * 3;
    starPositions[i3] = (Math.random() - 0.5) * 65;
    starPositions[i3 + 1] = (Math.random() - 0.5) * 45;
    starPositions[i3 + 2] = (Math.random() - 0.5) * 55 - 10;
  }

  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMaterial = new THREE.PointsMaterial({
    size: 0.11,
    color: 0xdbeafe,
    map: particleTexture,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const starField = new THREE.Points(starGeometry, starMaterial);
  scene.add(starField);

  // --------------------------------------------------------------------------
  // 3. Glowing Central Portal
  // --------------------------------------------------------------------------
  const portalGroup = new THREE.Group();
  universeGroup.add(portalGroup);

  const outerRingGeo = new THREE.TorusGeometry(2.35, 0.065, 20, 96);
  const outerRingMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.5,
    roughness: 0.2,
    metalness: 0.85,
  });
  const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
  portalGroup.add(outerRing);

  const innerRingGeo = new THREE.TorusGeometry(1.85, 0.05, 16, 80);
  const innerRingMat = new THREE.MeshStandardMaterial({
    color: 0xd946ef,
    emissive: 0x8b5cf6,
    emissiveIntensity: 1.7,
    roughness: 0.25,
    metalness: 0.8,
  });
  const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
  innerRing.rotation.x = 0.25;
  portalGroup.add(innerRing);

  // Glowing portal core disc + hit target
  const portalCoreGeo = new THREE.CircleGeometry(1.78, 48);
  const portalCoreMat = new THREE.MeshBasicMaterial({
    color: 0x6d28d9,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const portalCore = new THREE.Mesh(portalCoreGeo, portalCoreMat);
  portalCore.userData = {
    type: 'portal',
    label: 'FutureMe Portal — Click to step into your future',
  };
  portalGroup.add(portalCore);

  // Swirling portal energy ring particles
  const vortexCount = isMobile ? 220 : 450;
  const vortexPositions = new Float32Array(vortexCount * 3);
  for (let i = 0; i < vortexCount; i++) {
    const angle = (i / vortexCount) * Math.PI * 2 * 3;
    const r = 1.65 + (Math.random() - 0.5) * 0.7;
    vortexPositions[i * 3] = Math.cos(angle) * r;
    vortexPositions[i * 3 + 1] = Math.sin(angle) * r;
    vortexPositions[i * 3 + 2] = (Math.random() - 0.5) * 0.45;
  }
  const vortexGeo = new THREE.BufferGeometry();
  vortexGeo.setAttribute('position', new THREE.BufferAttribute(vortexPositions, 3));
  const vortexMat = new THREE.PointsMaterial({
    size: 0.14,
    color: 0x7dd3fc,
    map: particleTexture,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const vortexPoints = new THREE.Points(vortexGeo, vortexMat);
  portalGroup.add(vortexPoints);

  // --------------------------------------------------------------------------
  // 4. Floating Interactive Geometric Objects
  // --------------------------------------------------------------------------
  const interactiveObjects = [portalCore];
  const floaters = [];

  const crystalSpecs = [
    {
      geo: new THREE.IcosahedronGeometry(0.45, 0),
      color: 0x38bdf8,
      pos: [-3.8, 2.2, -1.2],
      label: 'Vision Crystal — Imagine your 5-year future self',
    },
    {
      geo: new THREE.OctahedronGeometry(0.42, 0),
      color: 0xd946ef,
      pos: [3.6, -2.0, -0.8],
      label: 'Habit Beacon — Daily consistency creates momentum',
    },
    {
      geo: new THREE.TorusKnotGeometry(0.3, 0.09, 64, 10),
      color: 0x8b5cf6,
      pos: [3.2, 2.5, -2.2],
      label: 'Goal Nexus — Turn big ambitions into milestones',
    },
    {
      geo: new THREE.OctahedronGeometry(0.34, 0),
      color: 0x60a5fa,
      pos: [-3.4, -2.3, -1.6],
      label: 'AI Coach Node — Personalized clarity & action plans',
    },
  ];

  crystalSpecs.forEach((spec, index) => {
    const mat = new THREE.MeshStandardMaterial({
      color: spec.color,
      emissive: spec.color,
      emissiveIntensity: 0.65,
      roughness: 0.18,
      metalness: 0.85,
      wireframe: index % 2 === 1,
    });
    const mesh = new THREE.Mesh(spec.geo, mat);
    mesh.position.set(...spec.pos);
    mesh.userData = {
      type: 'crystal',
      label: spec.label,
      baseY: spec.pos[1],
      phase: index * 1.4,
      pulse: 0,
    };
    universeGroup.add(mesh);
    floaters.push(mesh);
    interactiveObjects.push(mesh);
  });

  // --------------------------------------------------------------------------
  // 5. Mouse Parallax & Raycasting Interaction
  // --------------------------------------------------------------------------
  const pointer = new THREE.Vector2(0, 0);
  const targetParallax = { x: 0, y: 0 };
  const raycaster = new THREE.Raycaster();
  let hoveredObject = null;
  let isWarping = false;
  let warpProgress = 0;

  function updatePointer(clientX, clientY) {
    const nx = (clientX / window.innerWidth) * 2 - 1;
    const ny = -(clientY / window.innerHeight) * 2 + 1;
    pointer.set(nx, ny);
    targetParallax.x = nx * 0.9;
    targetParallax.y = ny * 0.55;
  }

  window.addEventListener(
    'pointermove',
    (event) => {
      updatePointer(event.clientX, event.clientY);

      if (isWarping) return;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveObjects, false);
      if (hits.length > 0) {
        hoveredObject = hits[0].object;
        canvas.classList.add('is-hovering');
        setSceneStatus(hoveredObject.userData.label);
      } else if (hoveredObject) {
        hoveredObject = null;
        canvas.classList.remove('is-hovering');
        setSceneStatus('');
      }
    },
    { passive: true }
  );

  function triggerPortalTransition() {
    if (isWarping) return;
    isWarping = true;
    warpProgress = 0;
    setSceneStatus('Entering FutureMe Portal...');
    window.dispatchEvent(new CustomEvent('futureme:portal-enter'));
  }

  // Expose programmatic trigger for buttons
  window.FutureMeScene = {
    enterPortal: triggerPortalTransition,
    resetCamera: () => {
      isWarping = false;
      warpProgress = 0;
      camera.position.z = baseCameraZ;
      setSceneStatus('');
    },
  };

  canvas.addEventListener('click', (event) => {
    updatePointer(event.clientX, event.clientY);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactiveObjects, false);
    if (hits.length === 0) return;

    const hit = hits[0].object;
    if (hit.userData.type === 'portal') {
      triggerPortalTransition();
    } else if (hit.userData.type === 'crystal') {
      hit.userData.pulse = 1;
      setSceneStatus(hit.userData.label);
    }
  });

  // --------------------------------------------------------------------------
  // 6. Resize & Animation Loop
  // --------------------------------------------------------------------------
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    updateLayoutOffset();
  });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    const speedFactor = prefersReducedMotion ? 0.15 : 1;

    // Gentle galaxy & starfield rotation
    galaxyPoints.rotation.y = elapsed * 0.045 * speedFactor;
    starField.rotation.y = -elapsed * 0.012 * speedFactor;

    // Portal rings & vortex
    outerRing.rotation.z = elapsed * 0.32 * speedFactor;
    innerRing.rotation.z = -elapsed * 0.48 * speedFactor;
    innerRing.rotation.y = Math.sin(elapsed * 0.5) * 0.25;
    vortexPoints.rotation.z = elapsed * 0.65 * speedFactor;

    const pulseScale = 1 + Math.sin(elapsed * 2.2) * 0.035;
    portalCore.scale.set(pulseScale, pulseScale, 1);

    // Floating crystals
    floaters.forEach((mesh) => {
      mesh.rotation.x += 0.005 * speedFactor;
      mesh.rotation.y += 0.008 * speedFactor;
      mesh.position.y =
        mesh.userData.baseY + Math.sin(elapsed * 1.1 + mesh.userData.phase) * 0.22;

      if (mesh.userData.pulse > 0) {
        mesh.userData.pulse = Math.max(0, mesh.userData.pulse - 0.025);
        const s = 1 + Math.sin(mesh.userData.pulse * Math.PI) * 0.35;
        mesh.scale.setScalar(s);
      }
    });

    // Camera parallax & warp zoom
    camera.position.x += (targetParallax.x - camera.position.x) * 0.045;
    camera.position.y += (targetParallax.y + 0.4 - camera.position.y) * 0.045;

    if (isWarping) {
      warpProgress = Math.min(1, warpProgress + 0.028);
      camera.position.z = THREE.MathUtils.lerp(baseCameraZ, 3.2, warpProgress);
      portalLight.intensity = 4.5 + warpProgress * 6;
    } else {
      camera.position.z += (baseCameraZ - camera.position.z) * 0.06;
      portalLight.intensity += (4.5 - portalLight.intensity) * 0.08;
    }

    camera.lookAt(universeGroup.position.x * 0.35, universeGroup.position.y * 0.35, 0);
    renderer.render(scene, camera);
  }

  animate();
}

initUniverse();
