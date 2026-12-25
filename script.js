/* =========================================================
   Mensajes progresivos, notas de sushi y almacenamiento
   ========================================================= */
const STORAGE_KEY = "shin_hari_navidad_v1";

const INITIAL_PROMPT =
  "El cristal está empañado por el frío invernal. Frota la esfera o haz clic en ella para despejarla, agitar la nieve y descubrir lo que guardé aquí para ti.";

const DEFROSTED_PROMPT =
  "El cristal ya está despejado. Ahora haz clic en la esfera (o agita tu teléfono) para revelar el primer mensaje.";

const MESSAGES = [
  "Deseo de corazón que estés bien, que esta Navidad te abrace con calma y que en tus días nunca falte la paz.",
  "Quiero que tengas la certeza de que este tiempo que está pasando es parte del camino; necesario para crecer y poder construir algo más lindo, honesto y profundo.",
  "Mientras tanto, espero sinceramente que mi ausencia te esté brindando todo aquello que mi presencia, en su momento, no supo o no pudo darte.",
  "Aquí sigo, aprendiendo y cuidando lo que importa, con la esperanza tranquila de que pronto volvamos a encontrarnos.",
  "Y para cuando ese día llegue, te aviso que ya me estoy poniendo al corriente: ahora estoy aprendiendo a comer mejor el sushi."
];

const SUSHI_TRAINING_NOTES = [
  "Nivel actual: ya casi no se me desarma el rollo al sumergirlo en salsa de soya.",
  "Objetivo del mes: manejar los palillos con dignidad sin tener que pedir tenedor a escondidas.",
  "Dato real: ya distingo cuál rollo sí me gusta y cuál tiene demasiado wasabi como para sobrevivir.",
  "Promesa pendiente: cuando volvamos a coincidir, tú eliges el lugar y yo demuestro lo aprendido."
];

/* =========================================================
   Compatibilidad: reduced motion pasivo, háptica y storage
   ========================================================= */
const reducedMotionQuery = window.matchMedia
  ? window.matchMedia("(prefers-reduced-motion: reduce)")
  : { matches: false };

function prefersReducedMotion() {
  return Boolean(reducedMotionQuery.matches);
}

function isTouchPrimaryDevice() {
  return (
    (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
    "ontouchstart" in window ||
    (navigator.maxTouchPoints && navigator.maxTouchPoints > 0)
  );
}

function triggerHaptic(pattern) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch (_) {}
  }
}

function loadSavedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function saveStatePatch(patch) {
  try {
    const current = loadSavedState();
    const updated = Object.assign({}, current, patch);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (_) {}
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/* =========================================================
   Referencias del DOM y estado
   ========================================================= */
const globeWrapper = document.getElementById("globeWrapper");
const globeGlass = document.getElementById("globeGlass");
const frostCanvas = document.getElementById("frostCanvas");
const frostCtx = frostCanvas.getContext("2d", { willReadFrequently: true });
const frostHint = document.getElementById("frostHint");

const shakeBtn = document.getElementById("shakeBtn");
const readAllBtn = document.getElementById("readAllBtn");
const explore3DBtn = document.getElementById("explore3DBtn");
const resetBtn = document.getElementById("resetBtn");
const messageText = document.getElementById("messageText");
const signatureLine = document.getElementById("signatureLine");
const dots = document.querySelectorAll(".dot");
const footprintSteps = document.querySelectorAll(".footprint-step");
const sushiSurprise = document.getElementById("sushiSurprise");

const memoryBar = document.getElementById("memoryBar");
const quickLetterBtn = document.getElementById("quickLetterBtn");
const quickVoucherBtn = document.getElementById("quickVoucherBtn");

const letterModal = document.getElementById("letterModal");
const modalBody = document.getElementById("modalBody");
const closeModalBtn = document.getElementById("closeModalBtn");
const downloadCardBtn = document.getElementById("downloadCardBtn");

const sushiModal = document.getElementById("sushiModal");
const closeSushiModalBtn = document.getElementById("closeSushiModalBtn");
const sushiProgressNote = document.getElementById("sushiProgressNote");
const nextSushiNoteBtn = document.getElementById("nextSushiNoteBtn");
const downloadVoucherBtn = document.getElementById("downloadVoucherBtn");

const explore3DModal = document.getElementById("explore3DModal");
const explore3DCanvas = document.getElementById("explore3DCanvas");
const exploreControlsHint = document.getElementById("exploreControlsHint");
const toggleJoystickBtn = document.getElementById("toggleJoystickBtn");
const resetView3DBtn = document.getElementById("resetView3DBtn");
const closeExplore3DBtn = document.getElementById("closeExplore3DBtn");
const fallbackCloseBtn = document.getElementById("fallbackCloseBtn");
const exploreFallback = document.getElementById("exploreFallback");
const exploreDiscovery = document.getElementById("exploreDiscovery");
const discoveryTag = document.getElementById("discoveryTag");
const discoveryText = document.getElementById("discoveryText");
const joystickZone = document.getElementById("joystickZone");
const joystickBase = document.getElementById("joystickBase");
const joystickKnob = document.getElementById("joystickKnob");
const wasdIndicator = document.getElementById("wasdIndicator");
const keycapNodes = {
  w: document.querySelector('.keycap[data-key="w"]'),
  a: document.querySelector('.keycap[data-key="a"]'),
  s: document.querySelector('.keycap[data-key="s"]'),
  d: document.querySelector('.keycap[data-key="d"]')
};

const audioToggle = document.getElementById("audioToggle");
const melodySelect = document.getElementById("melodySelect");
const volumeSlider = document.getElementById("volumeSlider");

const snowCanvas = document.getElementById("snowCanvas");
const snowCtx = snowCanvas.getContext("2d");

const ambientSnowCanvas = document.getElementById("ambientSnowCanvas");
const ambientCtx = ambientSnowCanvas.getContext("2d");

const sparkleCanvas = document.getElementById("sparkleCanvas");
const sparkleCtx = sparkleCanvas.getContext("2d");

const savedState = loadSavedState();

let currentStep = 0;
let hasFinishedLetterFromGlobe = false;
let finalRevealTimer = null;
let shakeCooldownTimer = null;
let shakeAnimTimer = null;
let isAnimatingShake = false;
let isFrosted = true;
let sushiNoteIndex = 0;
let sensorsInitialized = false;
let isExplore3DOpen = false;

let snowGravityX = 0;
let snowGravityY = 0.55;

/* =========================================================
   Escarcha interactiva: frotar limpia gradualmente, clic agita
   ========================================================= */
let isRubbing = false;
let lastRubPoint = null;
let rubTravelDistance = 0;
let rubMoveCounter = 0;
let suppressNextGlobeClick = false;
let suppressResetTimer = null;

function suppressClickBriefly() {
  suppressNextGlobeClick = true;
  clearTimeout(suppressResetTimer);
  suppressResetTimer = setTimeout(() => {
    suppressNextGlobeClick = false;
  }, 140);
}

function drawInitialFrost() {
  const w = frostCanvas.width;
  const h = frostCanvas.height;
  const cx = w / 2;
  const cy = h / 2;

  frostCtx.globalCompositeOperation = "source-over";
  frostCtx.clearRect(0, 0, w, h);

  const baseGrad = frostCtx.createRadialGradient(cx * 0.85, cy * 0.78, 22, cx, cy, w * 0.54);
  baseGrad.addColorStop(0, "rgba(246, 248, 252, 0.74)");
  baseGrad.addColorStop(0.55, "rgba(229, 238, 245, 0.82)");
  baseGrad.addColorStop(1, "rgba(210, 225, 238, 0.92)");
  frostCtx.fillStyle = baseGrad;
  frostCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < 420; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 1 + Math.random() * 5.5;
    frostCtx.fillStyle = `rgba(255, 255, 255, ${0.06 + Math.random() * 0.14})`;
    frostCtx.beginPath();
    frostCtx.arc(x, y, r, 0, Math.PI * 2);
    frostCtx.fill();
  }

  const rimGrad = frostCtx.createRadialGradient(cx, cy, w * 0.34, cx, cy, w * 0.52);
  rimGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
  rimGrad.addColorStop(1, "rgba(245, 250, 255, 0.45)");
  frostCtx.fillStyle = rimGrad;
  frostCtx.fillRect(0, 0, w, h);

  frostCanvas.classList.remove("cleared");
  frostHint.classList.remove("hidden-hint");
  globeGlass.classList.add("frosted");
  isFrosted = true;
}

function getFrostCoordinates(event) {
  const rect = frostCanvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * frostCanvas.width,
    y: ((event.clientY - rect.top) / rect.height) * frostCanvas.height
  };
}

function eraseFrostAt(x, y, radius = 34) {
  frostCtx.save();
  frostCtx.globalCompositeOperation = "destination-out";
  const brush = frostCtx.createRadialGradient(x, y, radius * 0.18, x, y, radius);
  brush.addColorStop(0, "rgba(0, 0, 0, 1)");
  brush.addColorStop(0.65, "rgba(0, 0, 0, 0.62)");
  brush.addColorStop(1, "rgba(0, 0, 0, 0)");
  frostCtx.fillStyle = brush;
  frostCtx.beginPath();
  frostCtx.arc(x, y, radius, 0, Math.PI * 2);
  frostCtx.fill();
  frostCtx.restore();
}

function eraseFrostLine(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(dist / 8));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    eraseFrostAt(from.x + dx * t, from.y + dy * t, 34);
  }
  return dist;
}

function estimateFrostClearedRatio() {
  const w = frostCanvas.width;
  const h = frostCanvas.height;
  const data = frostCtx.getImageData(0, 0, w, h).data;
  const cx = w / 2;
  const cy = h / 2;
  const radiusSq = (w * 0.45) * (w * 0.45);

  let total = 0;
  let cleared = 0;
  const step = 10;

  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= radiusSq) {
        total++;
        const alpha = data[(y * w + x) * 4 + 3];
        if (alpha < 70) cleared++;
      }
    }
  }
  return total ? cleared / total : 1;
}

function finishClearingFrost(fromRubbing = false) {
  if (!isFrosted) return;
  isFrosted = false;
  isRubbing = false;
  lastRubPoint = null;

  globeGlass.classList.remove("frosted");
  frostCanvas.classList.add("cleared");
  frostHint.classList.add("hidden-hint");
  shakeBtn.textContent = "Agitar esfera";

  if (fromRubbing) {
    triggerHaptic([14, 24, 18]);
    playShakeChimes();
    const rect = globeGlass.getBoundingClientRect();
    spawnGoldenSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);

    if (currentStep === 0) {
      setMessageAnimated(DEFROSTED_PROMPT);
    }
  }
}

frostCanvas.addEventListener("pointerdown", (event) => {
  if (!isFrosted) return;

  initMobileSensors();
  if (!isPlayingMusic && !userPausedManually) {
    startMusic();
  }

  isRubbing = true;
  rubTravelDistance = 0;
  rubMoveCounter = 0;
  lastRubPoint = getFrostCoordinates(event);
});

frostCanvas.addEventListener("pointermove", (event) => {
  if (!isFrosted || !isRubbing) return;

  const pt = getFrostCoordinates(event);
  if (lastRubPoint) {
    const dist = Math.hypot(pt.x - lastRubPoint.x, pt.y - lastRubPoint.y);
    rubTravelDistance += dist;

    if (rubTravelDistance > 10) {
      frostHint.classList.add("hidden-hint");
      eraseFrostLine(lastRubPoint, pt);
      rubMoveCounter++;

      if (rubMoveCounter % 5 === 0 && estimateFrostClearedRatio() >= 0.34) {
        suppressClickBriefly();
        finishClearingFrost(true);
      }
    }
  }
  lastRubPoint = pt;
});

function stopRubbing() {
  if (!isRubbing) return;
  isRubbing = false;
  lastRubPoint = null;

  if (rubTravelDistance > 18) {
    suppressClickBriefly();
    if (isFrosted && estimateFrostClearedRatio() >= 0.34) {
      finishClearingFrost(true);
    }
  }
}

frostCanvas.addEventListener("pointerup", stopRubbing);
frostCanvas.addEventListener("pointercancel", stopRubbing);
window.addEventListener("pointerup", stopRubbing);

drawInitialFrost();

/* =========================================================
   Nieve exterior + destellos dorados (pausados en modo 3D)
   ========================================================= */
let ambientFlakes = [];
const sparkles = [];

function resizeFullCanvases() {
  ambientSnowCanvas.width = window.innerWidth;
  ambientSnowCanvas.height = window.innerHeight;
  sparkleCanvas.width = window.innerWidth;
  sparkleCanvas.height = window.innerHeight;

  const count = prefersReducedMotion()
    ? 20
    : Math.min(55, Math.floor(window.innerWidth / 24));

  ambientFlakes = Array.from({ length: count }, () => ({
    x: Math.random() * ambientSnowCanvas.width,
    y: Math.random() * ambientSnowCanvas.height,
    r: 0.9 + Math.random() * 2.1,
    vy: 0.22 + Math.random() * 0.52,
    vx: (Math.random() - 0.5) * 0.25,
    alpha: 0.14 + Math.random() * 0.26,
    phase: Math.random() * Math.PI * 2
  }));
}

function spawnGoldenSparkles(originX, originY, amount = 34) {
  for (let i = 0; i < amount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.1 + Math.random() * 4.2;
    sparkles.push({
      x: originX + (Math.random() - 0.5) * 32,
      y: originY + (Math.random() - 0.5) * 24,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.3,
      size: 2 + Math.random() * 3.6,
      life: 1,
      decay: 0.014 + Math.random() * 0.016,
      hue: Math.random() > 0.35 ? "#ffe2a4" : "#f7b955"
    });
  }
}

function drawSparkleStar(ctx, x, y, r, alpha, color) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.fillStyle = color;
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.lineTo(0, -r);
    ctx.lineTo(r * 0.32, -r * 0.32);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function animateAmbientAndSparkles() {
  if (!isExplore3DOpen) {
    ambientCtx.clearRect(0, 0, ambientSnowCanvas.width, ambientSnowCanvas.height);
    const speedFactor = prefersReducedMotion() ? 0.45 : 1;

    for (const f of ambientFlakes) {
      f.phase += 0.012 * speedFactor;
      f.x += (f.vx + Math.sin(f.phase) * 0.22) * speedFactor;
      f.y += f.vy * speedFactor;

      if (f.y > ambientSnowCanvas.height + 6) {
        f.y = -6;
        f.x = Math.random() * ambientSnowCanvas.width;
      }
      if (f.x < -6) f.x = ambientSnowCanvas.width + 6;
      if (f.x > ambientSnowCanvas.width + 6) f.x = -6;

      ambientCtx.beginPath();
      ambientCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ambientCtx.fillStyle = `rgba(255, 246, 232, ${f.alpha})`;
      ambientCtx.fill();
    }

    sparkleCtx.clearRect(0, 0, sparkleCanvas.width, sparkleCanvas.height);
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.045;
      s.vx *= 0.985;
      s.life -= s.decay;

      if (s.life <= 0) {
        sparkles.splice(i, 1);
        continue;
      }

      drawSparkleStar(sparkleCtx, s.x, s.y, s.size, s.life, s.hue);
    }
  }

  requestAnimationFrame(animateAmbientAndSparkles);
}

resizeFullCanvases();
window.addEventListener("resize", () => {
  resizeFullCanvases();
  resizeExplore3D();
});
animateAmbientAndSparkles();

/* =========================================================
   Nieve interior 2D con gravedad realista + remolino
   ========================================================= */
const FLAKE_COUNT = 104;
const flakes = [];
let swirlEnergy = 0;

function createFlake(randomY = true) {
  return {
    x: Math.random() * snowCanvas.width,
    y: randomY ? Math.random() * snowCanvas.height : -6,
    r: 1.1 + Math.random() * 2.8,
    vx: (Math.random() - 0.5) * 0.35,
    vy: 0.35 + Math.random() * 0.65,
    alpha: 0.44 + Math.random() * 0.54,
    driftPhase: Math.random() * Math.PI * 2
  };
}

for (let i = 0; i < FLAKE_COUNT; i++) {
  flakes.push(createFlake(true));
}

function triggerSnowBurst() {
  swirlEnergy = 1.15;
  const cx = snowCanvas.width / 2;
  const cy = snowCanvas.height / 2;

  flakes.forEach((f) => {
    const angle = Math.atan2(f.y - cy, f.x - cx) + (Math.random() - 0.5) * 1.4;
    const speed = 3 + Math.random() * 4.8;
    f.vx = Math.cos(angle) * speed + (Math.random() - 0.5) * 2.8;
    f.vy = -Math.abs(Math.sin(angle) * speed) - (1.4 + Math.random() * 3.1);
  });
}

function animateSnow() {
  if (!isExplore3DOpen) {
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);

    snowCtx.save();
    snowCtx.beginPath();
    snowCtx.arc(snowCanvas.width / 2, snowCanvas.height / 2, snowCanvas.width / 2, 0, Math.PI * 2);
    snowCtx.clip();

    const cx = snowCanvas.width / 2;
    const cy = snowCanvas.height / 2;
    swirlEnergy *= 0.965;

    for (const f of flakes) {
      f.driftPhase += 0.018;

      if (swirlEnergy > 0.03) {
        const dx = f.x - cx;
        const dy = f.y - cy;
        f.vx += -dy * 0.002 * swirlEnergy;
        f.vy += (dx * 0.0014 - 0.024) * swirlEnergy;
      }

      const targetVx = snowGravityX * (0.45 + f.r * 0.2);
      const targetVy = Math.max(0.22, snowGravityY * (0.55 + f.r * 0.28));

      f.vx += (targetVx - f.vx) * 0.04;
      f.vy += (targetVy - f.vy) * 0.036;

      f.x += f.vx + Math.sin(f.driftPhase) * 0.26;
      f.y += f.vy;

      if (f.y > snowCanvas.height + 8) {
        f.y = -8;
        f.x = Math.random() * snowCanvas.width;
      } else if (f.y < -18) {
        f.y = snowCanvas.height - 10;
      }

      if (f.x < -10) f.x = snowCanvas.width + 10;
      if (f.x > snowCanvas.width + 10) f.x = -10;

      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fillStyle = `rgba(255, 249, 238, ${f.alpha})`;
      snowCtx.fill();
    }

    snowCtx.restore();
  }

  requestAnimationFrame(animateSnow);
}

animateSnow();

/* =========================================================
   Parallax 2D + gravedad realista + sensores móviles
   ========================================================= */
function setParallaxAndGravity(nx, ny) {
  const clampedX = Math.max(-1, Math.min(1, nx));
  const clampedY = Math.max(-1, Math.min(1, ny));

  document.documentElement.style.setProperty("--px", clampedX.toFixed(3));
  document.documentElement.style.setProperty("--py", clampedY.toFixed(3));

  snowGravityX = clampedX * 1.15;
  snowGravityY = 0.58 + clampedY * 0.28;
}

window.addEventListener("mousemove", (event) => {
  if (isExplore3DOpen) return;
  const nx = (event.clientX / window.innerWidth - 0.5) * 2;
  const ny = (event.clientY / window.innerHeight - 0.5) * 2;
  setParallaxAndGravity(nx, ny);
});

window.addEventListener("mouseleave", () => {
  setParallaxAndGravity(0, 0);
});

function handleOrientation(event) {
  if (isExplore3DOpen) return;
  if (typeof event.gamma !== "number" || typeof event.beta !== "number") return;
  const nx = event.gamma / 28;
  const ny = (event.beta - 45) / 30;
  setParallaxAndGravity(nx, ny);
}

let lastMotionShakeTime = 0;
let lastAcc = { x: null, y: null, z: null };

function handleDeviceMotion(event) {
  if (isExplore3DOpen) return;
  const acc = event.accelerationIncludingGravity || event.acceleration;
  if (!acc || acc.x === null) return;

  if (lastAcc.x !== null) {
    const delta =
      Math.abs(acc.x - lastAcc.x) +
      Math.abs(acc.y - lastAcc.y) +
      Math.abs(acc.z - lastAcc.z);

    const now = Date.now();
    if (delta > 23 && now - lastMotionShakeTime > 1250) {
      lastMotionShakeTime = now;
      handleShake();
    }
  }

  lastAcc = { x: acc.x, y: acc.y, z: acc.z };
}

function initMobileSensors() {
  if (sensorsInitialized) return;
  sensorsInitialized = true;

  if (
    typeof DeviceMotionEvent !== "undefined" &&
    typeof DeviceMotionEvent.requestPermission === "function"
  ) {
    DeviceMotionEvent.requestPermission()
      .then((state) => {
        if (state === "granted") {
          window.addEventListener("devicemotion", handleDeviceMotion);
        }
      })
      .catch(() => {});
  } else if ("ondevicemotion" in window) {
    window.addEventListener("devicemotion", handleDeviceMotion);
  }

  if (
    typeof DeviceOrientationEvent !== "undefined" &&
    typeof DeviceOrientationEvent.requestPermission === "function"
  ) {
    DeviceOrientationEvent.requestPermission()
      .then((state) => {
        if (state === "granted") {
          window.addEventListener("deviceorientation", handleOrientation);
        }
      })
      .catch(() => {});
  } else if ("ondeviceorientation" in window) {
    window.addEventListener("deviceorientation", handleOrientation);
  }
}

/* =========================================================
   Web Audio API con fade-in / fade-out y volumen maestro
   ========================================================= */
const NOTE_FREQ = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77, C6: 1046.5
};

const MELODIES = {
  silentNight: {
    beat: 0.46,
    notes: [
      ["G4", 1.5, "C3"], ["A4", 0.5, null], ["G4", 1, null], ["E4", 3, "C3"],
      ["G4", 1.5, "C3"], ["A4", 0.5, null], ["G4", 1, null], ["E4", 3, "C3"],
      ["D5", 2, "G3"], ["D5", 1, null], ["B4", 3, "G3"],
      ["C5", 2, "C3"], ["C5", 1, null], ["G4", 3, "C3"],
      ["A4", 2, "F3"], ["A4", 1, null], ["C5", 1.5, "F3"], ["B4", 0.5, null], ["A4", 1, null],
      ["G4", 1.5, "C3"], ["A4", 0.5, null], ["G4", 1, null], ["E4", 3, "C3"],
      ["D5", 2, "G3"], ["D5", 1, null], ["F5", 1.5, "G3"], ["D5", 0.5, null], ["B4", 1, null],
      ["C5", 3, "C3"], ["E5", 3, "C3"],
      ["C5", 1.5, "C3"], ["G4", 0.5, null], ["E4", 1, null],
      ["G4", 1.5, "G3"], ["F4", 0.5, null], ["D4", 1, null],
      ["C4", 4.5, "C3"]
    ]
  },
  merryChristmas: {
    beat: 0.42,
    notes: [
      ["D4", 1, "G3"], ["G4", 1, "G3"], ["G4", 0.5, null], ["A4", 0.5, null], ["G4", 0.5, null], ["F4", 0.5, null],
      ["E4", 1, "C3"], ["E4", 1, null], ["E4", 1, null],
      ["A4", 1, "A3"], ["A4", 0.5, null], ["B4", 0.5, null], ["A4", 0.5, null], ["G4", 0.5, null],
      ["F4", 1, "D3"], ["D4", 1, null], ["D4", 1, null],
      ["B4", 1, "G3"], ["B4", 0.5, null], ["C5", 0.5, null], ["B4", 0.5, null], ["A4", 0.5, null],
      ["G4", 1, "E3"], ["E4", 1, null], ["D4", 0.5, null], ["D4", 0.5, null],
      ["E4", 1, "C3"], ["A4", 1, "D3"], ["F4", 1, null], ["G4", 3, "G3"]
    ]
  },
  winterWaltz: {
    beat: 0.48,
    notes: [
      ["E4", 1, "C3"], ["G4", 1, null], ["C5", 1, null],
      ["B4", 2, "G3"], ["G4", 1, null],
      ["A4", 1, "F3"], ["C5", 1, null], ["E5", 1, null],
      ["D5", 2, "G3"], ["B4", 1, null],
      ["C5", 1, "A3"], ["A4", 1, null], ["E4", 1, null],
      ["F4", 2, "F3"], ["A4", 1, null],
      ["G4", 1, "C3"], ["E4", 1, null], ["D4", 1, "G3"],
      ["C4", 3, "C3"]
    ]
  }
};

let audioCtx = null;
let masterGainNode = null;
let musicGainNode = null;
let sfxGainNode = null;

let isPlayingMusic = false;
let userPausedManually = false;
let currentMelodyKey =
  savedState.melody && MELODIES[savedState.melody] ? savedState.melody : "silentNight";
let masterVolume =
  typeof savedState.volume === "number" ? Math.max(0, Math.min(1, savedState.volume)) : 0.75;
let noteIndex = 0;
let musicTimerId = null;
let fadeStopTimerId = null;

melodySelect.value = currentMelodyKey;
volumeSlider.value = String(Math.round(masterVolume * 100));

function ensureAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();

    masterGainNode = audioCtx.createGain();
    masterGainNode.gain.setValueAtTime(Math.max(0.0001, masterVolume), audioCtx.currentTime);
    masterGainNode.connect(audioCtx.destination);

    musicGainNode = audioCtx.createGain();
    musicGainNode.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    musicGainNode.connect(masterGainNode);

    sfxGainNode = audioCtx.createGain();
    sfxGainNode.gain.setValueAtTime(1, audioCtx.currentTime);
    sfxGainNode.connect(masterGainNode);
  }

  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function rampMusicGain(targetValue, durationSec) {
  if (!audioCtx || !musicGainNode) return;
  const now = audioCtx.currentTime;
  const safeTarget = Math.max(0.0001, targetValue);
  musicGainNode.gain.cancelScheduledValues(now);
  musicGainNode.gain.setValueAtTime(Math.max(0.0001, musicGainNode.gain.value), now);
  musicGainNode.gain.linearRampToValueAtTime(safeTarget, now + durationSec);
}

function playMusicBoxNote(freq, durationSec, isBass = false) {
  if (!audioCtx || !musicGainNode || !freq) return;

  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const overtone = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const overtoneGain = audioCtx.createGain();

  osc.type = isBass ? "triangle" : "sine";
  osc.frequency.setValueAtTime(freq, now);

  overtone.type = "sine";
  overtone.frequency.setValueAtTime(freq * 2, now);
  overtoneGain.gain.setValueAtTime(isBass ? 0.02 : 0.14, now);

  const peakVolume = isBass ? 0.048 : 0.105;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakVolume, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(durationSec * 1.15, 0.45));

  osc.connect(gain);
  overtone.connect(overtoneGain);
  overtoneGain.connect(gain);
  gain.connect(musicGainNode);

  osc.start(now);
  overtone.start(now);

  const stopAt = now + Math.max(durationSec * 1.2, 0.5);
  osc.stop(stopAt);
  overtone.stop(stopAt);
}

function playShakeChimes() {
  const ctx = ensureAudioContext();
  if (!ctx || !sfxGainNode) return;

  const chimeNotes = [NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.B5, NOTE_FREQ.C6];
  chimeNotes.forEach((freq, i) => {
    const start = ctx.currentTime + i * 0.055;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.05, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);

    osc.connect(gain);
    gain.connect(sfxGainNode);
    osc.start(start);
    osc.stop(start + 0.6);
  });
}

function playRevealChord() {
  const ctx = ensureAudioContext();
  if (!ctx || !sfxGainNode) return;

  const chord = [NOTE_FREQ.C4, NOTE_FREQ.E4, NOTE_FREQ.G4, NOTE_FREQ.B4, NOTE_FREQ.D5, NOTE_FREQ.G5];
  chord.forEach((freq, i) => {
    const start = ctx.currentTime + i * 0.08;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.058, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.45);

    osc.connect(gain);
    gain.connect(sfxGainNode);
    osc.start(start);
    osc.stop(start + 1.5);
  });
}

function playSushiChime() {
  const ctx = ensureAudioContext();
  if (!ctx || !sfxGainNode) return;

  [NOTE_FREQ.G5, NOTE_FREQ.C6].forEach((freq, idx) => {
    const start = ctx.currentTime + idx * 0.075;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.06, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.36);
    osc.connect(gain);
    gain.connect(sfxGainNode);
    osc.start(start);
    osc.stop(start + 0.4);
  });
}

function scheduleNextNote() {
  if (!isPlayingMusic) return;

  const melody = MELODIES[currentMelodyKey];
  const [melodyNote, beats, bassNote] = melody.notes[noteIndex];
  const durationSec = beats * melody.beat;

  playMusicBoxNote(NOTE_FREQ[melodyNote], durationSec, false);
  if (bassNote) {
    playMusicBoxNote(NOTE_FREQ[bassNote], durationSec * 1.5, true);
  }

  noteIndex = (noteIndex + 1) % melody.notes.length;
  musicTimerId = setTimeout(scheduleNextNote, durationSec * 1000);
}

function startMusic() {
  ensureAudioContext();
  clearTimeout(fadeStopTimerId);
  if (isPlayingMusic) return;

  isPlayingMusic = true;
  audioToggle.classList.add("playing");
  audioToggle.setAttribute("aria-pressed", "true");
  audioToggle.querySelector(".audio-label").textContent = "Pausar";

  rampMusicGain(1, 0.7);
  scheduleNextNote();
}

function stopMusic() {
  if (!isPlayingMusic) return;
  isPlayingMusic = false;
  clearTimeout(musicTimerId);

  audioToggle.classList.remove("playing");
  audioToggle.setAttribute("aria-pressed", "false");
  audioToggle.querySelector(".audio-label").textContent = "Música";

  rampMusicGain(0.0001, 0.42);
}

function toggleMusic() {
  if (!isPlayingMusic) {
    userPausedManually = false;
    noteIndex = 0;
    startMusic();
  } else {
    userPausedManually = true;
    stopMusic();
  }
}

melodySelect.addEventListener("change", () => {
  currentMelodyKey = melodySelect.value;
  saveStatePatch({ melody: currentMelodyKey });

  if (isPlayingMusic) {
    clearTimeout(musicTimerId);
    rampMusicGain(0.0001, 0.25);
    clearTimeout(fadeStopTimerId);
    fadeStopTimerId = setTimeout(() => {
      if (!isPlayingMusic) return;
      noteIndex = 0;
      rampMusicGain(1, 0.5);
      scheduleNextNote();
    }, 260);
  } else {
    noteIndex = 0;
  }
});

volumeSlider.addEventListener("input", () => {
  masterVolume = Number(volumeSlider.value) / 100;
  saveStatePatch({ volume: masterVolume });

  if (audioCtx && masterGainNode) {
    const now = audioCtx.currentTime;
    masterGainNode.gain.cancelScheduledValues(now);
    masterGainNode.gain.setTargetAtTime(Math.max(0.0001, masterVolume), now, 0.04);
  }
});

/* =========================================================
   Progresión de escena, huellas, atmósfera y texto gradual
   ========================================================= */
function updateAtmosphere(step) {
  const ratio = step / MESSAGES.length;
  const opacity = (0.36 + ratio * 0.62).toFixed(2);
  const scale = (0.88 + ratio * 0.46).toFixed(2);
  const skyWarmth = (ratio * 0.94).toFixed(2);

  document.documentElement.style.setProperty("--lamp-opacity", opacity);
  document.documentElement.style.setProperty("--lamp-scale", scale);
  document.documentElement.style.setProperty("--sky-warmth", skyWarmth);

  footprintSteps.forEach((group, idx) => {
    group.classList.toggle("visible", idx < step);
  });
}

function updateDots(step) {
  dots.forEach((dot, idx) => {
    dot.classList.toggle("active", idx < step);
  });
}

function renderProgressiveMessage(text) {
  messageText.innerHTML = "";
  const words = text.split(" ");
  const fragment = document.createDocumentFragment();
  words.forEach((word, index) => {
    const span = document.createElement("span");
    span.className = "word-reveal";
    span.textContent = word;
    span.style.animationDelay = `${Math.min(index * 26, 680)}ms`;
    fragment.appendChild(span);
  });
  messageText.appendChild(fragment);
}

function setMessageAnimated(newText) {
  messageText.classList.add("fade-out");
  setTimeout(() => {
    renderProgressiveMessage(newText);
    messageText.classList.remove("fade-out");
  }, 190);
}

function showMemoryBar() {
  memoryBar.classList.remove("hidden");
}

function triggerVisualShake() {
  globeWrapper.classList.remove("shaking");
  void globeWrapper.offsetWidth;
  globeWrapper.classList.add("shaking");

  clearTimeout(shakeAnimTimer);
  shakeAnimTimer = setTimeout(() => {
    globeWrapper.classList.remove("shaking");
  }, 630);
}

function handleShake() {
  if (isAnimatingShake) return;
  isAnimatingShake = true;

  initMobileSensors();
  if (!isPlayingMusic && !userPausedManually) {
    startMusic();
  }

  if (isFrosted) {
    finishClearingFrost(false);
  }

  triggerHaptic([16, 26, 12]);
  playShakeChimes();
  triggerVisualShake();
  triggerSnowBurst();

  if (currentStep < MESSAGES.length) {
    currentStep += 1;
    updateDots(currentStep);
    updateAtmosphere(currentStep);
    setMessageAnimated(MESSAGES[currentStep - 1]);

    if (currentStep === MESSAGES.length) {
      hasFinishedLetterFromGlobe = true;
      saveStatePatch({ completed: true });

      clearTimeout(finalRevealTimer);
      finalRevealTimer = setTimeout(() => {
        if (!hasFinishedLetterFromGlobe) return;

        signatureLine.classList.add("show");
        signatureLine.setAttribute("aria-hidden", "false");

        sushiSurprise.classList.add("visible");
        sushiSurprise.setAttribute("aria-hidden", "false");
        sushiSurprise.removeAttribute("tabindex");

        shakeBtn.textContent = "Agitar nieve";
        readAllBtn.classList.remove("hidden");
        explore3DBtn.disabled = false;
        explore3DBtn.classList.remove("hidden");
        resetBtn.classList.remove("hidden");
        showMemoryBar();

        triggerHaptic([18, 36, 28, 36, 16]);
        playRevealChord();

        const rect = sushiSurprise.getBoundingClientRect();
        const burstX = rect.width ? rect.left + rect.width / 2 : window.innerWidth / 2;
        const burstY = rect.height ? rect.top + rect.height / 2 : window.innerHeight / 2;
        spawnGoldenSparkles(burstX, burstY, 44);
      }, 380);
    }
  }

  clearTimeout(shakeCooldownTimer);
  shakeCooldownTimer = setTimeout(() => {
    isAnimatingShake = false;
  }, 420);
}

function resetExperience() {
  clearTimeout(finalRevealTimer);
  if (isExplore3DOpen) {
    closeExplore3D();
  }

  currentStep = 0;
  hasFinishedLetterFromGlobe = false;
  drawInitialFrost();

  updateDots(0);
  updateAtmosphere(0);
  setMessageAnimated(INITIAL_PROMPT);

  signatureLine.classList.remove("show");
  signatureLine.setAttribute("aria-hidden", "true");

  sushiSurprise.classList.remove("visible");
  sushiSurprise.setAttribute("aria-hidden", "true");
  sushiSurprise.setAttribute("tabindex", "-1");

  shakeBtn.textContent = "Desempañar y agitar";
  readAllBtn.classList.add("hidden");
  explore3DBtn.disabled = true;
  explore3DBtn.classList.add("hidden");
  resetBtn.classList.add("hidden");
}

/* =========================================================
   Carta completa + descarga PNG
   ========================================================= */
function populateLetterModal() {
  modalBody.innerHTML = "";
  MESSAGES.forEach((paragraph) => {
    const p = document.createElement("p");
    p.textContent = paragraph;
    modalBody.appendChild(p);
  });
}

function openLetterModal() {
  letterModal.classList.remove("hidden");
  closeModalBtn.focus();
}

function closeLetterModal() {
  letterModal.classList.add("hidden");
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[i] + " ";
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, currentY);
  return currentY + lineHeight;
}

async function downloadLetterAsImage() {
  triggerHaptic(14);
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1440;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  const outerGrad = ctx.createRadialGradient(width / 2, 220, 80, width / 2, height / 2, 920);
  outerGrad.addColorStop(0, "#591826");
  outerGrad.addColorStop(0.55, "#320c15");
  outerGrad.addColorStop(1, "#18050a");
  ctx.fillStyle = outerGrad;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(255, 226, 164, 0.35)";
  const bgStars = [
    [90, 95, 3], [980, 120, 3.5], [140, 1340, 2.5], [960, 1320, 3],
    [540, 42, 4], [260, 48, 2], [820, 48, 2]
  ];
  bgStars.forEach(([sx, sy, sr]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  });

  const pad = 74;
  const cardX = pad;
  const cardY = pad;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;

  const paperGrad = ctx.createLinearGradient(0, cardY, 0, cardY + cardH);
  paperGrad.addColorStop(0, "#fffaf0");
  paperGrad.addColorStop(1, "#f5e6cc");

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 32;
  ctx.fillStyle = paperGrad;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "#d9ad60";
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, cardX + 18, cardY + 18, cardW - 36, cardH - 36, 20);
  ctx.stroke();

  ctx.strokeStyle = "rgba(28, 71, 52, 0.25)";
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, cardX + 30, cardY + 30, cardW - 60, cardH - 60, 14);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#8f5c26";
  ctx.font = '600 22px "Quicksand", sans-serif';
  ctx.fillText("NAVIDAD  ·  25 DE DICIEMBRE", width / 2, cardY + 106);

  ctx.fillStyle = "#5c1824";
  ctx.font = '600 66px "Cormorant Garamond", Georgia, serif';
  ctx.fillText("Para Shin Ha-ri", width / 2, cardY + 186);

  ctx.strokeStyle = "rgba(185, 134, 59, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 140, cardY + 220);
  ctx.lineTo(width / 2 - 22, cardY + 220);
  ctx.moveTo(width / 2 + 22, cardY + 220);
  ctx.lineTo(width / 2 + 140, cardY + 220);
  ctx.stroke();

  ctx.fillStyle = "#c99642";
  ctx.font = "22px serif";
  ctx.fillText("✦", width / 2, cardY + 228);

  ctx.textAlign = "left";
  const textX = cardX + 78;
  const maxWidth = cardW - 156;
  let cursorY = cardY + 296;

  MESSAGES.forEach((paragraph, idx) => {
    const isLast = idx === MESSAGES.length - 1;
    if (isLast) {
      ctx.save();
      ctx.setLineDash([7, 7]);
      ctx.strokeStyle = "rgba(143, 92, 38, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(textX, cursorY - 12);
      ctx.lineTo(textX + maxWidth, cursorY - 12);
      ctx.stroke();
      ctx.restore();

      cursorY += 28;
      ctx.fillStyle = "#1c4734";
      ctx.font = 'italic 500 34px "Cormorant Garamond", Georgia, serif';
    } else {
      ctx.fillStyle = "#361d20";
      ctx.font = '500 35px "Cormorant Garamond", Georgia, serif';
    }

    cursorY = wrapCanvasText(ctx, paragraph, textX, cursorY, maxWidth, 48) + 26;
  });

  ctx.textAlign = "right";
  ctx.fillStyle = "#6b2d34";
  ctx.font = '500 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText("Con cariño,", cardX + cardW - 80, cardY + cardH - 134);

  ctx.fillStyle = "#5c1824";
  ctx.font = '400 72px "Great Vibes", cursive';
  ctx.fillText("Kang Tae-moo", cardX + cardW - 76, cardY + cardH - 68);

  const link = document.createElement("a");
  link.download = "carta-navidad-shin-ha-ri.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

/* =========================================================
   Modal de Vale de Sushi + descarga PNG
   ========================================================= */
function openSushiModal() {
  triggerHaptic(14);
  playSushiChime();

  sushiSurprise.classList.remove("hop");
  void sushiSurprise.offsetWidth;
  sushiSurprise.classList.add("hop");

  const rect = sushiSurprise.getBoundingClientRect();
  if (rect.width > 0) {
    spawnGoldenSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
  }

  sushiProgressNote.textContent = SUSHI_TRAINING_NOTES[sushiNoteIndex];
  sushiModal.classList.remove("hidden");
  closeSushiModalBtn.focus();
}

function closeSushiModal() {
  sushiModal.classList.add("hidden");
}

function showNextSushiNote() {
  triggerHaptic(12);
  playSushiChime();
  sushiNoteIndex = (sushiNoteIndex + 1) % SUSHI_TRAINING_NOTES.length;
  sushiProgressNote.textContent = SUSHI_TRAINING_NOTES[sushiNoteIndex];
}

function drawMiniSushiOnCanvas(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  ctx.strokeStyle = "#c9935b";
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-48, 28);
  ctx.lineTo(50, -8);
  ctx.moveTo(-44, 38);
  ctx.lineTo(54, 6);
  ctx.stroke();

  ctx.fillStyle = "#1d2f24";
  ctx.strokeStyle = "#101c15";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -34, -4, 68, 46, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fff9ef";
  ctx.beginPath();
  ctx.ellipse(0, -2, 34, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f27a54";
  ctx.beginPath();
  ctx.ellipse(-7, -2, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#7cb342";
  ctx.beginPath();
  ctx.ellipse(9, -3, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fff9ef";
  ctx.beginPath();
  ctx.arc(-12, 22, 2.7, 0, Math.PI * 2);
  ctx.arc(12, 22, 2.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#fff9ef";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, 26);
  ctx.quadraticCurveTo(0, 30, 4, 26);
  ctx.stroke();

  ctx.fillStyle = "#b91c2e";
  ctx.beginPath();
  ctx.moveTo(-22, -10);
  ctx.quadraticCurveTo(-4, -48, 28, -32);
  ctx.quadraticCurveTo(14, -22, 18, -10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#fff6ea";
  drawRoundedRect(ctx, -26, -15, 48, 10, 5);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(29, -32, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

async function downloadVoucherAsImage() {
  triggerHaptic(14);
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1200;
  const height = 760;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  const bg = ctx.createRadialGradient(width / 2, 180, 60, width / 2, height / 2, 740);
  bg.addColorStop(0, "#591826");
  bg.addColorStop(0.6, "#320c15");
  bg.addColorStop(1, "#18050a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const padX = 76;
  const padY = 66;
  const w = width - padX * 2;
  const h = height - padY * 2;

  const paper = ctx.createLinearGradient(0, padY, 0, padY + h);
  paper.addColorStop(0, "#fffaf0");
  paper.addColorStop(1, "#f3e2c5");

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 28;
  ctx.fillStyle = paper;
  drawRoundedRect(ctx, padX, padY, w, h, 26);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#2b0a12";
  ctx.beginPath();
  ctx.arc(padX, height / 2, 26, 0, Math.PI * 2);
  ctx.arc(padX + w, height / 2, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.setLineDash([12, 8]);
  ctx.strokeStyle = "#b9863b";
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, padX + 22, padY + 22, w - 44, h - 44, 18);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#1a4231";
  drawRoundedRect(ctx, width / 2 - 220, padY + 46, 440, 42, 21);
  ctx.fill();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe3a8";
  ctx.font = '600 18px "Quicksand", sans-serif';
  ctx.fillText("VALE NAVIDEÑO  ·  SIN VENCIMIENTO", width / 2, padY + 73);

  ctx.fillStyle = "#5c1824";
  ctx.font = '600 72px "Cormorant Garamond", Georgia, serif';
  ctx.fillText("Cita de Sushi", width / 2, padY + 170);

  ctx.fillStyle = "#4d262b";
  ctx.font = '500 26px "Quicksand", sans-serif';
  ctx.fillText(
    "Válido para Shin Ha-ri · Para canjear cuando el tiempo nos vuelva a encontrar",
    width / 2,
    padY + 222
  );

  drawMiniSushiOnCanvas(ctx, padX + 195, padY + 372, 1.35);

  const noteBoxX = padX + 330;
  const noteBoxY = padY + 278;
  const noteBoxW = w - 395;
  const noteBoxH = 190;

  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.strokeStyle = "rgba(185, 134, 59, 0.45)";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, noteBoxX, noteBoxY, noteBoxW, noteBoxH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c4734";
  ctx.font = '600 17px "Quicksand", sans-serif';
  ctx.fillText("REPORTE DEL APRENDIZ DE PALILLOS:", noteBoxX + 28, noteBoxY + 42);

  ctx.fillStyle = "#361d20";
  ctx.font = 'italic 500 31px "Cormorant Garamond", Georgia, serif';
  wrapCanvasText(
    ctx,
    SUSHI_TRAINING_NOTES[sushiNoteIndex],
    noteBoxX + 28,
    noteBoxY + 92,
    noteBoxW - 56,
    40
  );

  ctx.textAlign = "right";
  ctx.fillStyle = "#6b2d34";
  ctx.font = '500 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText("Firmado con cariño:", padX + w - 275, padY + h - 66);

  ctx.fillStyle = "#5c1824";
  ctx.font = '400 62px "Great Vibes", cursive';
  ctx.fillText("Kang Tae-moo", padX + w - 58, padY + h - 54);

  const link = document.createElement("a");
  link.download = "vale-sushi-shin-ha-ri.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

populateLetterModal();

if (savedState.completed) {
  showMemoryBar();
}

/* =========================================================
   EXPLORACIÓN 3D DENTRO DE LA ESFERA (Three.js + WASD / Joystick)
   Solo disponible tras haber leído los 5 pasos desde la esfera
   ========================================================= */
const DISCOVERY_POINTS = [
  {
    id: "cabin",
    x: 0,
    z: -0.9,
    radius: 2.9,
    tag: "La cabaña cálida",
    text: "Un refugio encendido en medio del invierno, aguardando con calma lo que estamos construyendo."
  },
  {
    id: "bench",
    x: -3.6,
    z: 1.8,
    radius: 2.3,
    tag: "La banca bajo la nieve",
    text: "Un buen lugar para sentarnos a hablar sin prisa cuando vuelva a llegar nuestro momento."
  },
  {
    id: "lamp",
    x: 3.6,
    z: 0.8,
    radius: 2.3,
    tag: "El farol de Navidad",
    text: "Su brillo fue creciendo con cada frase que agitaste en la esfera."
  },
  {
    id: "sushi3d",
    x: -5.1,
    z: 2.4,
    radius: 2.0,
    tag: "Detalle escondido · Sushi",
    text: "Confirmado también aquí dentro: sigo entrenando con los palillos para nuestra cita."
  }
];

let scene3D = null;
let camera3D = null;
let renderer3D = null;
let anim3DFrameId = null;
let last3DTime = 0;

let snow3DPoints = null;
let snow3DVelocities = [];
let smoke3DPuffs = [];
let tree3DLights = [];
let sushi3DGroup = null;
let cabinLight3D = null;

const playerPos = { x: 0, y: 1.55, z: 6.4 };
let playerYaw = 0;
let playerPitch = 0.04;
let bobPhase = 0;

const keysPressed = {
  w: false,
  a: false,
  s: false,
  d: false,
  arrowup: false,
  arrowdown: false,
  arrowleft: false,
  arrowright: false
};

let joystickInput = { x: 0, y: 0 };
let joystickPointerId = null;
let lookPointerId = null;
let lastLookPos = { x: 0, y: 0 };
let isJoystickVisible = false;
let currentDiscoveryId = null;

function createPineTree3D(scale = 1) {
  const tree = new THREE.Group();

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b2e21, roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.9, 8), trunkMat);
  trunk.position.y = 0.45;
  trunk.castShadow = true;
  tree.add(trunk);

  const foliageColors = [0x123023, 0x173b2c, 0x1e4d39];
  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.85 });

  const tiers = [
    { r: 1.25, h: 1.65, y: 1.55 },
    { r: 0.98, h: 1.45, y: 2.45 },
    { r: 0.68, h: 1.25, y: 3.25 }
  ];

  tiers.forEach((t, idx) => {
    const coneMat = new THREE.MeshStandardMaterial({
      color: foliageColors[idx],
      roughness: 0.85
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 9), coneMat);
    cone.position.y = t.y;
    cone.castShadow = true;
    cone.receiveShadow = true;
    tree.add(cone);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(t.r * 0.56, t.h * 0.44, 9), snowCapMat);
    cap.position.y = t.y + t.h * 0.3;
    tree.add(cap);
  });

  const bulbColors = [0xffd166, 0xff9f68, 0xffe8a3, 0xff758f];
  for (let i = 0; i < 7; i++) {
    const tierY = 1.15 + Math.random() * 2.15;
    const radiusAtY = Math.max(0.28, (3.85 - tierY) * 0.36);
    const angle = (i / 7) * Math.PI * 2 + Math.random() * 0.4;
    const color = bulbColors[i % bulbColors.length];
    const bulbMat = new THREE.MeshBasicMaterial({ color });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), bulbMat);
    bulb.position.set(Math.cos(angle) * radiusAtY, tierY, Math.sin(angle) * radiusAtY);
    tree.add(bulb);
    tree3DLights.push({ mesh: bulb, phase: Math.random() * Math.PI * 2, speed: 1.6 + Math.random() * 1.4 });
  }

  tree.scale.setScalar(scale);
  return tree;
}

function createCabin3D() {
  const cabin = new THREE.Group();

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7a4228, roughness: 0.88 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x472115, roughness: 0.9 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.8 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6b514a, roughness: 0.95 });
  const windowMat = new THREE.MeshBasicMaterial({ color: 0xffe18d });

  const body = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 3.4), woodMat);
  body.position.y = 1.25;
  body.castShadow = true;
  body.receiveShadow = true;
  cabin.add(body);

  [[-2.08, -1.68], [2.08, -1.68], [-2.08, 1.68], [2.08, 1.68]].forEach(([bx, bz]) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 0.18), darkWoodMat);
    beam.position.set(bx, 1.27, bz);
    cabin.add(beam);
  });

  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.18, 4.1), darkWoodMat);
  roofLeft.position.set(-1.12, 3.05, 0);
  roofLeft.rotation.z = 0.56;
  roofLeft.castShadow = true;
  cabin.add(roofLeft);

  const roofRight = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.18, 4.1), darkWoodMat);
  roofRight.position.set(1.12, 3.05, 0);
  roofRight.rotation.z = -0.56;
  roofRight.castShadow = true;
  cabin.add(roofRight);

  const snowRoofL = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.16, 4.18), snowMat);
  snowRoofL.position.set(-1.16, 3.19, 0);
  snowRoofL.rotation.z = 0.56;
  cabin.add(snowRoofL);

  const snowRoofR = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.16, 4.18), snowMat);
  snowRoofR.position.set(1.16, 3.19, 0);
  snowRoofR.rotation.z = -0.56;
  cabin.add(snowRoofR);

  const gableGeo = new THREE.ConeGeometry(2.2, 1.35, 4);
  const gable = new THREE.Mesh(gableGeo, woodMat);
  gable.rotation.y = Math.PI / 4;
  gable.scale.set(1.32, 1, 1.08);
  gable.position.set(0, 3.12, 0);
  cabin.add(gable);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.8, 0.68), stoneMat);
  chimney.position.set(1.15, 3.6, -0.55);
  chimney.castShadow = true;
  cabin.add(chimney);

  const chimneySnow = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.14, 0.8), snowMat);
  chimneySnow.position.set(1.15, 4.52, -0.55);
  cabin.add(chimneySnow);

  smoke3DPuffs = [];
  for (let i = 0; i < 6; i++) {
    const puffMat = new THREE.MeshBasicMaterial({
      color: 0xfff4e4,
      transparent: true,
      opacity: 0.35
    });
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), puffMat);
    cabin.add(puff);
    smoke3DPuffs.push({ mesh: puff, progress: i / 6 });
  }

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.55, 0.1), darkWoodMat);
  door.position.set(0, 0.78, 1.72);
  cabin.add(door);

  const wreath = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.06, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0x1f5c3e, roughness: 0.8 })
  );
  wreath.position.set(0, 1.12, 1.79);
  cabin.add(wreath);

  const bow = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xc92a3e })
  );
  bow.position.set(0, 1.32, 1.81);
  cabin.add(bow);

  const step = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.18, 0.65), stoneMat);
  step.position.set(0, 0.09, 1.98);
  cabin.add(step);

  const addWindow = (x, y, z, rotY = 0, w = 0.78, h = 0.78) => {
    const winGroup = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.08), darkWoodMat);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), windowMat);
    pane.position.z = 0.045;
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.09), darkWoodMat);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.09), darkWoodMat);
    winGroup.add(frame, pane, barV, barH);
    winGroup.position.set(x, y, z);
    winGroup.rotation.y = rotY;
    cabin.add(winGroup);
  };

  addWindow(-1.25, 1.35, 1.71, 0);
  addWindow(1.25, 1.35, 1.71, 0);
  addWindow(0, 2.75, 1.56, 0, 0.56, 0.56);
  addWindow(-2.11, 1.35, 0, -Math.PI / 2, 0.86, 0.78);
  addWindow(2.11, 1.35, 0, Math.PI / 2, 0.86, 0.78);

  cabinLight3D = new THREE.PointLight(0xffb85c, 1.7, 11, 1.6);
  cabinLight3D.position.set(0, 1.6, 2.6);
  cabin.add(cabinLight3D);

  cabin.position.set(0, 0, -3.2);
  return cabin;
}

function createBench3D() {
  const bench = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7d422a, roughness: 0.85 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x3b1e14, roughness: 0.9 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.8 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.58), woodMat);
  seat.position.y = 0.52;
  seat.castShadow = true;
  bench.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.09), woodMat);
  back.position.set(0, 0.9, -0.24);
  back.rotation.x = -0.14;
  back.castShadow = true;
  bench.add(back);

  const snowStrip = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.06, 0.12), snowMat);
  snowStrip.position.set(0, 1.12, -0.27);
  bench.add(snowStrip);

  [[-0.78, -0.2], [0.78, -0.2], [-0.78, 0.2], [0.78, 0.2]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.1), legMat);
    leg.position.set(lx, 0.26, lz);
    bench.add(leg);
  });

  bench.position.set(-3.6, 0, 1.8);
  bench.rotation.y = 0.52;
  return bench;
}

function createStreetLamp3D() {
  const lamp = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x241714, roughness: 0.65, metalness: 0.35 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.35, 10), ironMat);
  base.position.y = 0.17;
  lamp.add(base);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.2, 10), ironMat);
  post.position.y = 1.8;
  post.castShadow = true;
  lamp.add(post);

  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.16, 0.48, 6),
    new THREE.MeshBasicMaterial({ color: 0xfff0b8 })
  );
  glass.position.y = 3.6;
  lamp.add(glass);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.28, 6), ironMat);
  cap.position.y = 3.96;
  lamp.add(cap);

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffd784, transparent: true, opacity: 0.2 })
  );
  halo.position.y = 3.6;
  lamp.add(halo);

  const light = new THREE.PointLight(0xffd27d, 2.2, 14, 1.5);
  light.position.set(0, 3.6, 0);
  light.castShadow = true;
  lamp.add(light);

  lamp.position.set(3.6, 0, 0.8);
  return lamp;
}

function createSecretSushi3D() {
  const container = new THREE.Group();

  const stump = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.52, 0.62, 12),
    new THREE.MeshStandardMaterial({ color: 0x5c3420, roughness: 0.9 })
  );
  stump.position.y = 0.31;
  stump.castShadow = true;
  container.add(stump);

  const stumpTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.05, 12),
    new THREE.MeshStandardMaterial({ color: 0xd9b38c, roughness: 0.85 })
  );
  stumpTop.position.y = 0.63;
  container.add(stumpTop);

  sushi3DGroup = new THREE.Group();
  sushi3DGroup.position.y = 0.88;

  const nori = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.36, 18),
    new THREE.MeshStandardMaterial({ color: 0x1a2e22, roughness: 0.85 })
  );
  sushi3DGroup.add(nori);

  const rice = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.26, 0.38, 18),
    new THREE.MeshStandardMaterial({ color: 0xfff9ef, roughness: 0.9 })
  );
  sushi3DGroup.add(rice);

  const salmon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.4, 12),
    new THREE.MeshStandardMaterial({ color: 0xf27a54, roughness: 0.6 })
  );
  salmon.position.set(-0.06, 0, 0);
  sushi3DGroup.add(salmon);

  const avocado = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.4, 10),
    new THREE.MeshStandardMaterial({ color: 0x7cb342, roughness: 0.7 })
  );
  avocado.position.set(0.09, 0, 0.04);
  sushi3DGroup.add(avocado);

  const hatCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.42, 12),
    new THREE.MeshStandardMaterial({ color: 0xb91c2e, roughness: 0.7 })
  );
  hatCone.position.set(0.04, 0.38, 0);
  hatCone.rotation.z = -0.22;
  sushi3DGroup.add(hatCone);

  const hatTrim = new THREE.Mesh(
    new THREE.TorusGeometry(0.21, 0.055, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff6ea, roughness: 0.9 })
  );
  hatTrim.rotation.x = Math.PI / 2;
  hatTrim.position.y = 0.21;
  sushi3DGroup.add(hatTrim);

  const pompon = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfff6ea })
  );
  pompon.position.set(0.13, 0.58, 0);
  sushi3DGroup.add(pompon);

  const chopMat = new THREE.MeshStandardMaterial({ color: 0xc9935b, roughness: 0.75 });
  const stick1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.9, 8), chopMat);
  stick1.rotation.z = Math.PI / 2.2;
  stick1.position.set(0, -0.14, 0.26);
  sushi3DGroup.add(stick1);

  const stick2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.9, 8), chopMat);
  stick2.rotation.z = Math.PI / 2.55;
  stick2.position.set(0, -0.16, 0.22);
  sushi3DGroup.add(stick2);

  container.add(sushi3DGroup);
  container.position.set(-5.1, 0, 2.4);
  return container;
}

function initExplore3DScene() {
  if (scene3D) return true;
  if (typeof window.THREE === "undefined") {
    return false;
  }

  scene3D = new THREE.Scene();
  scene3D.background = new THREE.Color(0x1b070e);
  scene3D.fog = new THREE.FogExp2(0x210912, 0.032);

  camera3D = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.1, 90);
  camera3D.rotation.order = "YXZ";

  renderer3D = new THREE.WebGLRenderer({
    canvas: explore3DCanvas,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer3D.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer3D.setSize(window.innerWidth, window.innerHeight);
  renderer3D.shadowMap.enabled = true;
  renderer3D.shadowMap.type = THREE.PCFSoftShadowMap;

  const hemiLight = new THREE.HemisphereLight(0xffe7c7, 0x3b1726, 0.65);
  scene3D.add(hemiLight);

  const moonLight = new THREE.DirectionalLight(0xffe9c9, 0.42);
  moonLight.position.set(8, 14, 6);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.width = 1024;
  moonLight.shadow.mapSize.height = 1024;
  scene3D.add(moonLight);

  const groundGeo = new THREE.CircleGeometry(14.5, 48);
  groundGeo.rotateX(-Math.PI / 2);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0xf7eee3,
    roughness: 0.92,
    metalness: 0.02
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.receiveShadow = true;
  scene3D.add(ground);

  const rimRing = new THREE.Mesh(
    new THREE.TorusGeometry(13.8, 0.35, 12, 64),
    new THREE.MeshStandardMaterial({ color: 0xd9ad60, roughness: 0.35, metalness: 0.65 })
  );
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = 0.08;
  scene3D.add(rimRing);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(14.2, 36, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0xffe8cc,
      transparent: true,
      opacity: 0.11,
      roughness: 0.15,
      metalness: 0.1,
      side: THREE.BackSide
    })
  );
  dome.position.y = 0.5;
  scene3D.add(dome);

  const starPositions = [];
  for (let i = 0; i < 240; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.46;
    const rad = 26 + Math.random() * 14;
    starPositions.push(
      rad * Math.sin(phi) * Math.cos(theta),
      rad * Math.cos(phi) + 2,
      rad * Math.sin(phi) * Math.sin(theta)
    );
  }
  const starsGeo = new THREE.BufferGeometry();
  starsGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(
    starsGeo,
    new THREE.PointsMaterial({ color: 0xffe9b5, size: 0.24, transparent: true, opacity: 0.85 })
  );
  scene3D.add(stars);

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(1.4, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xffefc2 })
  );
  moon.position.set(11, 14, -15);
  scene3D.add(moon);

  const footprintMat = new THREE.MeshStandardMaterial({ color: 0xd4beaa, roughness: 1 });
  const trailPoints = [
    [0, -0.8], [-0.45, -0.35], [-0.95, 0.05], [-1.45, 0.45],
    [-1.95, 0.88], [-2.45, 1.25], [-2.95, 1.55]
  ];
  trailPoints.forEach(([fx, fz], idx) => {
    const step = new THREE.Mesh(new THREE.CircleGeometry(0.16, 10), footprintMat);
    step.rotation.x = -Math.PI / 2;
    step.position.set(fx + (idx % 2 === 0 ? -0.08 : 0.08), 0.015, fz);
    scene3D.add(step);
  });

  scene3D.add(createCabin3D());
  scene3D.add(createBench3D());
  scene3D.add(createStreetLamp3D());
  scene3D.add(createSecretSushi3D());

  const treeCoords = [
    [-5.8, -2.5, 1.15], [-7.5, 0.8, 0.95], [-6.6, 5.2, 1.05],
    [-3.8, -7.2, 1.25], [0.4, -8.4, 1.1], [4.4, -7.0, 1.2],
    [6.5, -2.8, 1.12], [7.8, 1.4, 0.92], [6.4, 5.4, 1.05],
    [3.2, 8.6, 0.85], [-3.4, 8.8, 0.9]
  ];
  treeCoords.forEach(([tx, tz, sc]) => {
    const tree = createPineTree3D(sc);
    tree.position.set(tx, 0, tz);
    tree.rotation.y = Math.random() * Math.PI * 2;
    scene3D.add(tree);
  });

  const snowCount3D = 520;
  const snowPosArray = new Float32Array(snowCount3D * 3);
  snow3DVelocities = [];
  for (let i = 0; i < snowCount3D; i++) {
    const r = Math.sqrt(Math.random()) * 12.6;
    const ang = Math.random() * Math.PI * 2;
    snowPosArray[i * 3] = Math.cos(ang) * r;
    snowPosArray[i * 3 + 1] = Math.random() * 11.5;
    snowPosArray[i * 3 + 2] = Math.sin(ang) * r;
    snow3DVelocities.push({
      vy: 0.45 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2
    });
  }
  const snowGeo3D = new THREE.BufferGeometry();
  snowGeo3D.setAttribute("position", new THREE.BufferAttribute(snowPosArray, 3));
  snow3DPoints = new THREE.Points(
    snowGeo3D,
    new THREE.PointsMaterial({
      color: 0xfffaf2,
      size: 0.14,
      transparent: true,
      opacity: 0.85
    })
  );
  scene3D.add(snow3DPoints);

  resetPlayer3DPosition();
  return true;
}

function resetPlayer3DPosition() {
  playerPos.x = 0;
  playerPos.y = 1.55;
  playerPos.z = 6.4;
  playerYaw = 0;
  playerPitch = 0.04;
  bobPhase = 0;
  if (camera3D) {
    camera3D.position.set(playerPos.x, playerPos.y, playerPos.z);
    camera3D.rotation.set(playerPitch, playerYaw, 0, "YXZ");
  }
}

function resizeExplore3D() {
  if (!renderer3D || !camera3D || !isExplore3DOpen) return;
  camera3D.aspect = window.innerWidth / window.innerHeight;
  camera3D.updateProjectionMatrix();
  renderer3D.setSize(window.innerWidth, window.innerHeight);
}

function setJoystickVisibility(visible) {
  isJoystickVisible = visible;
  joystickZone.classList.toggle("hidden", !visible);
  toggleJoystickBtn.classList.toggle("active", visible);
  toggleJoystickBtn.setAttribute("aria-pressed", String(visible));

  if (visible) {
    exploreControlsHint.textContent = "Usa el joystick para caminar · Desliza la pantalla para mirar";
  } else {
    exploreControlsHint.textContent = "Usa WASD o flechas para caminar · Arrastra para mirar";
  }
}

function resolve3DCollisions(nextX, nextZ) {
  let x = nextX;
  let z = nextZ;

  const maxRadius = 11.2;
  const distFromCenter = Math.hypot(x, z);
  if (distFromCenter > maxRadius) {
    x = (x / distFromCenter) * maxRadius;
    z = (z / distFromCenter) * maxRadius;
  }

  const minX = -2.65;
  const maxX = 2.65;
  const minZ = -5.45;
  const maxZ = -0.95;

  if (x > minX && x < maxX && z > minZ && z < maxZ) {
    const pushLeft = Math.abs(x - minX);
    const pushRight = Math.abs(maxX - x);
    const pushBack = Math.abs(z - minZ);
    const pushFront = Math.abs(maxZ - z);
    const minPush = Math.min(pushLeft, pushRight, pushBack, pushFront);

    if (minPush === pushFront) z = maxZ;
    else if (minPush === pushBack) z = minZ;
    else if (minPush === pushLeft) x = minX;
    else x = maxX;
  }

  return { x, z };
}

function updateDiscoveryBanner() {
  let found = null;
  for (const point of DISCOVERY_POINTS) {
    const d = Math.hypot(playerPos.x - point.x, playerPos.z - point.z);
    if (d <= point.radius) {
      found = point;
      break;
    }
  }

  if (found) {
    if (currentDiscoveryId !== found.id) {
      currentDiscoveryId = found.id;
      discoveryTag.textContent = found.tag;
      discoveryText.textContent = found.text;
      exploreDiscovery.classList.remove("hidden");
    }
  } else if (currentDiscoveryId !== null) {
    currentDiscoveryId = null;
    exploreDiscovery.classList.add("hidden");
  }
}

function animateExplore3D(timestamp) {
  if (!isExplore3DOpen) return;

  const dt = Math.min(0.05, (timestamp - last3DTime) / 1000 || 0.016);
  last3DTime = timestamp;
  const elapsed = timestamp * 0.001;

  let moveForward =
    (keysPressed.w || keysPressed.arrowup ? 1 : 0) -
    (keysPressed.s || keysPressed.arrowdown ? 1 : 0) -
    joystickInput.y;

  let moveRight =
    (keysPressed.d || keysPressed.arrowright ? 1 : 0) -
    (keysPressed.a || keysPressed.arrowleft ? 1 : 0) +
    joystickInput.x;

  const mag = Math.hypot(moveForward, moveRight);
  if (mag > 1) {
    moveForward /= mag;
    moveRight /= mag;
  }

  if (mag > 0.04) {
    const speed = 3.8;
    const forwardX = -Math.sin(playerYaw);
    const forwardZ = -Math.cos(playerYaw);
    const rightX = Math.cos(playerYaw);
    const rightZ = -Math.sin(playerYaw);

    const nextX = playerPos.x + (forwardX * moveForward + rightX * moveRight) * speed * dt;
    const nextZ = playerPos.z + (forwardZ * moveForward + rightZ * moveRight) * speed * dt;

    const safePos = resolve3DCollisions(nextX, nextZ);
    playerPos.x = safePos.x;
    playerPos.z = safePos.z;

    bobPhase += dt * 7.5 * Math.min(1, mag);
    playerPos.y = 1.55 + Math.sin(bobPhase) * 0.045;
  } else {
    playerPos.y += (1.55 - playerPos.y) * 0.14;
  }

  camera3D.position.set(playerPos.x, playerPos.y, playerPos.z);
  camera3D.rotation.set(playerPitch, playerYaw, 0, "YXZ");

  if (snow3DPoints) {
    const posAttr = snow3DPoints.geometry.attributes.position;
    const arr = posAttr.array;
    for (let i = 0; i < snow3DVelocities.length; i++) {
      const v = snow3DVelocities[i];
      v.phase += dt * 1.1;
      arr[i * 3] += Math.sin(v.phase) * 0.14 * dt;
      arr[i * 3 + 1] -= v.vy * dt;
      if (arr[i * 3 + 1] < 0.08) {
        arr[i * 3 + 1] = 11.4;
      }
    }
    posAttr.needsUpdate = true;
  }

  smoke3DPuffs.forEach((p) => {
    p.progress = (p.progress + dt * 0.24) % 1;
    p.mesh.position.set(
      1.15 + Math.sin(p.progress * 5) * 0.18 + p.progress * 0.45,
      4.65 + p.progress * 2.4,
      -0.55 + Math.cos(p.progress * 4) * 0.12
    );
    const sc = 0.75 + p.progress * 1.4;
    p.mesh.scale.setScalar(sc);
    p.mesh.material.opacity = Math.sin(p.progress * Math.PI) * 0.34;
  });

  tree3DLights.forEach((item) => {
    const s = 0.78 + 0.34 * Math.sin(elapsed * item.speed + item.phase);
    item.mesh.scale.setScalar(s);
  });

  if (cabinLight3D) {
    cabinLight3D.intensity = 1.65 + Math.sin(elapsed * 5.2) * 0.14;
  }

  if (sushi3DGroup) {
    sushi3DGroup.position.y = 0.88 + Math.sin(elapsed * 2.3) * 0.05;
    sushi3DGroup.rotation.y = elapsed * 0.55;
  }

  updateDiscoveryBanner();
  renderer3D.render(scene3D, camera3D);
  anim3DFrameId = requestAnimationFrame(animateExplore3D);
}

function clearExploreInputs() {
  Object.keys(keysPressed).forEach((k) => {
    keysPressed[k] = false;
    if (keycapNodes[k]) keycapNodes[k].classList.remove("pressed");
  });
  joystickInput.x = 0;
  joystickInput.y = 0;
  joystickPointerId = null;
  lookPointerId = null;
  joystickBase.classList.remove("active");
  joystickKnob.style.transform = "translate(0px, 0px)";
}

function openExplore3D() {
  // Bloqueo estricto: solo permite abrir 3D si ya se leyeron todos los mensajes desde la esfera
  if (!hasFinishedLetterFromGlobe || currentStep < MESSAGES.length) {
    return;
  }

  triggerHaptic(16);
  playShakeChimes();

  explore3DModal.classList.remove("hidden");
  document.body.classList.add("explore-active");
  isExplore3DOpen = true;

  const ok = initExplore3DScene();
  if (!ok) {
    exploreFallback.classList.remove("hidden");
    return;
  }

  exploreFallback.classList.add("hidden");
  const useTouchUI = isTouchPrimaryDevice();
  setJoystickVisibility(useTouchUI);
  wasdIndicator.classList.toggle("hidden", useTouchUI);

  resizeExplore3D();
  last3DTime = performance.now();
  anim3DFrameId = requestAnimationFrame(animateExplore3D);
}

function closeExplore3D() {
  if (!isExplore3DOpen) return;
  isExplore3DOpen = false;
  cancelAnimationFrame(anim3DFrameId);
  clearExploreInputs();

  explore3DModal.classList.add("hidden");
  exploreDiscovery.classList.add("hidden");
  currentDiscoveryId = null;
  document.body.classList.remove("explore-active");
}

// Eventos de teclado WASD y flechas en modo 3D
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (isExplore3DOpen) {
      closeExplore3D();
      return;
    }
    if (!letterModal.classList.contains("hidden")) closeLetterModal();
    if (!sushiModal.classList.contains("hidden")) closeSushiModal();
    return;
  }

  if (!isExplore3DOpen) return;

  const key = event.key.toLowerCase();
  if (key in keysPressed) {
    keysPressed[key] = true;
    if (keycapNodes[key]) keycapNodes[key].classList.add("pressed");
    if (key.startsWith("arrow")) event.preventDefault();
  }
});

document.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  if (key in keysPressed) {
    keysPressed[key] = false;
    if (keycapNodes[key]) keycapNodes[key].classList.remove("pressed");
  }
});

window.addEventListener("blur", () => {
  if (isExplore3DOpen) clearExploreInputs();
});

// Eventos del Joystick virtual
function updateJoystickFromClient(clientX, clientY) {
  const rect = joystickBase.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const maxDist = rect.width * 0.38;

  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);

  if (dist > maxDist) {
    dx = (dx / dist) * maxDist;
    dy = (dy / dist) * maxDist;
  }

  joystickKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  joystickInput.x = dx / maxDist;
  joystickInput.y = dy / maxDist;
}

joystickBase.addEventListener("pointerdown", (event) => {
  if (!isExplore3DOpen) return;
  event.stopPropagation();
  joystickPointerId = event.pointerId;
  joystickBase.classList.add("active");
  if (joystickBase.setPointerCapture) {
    try {
      joystickBase.setPointerCapture(event.pointerId);
    } catch (_) {}
  }
  updateJoystickFromClient(event.clientX, event.clientY);
});

joystickBase.addEventListener("pointermove", (event) => {
  if (event.pointerId !== joystickPointerId) return;
  event.stopPropagation();
  updateJoystickFromClient(event.clientX, event.clientY);
});

function releaseJoystick(event) {
  if (event.pointerId !== joystickPointerId) return;
  joystickPointerId = null;
  joystickInput.x = 0;
  joystickInput.y = 0;
  joystickBase.classList.remove("active");
  joystickKnob.style.transform = "translate(0px, 0px)";
}

joystickBase.addEventListener("pointerup", releaseJoystick);
joystickBase.addEventListener("pointercancel", releaseJoystick);

// Rotación de cámara arrastrando sobre el lienzo 3D
explore3DCanvas.addEventListener("pointerdown", (event) => {
  if (!isExplore3DOpen || lookPointerId !== null) return;
  lookPointerId = event.pointerId;
  lastLookPos.x = event.clientX;
  lastLookPos.y = event.clientY;
  if (explore3DCanvas.setPointerCapture) {
    try {
      explore3DCanvas.setPointerCapture(event.pointerId);
    } catch (_) {}
  }
});

explore3DCanvas.addEventListener("pointermove", (event) => {
  if (!isExplore3DOpen || event.pointerId !== lookPointerId) return;

  const dx = event.clientX - lastLookPos.x;
  const dy = event.clientY - lastLookPos.y;
  lastLookPos.x = event.clientX;
  lastLookPos.y = event.clientY;

  const sensitivity = event.pointerType === "touch" ? 0.0052 : 0.0042;
  playerYaw -= dx * sensitivity;
  playerPitch -= dy * sensitivity;
  playerPitch = Math.max(-0.48, Math.min(0.88, playerPitch));
});

function releaseLook(event) {
  if (event.pointerId !== lookPointerId) return;
  lookPointerId = null;
}

explore3DCanvas.addEventListener("pointerup", releaseLook);
explore3DCanvas.addEventListener("pointercancel", releaseLook);

/* =========================================================
   Eventos globales de la experiencia principal
   ========================================================= */
globeWrapper.addEventListener("click", () => {
  if (suppressNextGlobeClick) {
    suppressNextGlobeClick = false;
    return;
  }
  handleShake();
});

globeWrapper.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    handleShake();
  }
});

shakeBtn.addEventListener("click", handleShake);
readAllBtn.addEventListener("click", openLetterModal);
explore3DBtn.addEventListener("click", openExplore3D);
resetBtn.addEventListener("click", resetExperience);
closeModalBtn.addEventListener("click", closeLetterModal);
downloadCardBtn.addEventListener("click", downloadLetterAsImage);

quickLetterBtn.addEventListener("click", openLetterModal);
quickVoucherBtn.addEventListener("click", openSushiModal);

sushiSurprise.addEventListener("click", openSushiModal);
closeSushiModalBtn.addEventListener("click", closeSushiModal);
nextSushiNoteBtn.addEventListener("click", showNextSushiNote);
downloadVoucherBtn.addEventListener("click", downloadVoucherAsImage);

toggleJoystickBtn.addEventListener("click", () => {
  setJoystickVisibility(!isJoystickVisible);
});
resetView3DBtn.addEventListener("click", () => {
  triggerHaptic(12);
  resetPlayer3DPosition();
});
closeExplore3DBtn.addEventListener("click", closeExplore3D);
fallbackCloseBtn.addEventListener("click", closeExplore3D);

audioToggle.addEventListener("click", toggleMusic);

letterModal.addEventListener("click", (event) => {
  if (event.target === letterModal) closeLetterModal();
});

sushiModal.addEventListener("click", (event) => {
  if (event.target === sushiModal) closeSushiModal();
});