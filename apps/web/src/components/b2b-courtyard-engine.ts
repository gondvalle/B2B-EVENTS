/**
 * Perspective-locked optical lighting & FX engine calibrated to
 * `/b2b/editorial/stage-finca-base.webp` (1344x756, 16:9 cloister courtyard).
 *
 * Renders 10 additive / physical layers directly onto high-DPI Canvas 2D so
 * toggling modules builds a single coherent party scene cumulatively at 60fps.
 */

export type CourtyardState = {
  ceremonia: boolean;
  coctel: boolean;
  sub: boolean;
  uplight: boolean;
  microLeds: boolean;
  bolas: boolean;
  saxo: boolean;
  violin: boolean;
  horaLoca: boolean;
  fuego: boolean;
  confeti: boolean;
  horaExtra: boolean;
  climax: boolean;
  splitX: number | null; // 0..1 when comparing Antes / Después, or null
};

type EngineOptions = {
  reducedMotion: boolean;
};

type SparkParticle = {
  fountainIdx: number;
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  hue: number;
  width: number;
};

type ConfettiParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  phase: number;
  phaseSpeed: number;
  tilt: number;
  tiltSpeed: number;
  colorIdx: number;
  life: number;
  maxLife: number;
};

type CryoPuff = {
  side: -1 | 1;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
};

type MirrorReflectionDot = {
  nx: number;
  ny: number;
  size: number;
  speedX: number;
  speedY: number;
  phase: number;
};

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Exact stone parapet cornice Y height for normalized horizontal X (0..1). */
function corniceY(nx: number): number {
  if (nx < 0.295) {
    return lerp(0.062, 0.268, nx / 0.295);
  }
  if (nx <= 0.705) {
    return 0.268;
  }
  return lerp(0.268, 0.012, clamp((nx - 0.705) / 0.245, 0, 1));
}

function buildSkyPath(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.beginPath();
  ctx.moveTo(w * 0.208, 0);
  ctx.lineTo(w * 0.295, h * 0.268);
  ctx.lineTo(w * 0.705, h * 0.268);
  ctx.lineTo(w * 0.945, 0);
  ctx.closePath();
}

function buildArchitectureBelowCornicePath(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  ctx.beginPath();
  ctx.moveTo(0, h * 0.062);
  ctx.lineTo(w * 0.295, h * 0.268);
  ctx.lineTo(w * 0.705, h * 0.268);
  ctx.lineTo(w * 0.955, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
}

function buildDancefloorPath(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  ctx.beginPath();
  ctx.moveTo(w * 0.308, h * 0.715);
  ctx.lineTo(w * 0.692, h * 0.715);
  ctx.lineTo(w * 0.886, h * 0.922);
  ctx.lineTo(w * 0.114, h * 0.922);
  ctx.closePath();
}

/** Deterministic PRNG for mirror-ball glints & stars so layout stays rock-steady. */
function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createCourtyardRenderer(
  canvas: HTMLCanvasElement,
  getState: () => CourtyardState,
  options: EngineOptions,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { redraw: () => {}, destroy: () => {} };

  let width = 1344;
  let height = 756;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let visible = true;
  let rafId = 0;
  let lastTs = performance.now();

  // Smoothed 0..1 optical dimmer values per layer
  const dim = {
    ceremonia: 0,
    coctel: 0,
    sub: 0,
    uplight: 0,
    microLeds: 0,
    bolas: 0,
    saxo: 0,
    violin: 0,
    horaLoca: 0,
    fuego: 0,
    confeti: 0,
    horaExtra: 0,
  };

  // Particle pools
  const sparks: SparkParticle[] = [];
  const confetti: ConfettiParticle[] = [];
  const cryoPuffs: CryoPuff[] = [];

  const confettiColors = ["#F4D38B", "#DCA348", "#FFF2CF", "#BA8232"];

  // Precomputed delicate night stars inside sky dome
  const starRng = makeRng(4207);
  const stars = Array.from({ length: 42 }, () => ({
    nx: 0.25 + starRng() * 0.54,
    ny: 0.02 + starRng() * 0.21,
    r: 0.65 + starRng() * 0.95,
    twinkleOffset: starRng() * Math.PI * 2,
  }));

  // Precomputed mirror-ball surface reflection glints (strictly below cornice)
  const dotRng = makeRng(9183);
  const mirrorDots: MirrorReflectionDot[] = Array.from({ length: 105 }, () => {
    const nx = 0.04 + dotRng() * 0.92;
    const minNy = corniceY(nx) + 0.03;
    const ny = minNy + dotRng() * (0.91 - minNy);
    return {
      nx,
      ny,
      size: 1.5 + dotRng() * 2.4,
      speedX: (dotRng() - 0.5) * 0.008,
      speedY: (dotRng() - 0.5) * 0.004,
      phase: dotRng() * Math.PI * 2,
    };
  });

  // 7 mirror balls suspended from grounded aluminum truss crossbar (`y: 0.212`)
  const clusterBalls = [
    { nx: 0.5, ny: 0.275, rRatio: 0.0195 },
    { nx: 0.472, ny: 0.298, rRatio: 0.0135 },
    { nx: 0.529, ny: 0.292, rRatio: 0.0145 },
    { nx: 0.453, ny: 0.265, rRatio: 0.0095 },
    { nx: 0.548, ny: 0.268, rRatio: 0.0105 },
    { nx: 0.486, ny: 0.328, rRatio: 0.0102 },
    { nx: 0.517, ny: 0.332, rRatio: 0.0088 },
  ];

  // 9 perspective-foreshortened catenary micro-LED spans across upper courtyard
  const catenarySpans = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8; // 0 (back upper eaves) -> 1 (front eaves)
    return {
      x1: lerp(0.285, 0.045, t),
      y1: corniceY(lerp(0.285, 0.045, t)) + 0.006,
      x2: lerp(0.715, 0.955, t),
      y2: corniceY(lerp(0.715, 0.955, t)) + 0.006,
      sag: lerp(0.028, 0.068, t),
      bulbs: Math.round(lerp(20, 34, t)),
      depth: t,
    };
  });

  const fountainAnchorsX = [0.335, 0.414, 0.586, 0.665];

  const syncSize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    const pw = Math.round(width * dpr);
    const ph = Math.round(height * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
  };

  const drawSingleMirrorBall = (
    cx: number,
    cy: number,
    radius: number,
    spinRad: number,
    opacity: number,
  ) => {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    // Base dark slate-warm glass sphere
    const baseGrad = ctx.createRadialGradient(
      cx - radius * 0.28,
      cy - radius * 0.35,
      radius * 0.08,
      cx,
      cy,
      radius,
    );
    baseGrad.addColorStop(0, "#f7e5be");
    baseGrad.addColorStop(0.32, "#9a825e");
    baseGrad.addColorStop(0.72, "#2f2c28");
    baseGrad.addColorStop(1, "#121114");
    ctx.fillStyle = baseGrad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    // Individual spherical mirror mosaic tiles
    const latBands = Math.max(5, Math.round(radius / 2.6));
    const lonCount = Math.max(10, Math.round((radius * 2.1) / 2.8));
    for (let li = -latBands; li <= latBands; li++) {
      const lat = (li / (latBands + 0.5)) * (Math.PI / 2);
      const yOff = Math.sin(lat) * radius;
      const ringR = Math.cos(lat) * radius;
      const tileH = (radius * 1.45) / (latBands * 2);

      for (let lj = 0; lj < lonCount; lj++) {
        const lon = (lj / lonCount) * Math.PI * 2 + spinRad;
        const cosLon = Math.cos(lon);
        if (cosLon < -0.1) continue;
        const xOff = Math.sin(lon) * ringR;
        const facetNoise = Math.sin(li * 12.7 + lj * 7.3);
        const rimHighlight = clamp(
          (cosLon * 0.55 + Math.cos(lat) * 0.35 + facetNoise * 0.35) * 0.9,
          0,
          1,
        );
        if (rimHighlight < 0.22) continue;

        const isHotGlint = rimHighlight > 0.78 && facetNoise > 0.25;
        ctx.fillStyle = isHotGlint
          ? `rgba(255, 248, 224, ${(0.88 * cosLon).toFixed(2)})`
          : lat > 0.1
            ? `rgba(226, 174, 96, ${(0.38 * rimHighlight * cosLon).toFixed(2)})`
            : `rgba(182, 206, 236, ${(0.3 * rimHighlight * cosLon).toFixed(2)})`;

        const tileW = Math.max(1.2, ((ringR * 2.8) / lonCount) * cosLon);
        ctx.fillRect(
          cx + xOff - tileW * 0.5,
          cy + yOff - tileH * 0.5,
          tileW,
          tileH * 0.86,
        );
      }
    }

    // Crisp rim shadow so sphere reads physically round
    ctx.strokeStyle = "rgba(8, 8, 10, 0.55)";
    ctx.lineWidth = Math.max(1, radius * 0.08);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  };

  const drawArchwaySpill = (
    cxRatio: number,
    cyRatio: number,
    rxRatio: number,
    ryRatio: number,
    intensity: number,
    colXRatio: number,
  ) => {
    if (intensity <= 0.01) return;
    const cx = width * cxRatio;
    const cy = height * cyRatio;
    const rad = width * rxRatio;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.scale(1, ryRatio / rxRatio);
    const scaledY = cy * (rxRatio / ryRatio);
    const g = ctx.createRadialGradient(cx, scaledY, rad * 0.05, cx, scaledY, rad);
    g.addColorStop(0, `rgba(255, 198, 118, ${(0.34 * intensity).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(232, 148, 62, ${(0.14 * intensity).toFixed(3)})`);
    g.addColorStop(1, "rgba(232, 148, 62, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, scaledY, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Subtle discrete matte-black speaker column tucked beside inner cloister arch pillar
    const sx = width * colXRatio;
    const baseY = height * 0.635;
    const topY = height * 0.515;
    const colW = Math.max(4, width * 0.0075);

    ctx.save();
    ctx.globalAlpha = intensity * 0.92;
    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(sx, baseY + 2, colW * 1.4, colW * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    // Compact base sub + sleek pole + top line-array bar
    ctx.fillStyle = "#121215";
    ctx.fillRect(sx - colW * 0.9, baseY - height * 0.026, colW * 1.8, height * 0.026);
    ctx.fillRect(sx - colW * 0.25, topY + height * 0.048, colW * 0.5, baseY - topY - height * 0.072);
    ctx.fillStyle = "#19191d";
    ctx.fillRect(sx - colW * 0.52, topY, colW * 1.04, height * 0.052);
    ctx.fillStyle = "rgba(223, 164, 83, 0.65)";
    ctx.fillRect(sx - 1, baseY - height * 0.008, 2, 1.5);
    ctx.restore();
  };

  const renderFrame = (now: number, dt: number, forceStaticSnapshot: boolean) => {
    const state = getState();

    // Update smoothed dimmer intensities
    const rate = forceStaticSnapshot ? 1 : 1 - Math.exp(-dt * 9.5);
    dim.ceremonia = lerp(dim.ceremonia, state.ceremonia ? 1 : 0, rate);
    dim.coctel = lerp(dim.coctel, state.coctel ? 1 : 0, rate);
    dim.sub = lerp(dim.sub, state.sub ? 1 : 0, rate);
    dim.uplight = lerp(dim.uplight, state.uplight ? 1 : 0, rate);
    dim.microLeds = lerp(dim.microLeds, state.microLeds ? 1 : 0, rate);
    dim.bolas = lerp(dim.bolas, state.bolas || state.climax ? 1 : 0, rate);
    dim.saxo = lerp(dim.saxo, state.saxo ? 1 : 0, rate);
    dim.violin = lerp(dim.violin, state.violin ? 1 : 0, rate);
    dim.horaLoca = lerp(dim.horaLoca, state.horaLoca || state.climax ? 1 : 0, rate);
    dim.fuego = lerp(dim.fuego, state.fuego || state.climax ? 1 : 0, rate);
    dim.confeti = lerp(dim.confeti, state.confeti || state.climax ? 1 : 0, rate);
    dim.horaExtra = lerp(dim.horaExtra, state.horaExtra ? 1 : 0, rate);

    const tSec = now * 0.001;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Optional 1:1 Before/After curtain clip (`x >= splitX * width`)
    if (state.splitX !== null) {
      ctx.beginPath();
      ctx.rect(width * state.splitX, 0, width * (1 - state.splitX), height);
      ctx.clip();
    }

    // =====================================================================
    // LAYER 1: Midnight 05:00 Sky Deepening + Subtle Stars (`horaExtra`)
    // =====================================================================
    if (dim.horaExtra > 0.01) {
      ctx.save();
      buildSkyPath(ctx, width, height);
      ctx.clip();
      ctx.fillStyle = `rgba(3, 6, 15, ${(0.52 * dim.horaExtra).toFixed(3)})`;
      ctx.fillRect(0, 0, width, height * 0.3);

      for (const s of stars) {
        const tw = 0.55 + 0.45 * Math.sin(tSec * 1.4 + s.twinkleOffset);
        ctx.fillStyle = `rgba(235, 240, 255, ${(tw * 0.42 * dim.horaExtra).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(width * s.nx, height * s.ny, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // =====================================================================
    // LAYER 2: Ceremony & Cocktail Archway Warm Spill + Column Speakers
    // =====================================================================
    drawArchwaySpill(0.165, 0.52, 0.08, 0.14, dim.ceremonia, 0.268);
    drawArchwaySpill(0.835, 0.52, 0.08, 0.14, dim.coctel, 0.732);

    // =====================================================================
    // LAYER 3: 12 Architectural Wireless Uplights (STRICTLY below cornice)
    // =====================================================================
    if (dim.uplight > 0.01) {
      ctx.save();
      buildArchitectureBelowCornicePath(ctx, width, height);
      ctx.clip();
      ctx.globalCompositeOperation = "screen";

      const pillarBases: { x: number; y: number; h: number; w: number; a: number }[] = [
        { x: 0.036, y: 0.785, h: 0.46, w: 0.068, a: 0.28 },
        { x: 0.175, y: 0.655, h: 0.34, w: 0.05, a: 0.24 },
        { x: 0.248, y: 0.642, h: 0.31, w: 0.044, a: 0.22 },
        { x: 0.342, y: 0.635, h: 0.3, w: 0.042, a: 0.2 },
        { x: 0.438, y: 0.635, h: 0.29, w: 0.04, a: 0.18 },
        { x: 0.562, y: 0.635, h: 0.29, w: 0.04, a: 0.18 },
        { x: 0.658, y: 0.635, h: 0.3, w: 0.042, a: 0.2 },
        { x: 0.752, y: 0.642, h: 0.31, w: 0.044, a: 0.22 },
        { x: 0.825, y: 0.655, h: 0.34, w: 0.05, a: 0.24 },
        { x: 0.955, y: 0.785, h: 0.46, w: 0.068, a: 0.28 },
      ];

      for (const p of pillarBases) {
        const bx = width * p.x;
        const by = height * p.y;
        const plumeH = height * p.h;
        const plumeW = width * p.w * 1.35;

        // Soft Gaussian vertical stone wash (zero hard-edged geometric trapezoids)
        ctx.save();
        ctx.translate(bx, by - plumeH * 0.42);
        ctx.scale(1, plumeH / plumeW);
        const wash = ctx.createRadialGradient(0, 0, plumeW * 0.04, 0, 0, plumeW);
        wash.addColorStop(0, `rgba(255, 206, 134, ${(p.a * 1.25 * dim.uplight).toFixed(3)})`);
        wash.addColorStop(0.38, `rgba(240, 162, 72, ${(p.a * 0.62 * dim.uplight).toFixed(3)})`);
        wash.addColorStop(0.72, `rgba(220, 128, 42, ${(p.a * 0.22 * dim.uplight).toFixed(3)})`);
        wash.addColorStop(1, "rgba(220, 128, 42, 0)");
        ctx.fillStyle = wash;
        ctx.beginPath();
        ctx.arc(0, 0, plumeW, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Physical compact wireless fixture lens glow at base
        const lens = ctx.createRadialGradient(bx, by, 0, bx, by, width * 0.017);
        lens.addColorStop(0, `rgba(255, 238, 198, ${(0.62 * dim.uplight).toFixed(3)})`);
        lens.addColorStop(0.4, `rgba(255, 190, 96, ${(0.24 * dim.uplight).toFixed(3)})`);
        lens.addColorStop(1, "rgba(255, 185, 92, 0)");
        ctx.fillStyle = lens;
        ctx.beginPath();
        ctx.arc(bx, by, width * 0.017, 0, Math.PI * 2);
        ctx.fill();
      }

      // Warm grazing up-lighting inside both foreground terracotta olive trees
      for (const tree of [
        { x: 0.106, potY: 0.655, crownY: 0.465 },
        { x: 0.892, potY: 0.655, crownY: 0.465 },
      ]) {
        const tx = width * tree.x;
        const cy = height * tree.crownY;
        const py = height * tree.potY;
        const tg = ctx.createRadialGradient(
          tx,
          py,
          width * 0.008,
          tx,
          cy + height * 0.08,
          width * 0.105,
        );
        tg.addColorStop(0, `rgba(255, 205, 118, ${(0.4 * dim.uplight).toFixed(3)})`);
        tg.addColorStop(0.55, `rgba(228, 146, 58, ${(0.18 * dim.uplight).toFixed(3)})`);
        tg.addColorStop(1, "rgba(228, 146, 58, 0)");
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(tx, cy + height * 0.08, width * 0.105, 0, Math.PI * 2);
        ctx.fill();
      }

      // Warm walnut DJ booth under-plinth glow + front brass lip reflection
      const boothGlow = ctx.createLinearGradient(0, height * 0.72, 0, height * 0.785);
      boothGlow.addColorStop(0, `rgba(255, 196, 108, ${(0.34 * dim.uplight).toFixed(3)})`);
      boothGlow.addColorStop(0.45, `rgba(232, 152, 66, ${(0.14 * dim.uplight).toFixed(3)})`);
      boothGlow.addColorStop(1, "rgba(232, 152, 66, 0)");
      ctx.fillStyle = boothGlow;
      ctx.fillRect(width * 0.43, height * 0.72, width * 0.14, height * 0.065);

      ctx.restore();

      // Grounded compact matte-black wireless uplight housings at pillar bases
      ctx.save();
      ctx.globalAlpha = dim.uplight;
      for (const p of pillarBases) {
        const bx = width * p.x;
        const by = height * p.y;
        const fw = Math.max(5, width * 0.0072);
        const fh = Math.max(7, height * 0.013);
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.beginPath();
        ctx.ellipse(bx, by + 1.5, fw * 0.9, fw * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#111114";
        ctx.fillRect(bx - fw * 0.5, by - fh, fw, fh);
        ctx.fillStyle = "#ffd990";
        ctx.fillRect(bx - fw * 0.36, by - fh, fw * 0.72, 1.8);
      }
      ctx.restore();
    }

    // =====================================================================
    // LAYER 4: Dual 18" Subwoofers Sitting Flush Beside Columns
    // =====================================================================
    if (dim.sub > 0.01) {
      for (const box of [
        { x: 0.346, w: 0.036 },
        { x: 0.618, w: 0.036 },
      ]) {
        const bx = width * box.x;
        const bw = width * box.w;
        const bh = height * 0.056;
        const by = height * 0.731 - bh;

        ctx.save();
        ctx.globalAlpha = dim.sub;

        // Ground shadow onto dark parquet floor
        ctx.fillStyle = "rgba(0, 0, 0, 0.56)";
        ctx.beginPath();
        ctx.ellipse(
          bx + bw * 0.5,
          height * 0.733,
          bw * 0.64,
          height * 0.009,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();

        // Matte acoustic cabinet
        ctx.fillStyle = "#101013";
        ctx.fillRect(bx, by, bw, bh);

        // Front acoustic perforated grille slightly recessed
        ctx.fillStyle = "#16161a";
        ctx.fillRect(bx + 2, by + 3, bw - 4, bh - 5);

        // Top bevel highlight catching sky light
        ctx.fillStyle = "rgba(246, 240, 228, 0.12)";
        ctx.fillRect(bx, by, bw, 1.4);

        // Subtle warm power indicator
        ctx.fillStyle = "#dfa453";
        ctx.fillRect(bx + bw - 5, by + 5, 2, 2);

        ctx.restore();
      }
    }

    // =====================================================================
    // LAYER 5: Architectural 2700K Micro-LED Catenary Canopy + Floor Bounce
    // =====================================================================
    if (dim.microLeds > 0.01) {
      ctx.save();

      // Gentle ambient reflection on dark wood dancefloor & stone cornices
      ctx.save();
      buildDancefloorPath(ctx, width, height);
      ctx.clip();
      ctx.globalCompositeOperation = "screen";
      const floorSheen = ctx.createRadialGradient(
        width * 0.5,
        height * 0.79,
        width * 0.02,
        width * 0.5,
        height * 0.81,
        width * 0.36,
      );
      floorSheen.addColorStop(0, `rgba(255, 198, 118, ${(0.22 * dim.microLeds).toFixed(3)})`);
      floorSheen.addColorStop(0.6, `rgba(232, 152, 64, ${(0.08 * dim.microLeds).toFixed(3)})`);
      floorSheen.addColorStop(1, "rgba(232, 152, 64, 0)");
      ctx.fillStyle = floorSheen;
      ctx.fillRect(0, height * 0.7, width, height * 0.25);
      ctx.restore();

      // Atmospheric upper sky warm veil from the LED grid
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const canopyGlow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.17,
        width * 0.04,
        width * 0.5,
        height * 0.18,
        width * 0.44,
      );
      canopyGlow.addColorStop(0, `rgba(255, 196, 110, ${(0.18 * dim.microLeds).toFixed(3)})`);
      canopyGlow.addColorStop(1, "rgba(255, 180, 80, 0)");
      ctx.fillStyle = canopyGlow;
      ctx.fillRect(0, 0, width, height * 0.45);
      ctx.restore();

      // Actual parabolic black suspension wires + glowing 2700K bulbs
      for (let sIdx = 0; sIdx < catenarySpans.length; sIdx++) {
        const span = catenarySpans[sIdx]!;
        const x1 = width * span.x1;
        const y1 = height * span.y1;
        const x2 = width * span.x2;
        const y2 = height * span.y2;
        const sagPx = height * span.sag;

        // Subtle physical wire
        ctx.strokeStyle = `rgba(18, 16, 14, ${(0.58 * dim.microLeds).toFixed(3)})`;
        ctx.lineWidth = lerp(0.6, 1.15, span.depth);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        const midX = (x1 + x2) * 0.5;
        const ctrlY = (y1 + y2) * 0.5 + sagPx * 2;
        ctx.quadraticCurveTo(midX, ctrlY, x2, y2);
        ctx.stroke();

        // Warm 2700K bulbs with subtle twinkle
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const bulbR = lerp(0.95, 2.05, span.depth) * (width / 1344);
        for (let b = 1; b < span.bulbs; b++) {
          const u = b / span.bulbs;
          const bx = lerp(x1, x2, u);
          const by = lerp(y1, y2, u) + sagPx * 4 * u * (1 - u);
          const shimmer =
            0.84 + 0.16 * Math.sin(tSec * 2.2 + sIdx * 1.9 + b * 0.85);
          const a = shimmer * dim.microLeds;

          // Outer amber bloom
          ctx.fillStyle = `rgba(232, 146, 52, ${(0.28 * a).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(bx, by, bulbR * 4.4, 0, Math.PI * 2);
          ctx.fill();

          // Inner warm halo
          ctx.fillStyle = `rgba(255, 214, 138, ${(0.62 * a).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(bx, by, bulbR * 2.0, 0, Math.PI * 2);
          ctx.fill();

          // Hot incandescent core
          ctx.fillStyle = `rgba(255, 248, 224, ${(0.98 * a).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(bx, by, bulbR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.restore();
    }

    // =====================================================================
    // LAYER 6: Grounded Aluminum Truss Gantry + Mirror Balls + Wall Glints
    // =====================================================================
    if (dim.bolas > 0.01) {
      const trussL = width * 0.292;
      const trussR = width * 0.708;
      const trussTopY = height * 0.212;
      const trussBotY = height * 0.722;
      const towerW = Math.max(7, width * 0.0105);
      const beamH = Math.max(8, height * 0.016);

      // Grounded matte-black aluminum lighting truss arch (weighted baseplates + towers + top beam)
      ctx.save();
      ctx.globalAlpha = dim.bolas;

      // Ground contact shadows under floor baseplates
      for (const tx of [trussL, trussR]) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
        ctx.beginPath();
        ctx.ellipse(tx, trussBotY + 2, towerW * 1.9, height * 0.011, 0, 0, Math.PI * 2);
        ctx.fill();

        // Heavy weighted steel baseplate
        ctx.fillStyle = "#0e0e11";
        ctx.fillRect(tx - towerW * 1.5, trussBotY - height * 0.009, towerW * 3, height * 0.009);
        ctx.fillStyle = "rgba(255, 224, 175, 0.16)";
        ctx.fillRect(tx - towerW * 1.5, trussBotY - height * 0.009, towerW * 3, 1);

        // Twin vertical aluminum chords
        ctx.strokeStyle = "#141418";
        ctx.lineWidth = Math.max(1.5, width * 0.0018);
        ctx.beginPath();
        ctx.moveTo(tx - towerW * 0.5, trussBotY - height * 0.008);
        ctx.lineTo(tx - towerW * 0.5, trussTopY);
        ctx.moveTo(tx + towerW * 0.5, trussBotY - height * 0.008);
        ctx.lineTo(tx + towerW * 0.5, trussTopY);
        ctx.stroke();

        // Internal zig-zag truss lattice catching subtle warm light
        ctx.strokeStyle = "rgba(218, 178, 122, 0.22)";
        ctx.lineWidth = Math.max(0.8, width * 0.0008);
        const steps = 18;
        ctx.beginPath();
        for (let s = 0; s < steps; s++) {
          const yA = lerp(trussTopY, trussBotY - height * 0.008, s / steps);
          const yB = lerp(trussTopY, trussBotY - height * 0.008, (s + 1) / steps);
          const xA = s % 2 === 0 ? tx - towerW * 0.48 : tx + towerW * 0.48;
          const xB = s % 2 === 0 ? tx + towerW * 0.48 : tx - towerW * 0.48;
          ctx.moveTo(xA, yA);
          ctx.lineTo(xB, yB);
        }
        ctx.stroke();
      }

      // Horizontal overhead box truss crossbar spanning between the two towers
      ctx.strokeStyle = "#141418";
      ctx.lineWidth = Math.max(1.8, width * 0.0022);
      ctx.beginPath();
      ctx.moveTo(trussL - towerW * 0.5, trussTopY);
      ctx.lineTo(trussR + towerW * 0.5, trussTopY);
      ctx.moveTo(trussL - towerW * 0.5, trussTopY + beamH);
      ctx.lineTo(trussR + towerW * 0.5, trussTopY + beamH);
      ctx.stroke();

      ctx.strokeStyle = "rgba(223, 178, 118, 0.24)";
      ctx.lineWidth = Math.max(0.8, width * 0.00085);
      const hSteps = 26;
      ctx.beginPath();
      for (let s = 0; s < hSteps; s++) {
        const xA = lerp(trussL, trussR, s / hSteps);
        const xB = lerp(trussL, trussR, (s + 1) / hSteps);
        const yA = s % 2 === 0 ? trussTopY : trussTopY + beamH;
        const yB = s % 2 === 0 ? trussTopY + beamH : trussTopY;
        ctx.moveTo(xA, yA);
        ctx.lineTo(xB, yB);
      }
      ctx.stroke();

      // Physical clamped pinspot housings + narrow warm shafts aiming at mirror cluster
      for (const spotX of [0.365, 0.635]) {
        const sx = width * spotX;
        const sy = trussTopY + beamH;
        ctx.fillStyle = "#101013";
        ctx.fillRect(sx - 4, sy - 3, 8, 9);
        ctx.fillStyle = "#ffe5ab";
        ctx.beginPath();
        ctx.arc(sx + (spotX < 0.5 ? 2 : -2), sy + 5, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Vertical black steel drop-wires straight from crossbar to each mirror ball
      ctx.strokeStyle = "rgba(18, 18, 22, 0.85)";
      ctx.lineWidth = Math.max(1, width * 0.0011);
      for (const ball of clusterBalls) {
        const bx = width * ball.nx;
        const by = height * ball.ny;
        ctx.beginPath();
        ctx.moveTo(bx, trussTopY + beamH);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }
      ctx.restore();

      // Soft warm pinspot cones originating cleanly from the truss clamps onto the balls
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const spotX of [0.365, 0.635]) {
        const ox = width * spotX;
        const oy = trussTopY + beamH + 4;
        const tx = width * 0.5;
        const ty = height * 0.285;
        const pg = ctx.createLinearGradient(ox, oy, tx, ty);
        pg.addColorStop(0, `rgba(255, 224, 158, ${(0.14 * dim.bolas).toFixed(3)})`);
        pg.addColorStop(1, `rgba(255, 228, 175, ${(0.03 * dim.bolas).toFixed(3)})`);
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.moveTo(ox - 2, oy);
        ctx.lineTo(ox + 2, oy);
        ctx.lineTo(tx, ty + height * 0.048);
        ctx.lineTo(tx, ty - height * 0.048);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Procedurally shaded 3D mirror mosaic balls
      const spin = tSec * 0.32;
      for (let i = 0; i < clusterBalls.length; i++) {
        const b = clusterBalls[i]!;
        drawSingleMirrorBall(
          width * b.nx,
          height * b.ny,
          width * b.rRatio,
          spin + i * 0.9,
          dim.bolas,
        );
      }

      // Reflected mirror glints STRICTLY clipped below cornice (walls, arches, floor)
      ctx.save();
      buildArchitectureBelowCornicePath(ctx, width, height);
      ctx.clip();
      ctx.globalCompositeOperation = "screen";
      for (const d of mirrorDots) {
        const px = ((d.nx + d.speedX * tSec) % 0.94 + 0.94) % 0.94 + 0.03;
        const py = d.ny + Math.sin(tSec * 0.7 + d.phase) * 0.008;
        const pulse = 0.55 + 0.45 * Math.sin(tSec * 1.8 + d.phase);
        const cx = width * px;
        const cy = height * py;
        const s = d.size * 1.25 * (width / 1344);
        const dg = ctx.createRadialGradient(cx, cy, 0, cx, cy, s);
        dg.addColorStop(0, `rgba(255, 246, 218, ${(0.55 * pulse * dim.bolas).toFixed(3)})`);
        dg.addColorStop(0.45, `rgba(245, 200, 128, ${(0.22 * pulse * dim.bolas).toFixed(3)})`);
        dg.addColorStop(1, "rgba(245, 200, 128, 0)");
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(cx, cy, s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // =====================================================================
    // LAYER 7: Eaves-Mounted Spotlights + Backlit Saxophonist & Violinist
    // =====================================================================
    if (dim.saxo > 0.01 || dim.violin > 0.01) {
      const livePerformers: {
        kind: "saxo" | "violin";
        lampX: number;
        lampY: number;
        px: number;
        py: number;
        hRatio: number;
        intensity: number;
      }[] = [];

      if (dim.saxo > 0.01) {
        livePerformers.push({
          kind: "saxo",
          lampX: 0.215,
          lampY: 0.215,
          px: 0.295,
          py: 0.805,
          hRatio: 0.232,
          intensity: dim.saxo,
        });
      }
      if (dim.violin > 0.01) {
        livePerformers.push({
          kind: "violin",
          lampX: 0.785,
          lampY: 0.215,
          px: 0.705,
          py: 0.805,
          hRatio: 0.224,
          intensity: dim.violin,
        });
      }

      for (const lp of livePerformers) {
        const ox = width * lp.lampX;
        const oy = height * lp.lampY;
        const tx = width * lp.px;
        const ty = height * lp.py;
        const ph = height * lp.hRatio;
        const pw = ph * 0.27;

        // 1. Physical matte-black spotlight housing clamped onto stone cloister balustrade
        ctx.save();
        ctx.globalAlpha = lp.intensity;
        ctx.fillStyle = "#0e0e11";
        ctx.fillRect(ox - 5, oy - 6, 10, 12);
        ctx.fillStyle = "#ffebb8";
        ctx.beginPath();
        ctx.arc(ox, oy + 4, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 2. Soft tungsten spotlight cone + golden wood dancefloor pool
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const poolRadius = width * 0.068;
        const coneGrad = ctx.createLinearGradient(ox, oy, tx, ty);
        coneGrad.addColorStop(0, `rgba(255, 228, 165, ${(0.24 * lp.intensity).toFixed(3)})`);
        coneGrad.addColorStop(0.7, `rgba(248, 198, 108, ${(0.1 * lp.intensity).toFixed(3)})`);
        coneGrad.addColorStop(1, "rgba(248, 198, 108, 0)");
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(ox - 3, oy + 3);
        ctx.lineTo(ox + 3, oy + 3);
        ctx.lineTo(tx + poolRadius * 0.85, ty);
        ctx.lineTo(tx - poolRadius * 0.85, ty);
        ctx.closePath();
        ctx.fill();

        ctx.save();
        ctx.translate(tx, ty + 2);
        ctx.scale(1, 0.34);
        const pool = ctx.createRadialGradient(0, 0, 2, 0, 0, poolRadius);
        pool.addColorStop(0, `rgba(255, 232, 168, ${(0.48 * lp.intensity).toFixed(3)})`);
        pool.addColorStop(0.55, `rgba(232, 162, 68, ${(0.18 * lp.intensity).toFixed(3)})`);
        pool.addColorStop(1, "rgba(232, 162, 68, 0)");
        ctx.fillStyle = pool;
        ctx.beginPath();
        ctx.arc(0, 0, poolRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.restore();

        // 3. Sculpted backlit musician silhouette + wooden-floor contact shadow
        ctx.save();
        ctx.globalAlpha = lp.intensity;

        // Ground shadow stretching diagonally across wood floor away from spot
        const shadowDir = lp.kind === "saxo" ? -1 : 1;
        ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
        ctx.beginPath();
        ctx.ellipse(
          tx + shadowDir * ph * 0.16,
          ty + 2,
          ph * 0.24,
          ph * 0.045,
          shadowDir * 0.14,
          0,
          Math.PI * 2,
        );
        ctx.fill();

        if (lp.kind === "saxo") {
          const sway = Math.sin(tSec * 2.1) * ph * 0.012;
          const headX = tx + sway * 0.6;
          const headY = ty - ph * 0.91;

          // Subtle ambient-warm dark chiaroscuro suit fill (blends into dusk stone lighting)
          const suitGrad = ctx.createLinearGradient(
            tx - pw * 0.45,
            ty - ph,
            tx + pw * 0.55,
            ty,
          );
          suitGrad.addColorStop(0, "#1c1612");
          suitGrad.addColorStop(0.55, "#0d0b0e");
          suitGrad.addColorStop(1, "#070709");

          ctx.fillStyle = suitGrad;
          ctx.beginPath();
          // Natural relaxed stride left leg
          ctx.moveTo(tx - pw * 0.34, ty - ph * 0.45);
          ctx.quadraticCurveTo(tx - pw * 0.36, ty - ph * 0.22, tx - pw * 0.42, ty);
          ctx.lineTo(tx - pw * 0.56, ty + 1);
          ctx.lineTo(tx - pw * 0.14, ty);
          ctx.lineTo(tx - pw * 0.04, ty - ph * 0.45);
          // Braced right leg
          ctx.lineTo(tx + pw * 0.04, ty - ph * 0.45);
          ctx.quadraticCurveTo(tx + pw * 0.14, ty - ph * 0.22, tx + pw * 0.24, ty);
          ctx.lineTo(tx + pw * 0.48, ty + 1);
          ctx.lineTo(tx + pw * 0.34, ty - ph * 0.06);
          ctx.quadraticCurveTo(tx + pw * 0.3, ty - ph * 0.24, tx + pw * 0.32, ty - ph * 0.45);
          ctx.closePath();
          ctx.fill();

          // Tailored torso tapering naturally from shoulders to waist
          ctx.beginPath();
          ctx.moveTo(tx - pw * 0.44 + sway, ty - ph * 0.79);
          ctx.quadraticCurveTo(tx + sway, ty - ph * 0.85, tx + pw * 0.44 + sway, ty - ph * 0.77);
          ctx.quadraticCurveTo(tx + pw * 0.34 + sway * 0.5, ty - ph * 0.58, tx + pw * 0.32, ty - ph * 0.44);
          ctx.lineTo(tx - pw * 0.34, ty - ph * 0.44);
          ctx.quadraticCurveTo(tx - pw * 0.38 + sway * 0.5, ty - ph * 0.58, tx - pw * 0.44 + sway, ty - ph * 0.79);
          ctx.closePath();
          ctx.fill();

          // Bent arms cradling saxophone forward-right
          ctx.strokeStyle = "#100e11";
          ctx.lineWidth = Math.max(4.2, pw * 0.26);
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(tx + pw * 0.26 + sway, ty - ph * 0.75);
          ctx.lineTo(tx + pw * 0.5 + sway, ty - ph * 0.62);
          ctx.lineTo(tx + pw * 0.32 + sway, ty - ph * 0.57);
          ctx.stroke();

          // Sculpted head tilted slightly back mid-phrase
          ctx.fillStyle = "#120f10";
          ctx.beginPath();
          ctx.ellipse(headX, headY, pw * 0.22, ph * 0.066, 0.14, 0, Math.PI * 2);
          ctx.fill();

          // Warm 2700K golden backlight rim along outer shoulder, jaw & sleeve
          ctx.strokeStyle = "rgba(255, 220, 148, 0.68)";
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(headX, headY, pw * 0.21, -Math.PI * 0.9, -Math.PI * 0.18);
          ctx.moveTo(tx - pw * 0.44 + sway, ty - ph * 0.79);
          ctx.quadraticCurveTo(tx - pw * 0.38, ty - ph * 0.58, tx - pw * 0.34, ty - ph * 0.46);
          ctx.stroke();

          // Gleaming curved brass tenor saxophone nested inside stance
          const saxGrad = ctx.createLinearGradient(
            tx + pw * 0.1 + sway,
            ty - ph * 0.82,
            tx + pw * 0.6 + sway,
            ty - ph * 0.5,
          );
          saxGrad.addColorStop(0, "#fff4cf");
          saxGrad.addColorStop(0.5, "#dfa453");
          saxGrad.addColorStop(1, "#7c4b14");
          ctx.strokeStyle = saxGrad;
          ctx.lineWidth = Math.max(2.1, pw * 0.1);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(tx + pw * 0.15 + sway, ty - ph * 0.88);
          ctx.lineTo(tx + pw * 0.34 + sway, ty - ph * 0.72);
          ctx.lineTo(tx + pw * 0.32 + sway, ty - ph * 0.54);
          ctx.quadraticCurveTo(
            tx + pw * 0.42 + sway,
            ty - ph * 0.47,
            tx + pw * 0.52 + sway,
            ty - ph * 0.58,
          );
          ctx.stroke();
          // Brass bell flare
          ctx.fillStyle = "#f2c36b";
          ctx.beginPath();
          ctx.ellipse(tx + pw * 0.54 + sway, ty - ph * 0.59, pw * 0.11, pw * 0.055, -0.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Electric violinist poised contrapposto silhouette
          const lean = Math.sin(tSec * 2.4) * ph * 0.01;
          const headX = tx + lean * 0.5;
          const headY = ty - ph * 0.91;

          const gownGrad = ctx.createLinearGradient(
            tx - pw * 0.4,
            ty - ph,
            tx + pw * 0.45,
            ty,
          );
          gownGrad.addColorStop(0, "#0b0a0d");
          gownGrad.addColorStop(0.6, "#131012");
          gownGrad.addColorStop(1, "#211914");

          ctx.fillStyle = gownGrad;
          ctx.beginPath();
          ctx.moveTo(tx - pw * 0.34 + lean, ty - ph * 0.8);
          ctx.quadraticCurveTo(tx + lean, ty - ph * 0.85, tx + pw * 0.34 + lean, ty - ph * 0.79);
          ctx.quadraticCurveTo(tx + pw * 0.22, ty - ph * 0.52, tx + pw * 0.42, ty);
          ctx.lineTo(tx - pw * 0.38, ty);
          ctx.quadraticCurveTo(tx - pw * 0.22, ty - ph * 0.52, tx - pw * 0.34 + lean, ty - ph * 0.8);
          ctx.closePath();
          ctx.fill();

          // Left arm supporting violin neck, right arm drawing bow
          ctx.strokeStyle = "#100e11";
          ctx.lineWidth = Math.max(3.6, pw * 0.23);
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(tx - pw * 0.28 + lean, ty - ph * 0.77);
          ctx.lineTo(tx - pw * 0.6 + lean, ty - ph * 0.71);
          ctx.lineTo(tx - pw * 0.46 + lean, ty - ph * 0.82);
          ctx.moveTo(tx + pw * 0.28 + lean, ty - ph * 0.77);
          ctx.lineTo(tx + pw * 0.52 + lean, ty - ph * 0.66);
          ctx.lineTo(tx + pw * 0.14 + lean, ty - ph * 0.74);
          ctx.stroke();

          // Head angled gracefully toward instrument
          ctx.fillStyle = "#120f10";
          ctx.beginPath();
          ctx.ellipse(headX, headY, pw * 0.21, ph * 0.066, -0.16, 0, Math.PI * 2);
          ctx.fill();

          // Warm golden backlight rim along right contour
          ctx.strokeStyle = "rgba(255, 220, 148, 0.7)";
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(headX, headY, pw * 0.2, -Math.PI * 0.82, -Math.PI * 0.12);
          ctx.moveTo(tx + pw * 0.34 + lean, ty - ph * 0.79);
          ctx.quadraticCurveTo(tx + pw * 0.24, ty - ph * 0.52, tx + pw * 0.4, ty - ph * 0.06);
          ctx.stroke();

          // Illuminated warm-amber electric violin & hairline bow crossing strings
          ctx.strokeStyle = "#f7cf7c";
          ctx.lineWidth = Math.max(2.5, pw * 0.11);
          ctx.beginPath();
          ctx.moveTo(tx - pw * 0.12 + lean, ty - ph * 0.82);
          ctx.lineTo(tx - pw * 0.54 + lean, ty - ph * 0.77);
          ctx.stroke();

          const bowMove = Math.sin(tSec * 5.2) * pw * 0.16;
          ctx.strokeStyle = "rgba(255, 246, 222, 0.9)";
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(tx - pw * 0.53 + bowMove + lean, ty - ph * 0.68);
          ctx.lineTo(tx + pw * 0.12 + bowMove + lean, ty - ph * 0.88);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // =====================================================================
    // LAYER 8: Speaker-Top Moving Heads + Percussionist + Volumetric Beams
    // =====================================================================
    if (dim.horaLoca > 0.01) {
      // Physical matte-black moving-head fixtures seated cleanly on speaker tops
      ctx.save();
      ctx.globalAlpha = dim.horaLoca;
      for (const sxRatio of [0.398, 0.602]) {
        const mx = width * sxRatio;
        const my = height * 0.456;
        ctx.fillStyle = "#101014";
        ctx.fillRect(mx - 6, my - 9, 12, 9);
        ctx.fillStyle = "#ffe5ab";
        ctx.beginPath();
        ctx.arc(mx, my - 5, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Grounded backlit percussionist + gleaming brass timbales on right floor
      {
        const px = width * 0.652;
        const py = height * 0.768;
        const ph = height * 0.195;
        const pw = ph * 0.28;

        ctx.save();
        ctx.globalAlpha = dim.horaLoca;
        ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
        ctx.beginPath();
        ctx.ellipse(px, py + 2, ph * 0.25, ph * 0.045, 0, 0, Math.PI * 2);
        ctx.fill();

        // Sculpted percussionist stance + torso + drumming arms
        ctx.fillStyle = "#0e0c0f";
        ctx.beginPath();
        ctx.moveTo(px - pw * 0.32, py - ph * 0.77);
        ctx.quadraticCurveTo(px, py - ph * 0.83, px + pw * 0.32, py - ph * 0.77);
        ctx.lineTo(px + pw * 0.24, py - ph * 0.42);
        ctx.lineTo(px + pw * 0.36, py);
        ctx.lineTo(px + pw * 0.12, py);
        ctx.lineTo(px, py - ph * 0.38);
        ctx.lineTo(px - pw * 0.14, py);
        ctx.lineTo(px - pw * 0.36, py);
        ctx.lineTo(px - pw * 0.24, py - ph * 0.42);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(px, py - ph * 0.88, pw * 0.2, ph * 0.062, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#0e0c0f";
        ctx.lineWidth = Math.max(3, pw * 0.22);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(px - pw * 0.28, py - ph * 0.74);
        ctx.lineTo(px - pw * 0.64, py - ph * 0.6);
        ctx.stroke();

        // Warm rim-light on percussionist head & shoulder
        ctx.strokeStyle = "rgba(255, 220, 148, 0.62)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(px, py - ph * 0.88, pw * 0.19, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();

        // Twin gleaming brass timbales & slim stand directly in front
        ctx.strokeStyle = "#18181b";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px - pw * 0.55, py - ph * 0.48);
        ctx.lineTo(px - pw * 0.55, py);
        ctx.stroke();

        ctx.fillStyle = "#dfa453";
        ctx.fillRect(px - pw * 0.92, py - ph * 0.54, pw * 0.36, ph * 0.12);
        ctx.fillRect(px - pw * 0.52, py - ph * 0.54, pw * 0.36, ph * 0.12);
        ctx.strokeStyle = "#f9dc94";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px - pw * 1.1, py - ph * 0.72);
        ctx.lineTo(px - pw * 0.62, py - ph * 0.69);
        ctx.stroke();
        ctx.restore();
      }

      // Soft feather-edged champagne beams originating directly from speaker-top moving heads
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const b of [
        { ox: 0.398, angleBase: -0.26, sweep: 0.22 },
        { ox: 0.602, angleBase: 0.26, sweep: -0.22 },
      ]) {
        const pan = b.angleBase + Math.sin(tSec * 1.25) * b.sweep;
        const bx = width * b.ox;
        const by = height * 0.452;
        const reach = height * 0.62;

        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(pan);
        ctx.scale(0.16, 1);
        const rGrad = ctx.createRadialGradient(0, -reach * 0.4, 2, 0, -reach * 0.45, reach * 0.55);
        rGrad.addColorStop(0, `rgba(255, 222, 152, ${(0.24 * dim.horaLoca).toFixed(3)})`);
        rGrad.addColorStop(0.5, `rgba(232, 158, 66, ${(0.09 * dim.horaLoca).toFixed(3)})`);
        rGrad.addColorStop(1, "rgba(232, 158, 66, 0)");
        ctx.fillStyle = rGrad;
        ctx.beginPath();
        ctx.arc(0, -reach * 0.45, reach * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // Translucent lit CO2 cryo plumes at DJ booth sides
      if (!forceStaticSnapshot && Math.random() < 0.38 * dim.horaLoca) {
        const side: -1 | 1 = Math.random() < 0.5 ? -1 : 1;
        cryoPuffs.push({
          side,
          x: width * (0.5 + side * 0.072),
          y: height * 0.725,
          vx: side * (0.4 + Math.random() * 0.9) * (width / 1344),
          vy: -(0.7 + Math.random() * 1.1) * (height / 756),
          r: (14 + Math.random() * 14) * (width / 1344),
          alpha: 0.22 * dim.horaLoca,
          life: 0,
          maxLife: 44 + Math.random() * 24,
        });
      }

      ctx.save();
      for (let i = cryoPuffs.length - 1; i >= 0; i--) {
        const p = cryoPuffs[i]!;
        p.life += forceStaticSnapshot ? 0 : dt * 60;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.r += 0.38 * (width / 1344);
        const k = clamp(1 - p.life / p.maxLife, 0, 1);
        if (k <= 0) {
          cryoPuffs.splice(i, 1);
          continue;
        }
        const mg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        mg.addColorStop(0, `rgba(255, 246, 232, ${(p.alpha * k).toFixed(3)})`);
        mg.addColorStop(1, "rgba(255, 240, 220, 0)");
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (cryoPuffs.length > 0) {
      cryoPuffs.length = 0;
    }

    // =====================================================================
    // LAYER 9: 4 Cold-Sparkular Fountains + Motion Streaks + FloorBounce
    // =====================================================================
    if (dim.fuego > 0.01) {
      // Draw physical matte-black spark machines on dancefloor
      for (const fx of fountainAnchorsX) {
        const mx = width * fx;
        const my = height * 0.731;
        const mw = Math.max(8, width * 0.011);
        const mh = Math.max(9, height * 0.016);
        ctx.fillStyle = `rgba(12, 12, 14, ${dim.fuego.toFixed(2)})`;
        ctx.fillRect(mx - mw * 0.5, my - mh, mw, mh);

        // Warm golden reflection pool on the dark wood parquet underneath each fountain!
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.translate(mx, my + height * 0.025);
        ctx.scale(1, 0.34);
        const fg = ctx.createRadialGradient(0, 0, 1, 0, 0, width * 0.068);
        fg.addColorStop(0, `rgba(255, 222, 145, ${(0.55 * dim.fuego).toFixed(3)})`);
        fg.addColorStop(0.5, `rgba(240, 152, 48, ${(0.2 * dim.fuego).toFixed(3)})`);
        fg.addColorStop(1, "rgba(240, 152, 48, 0)");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(0, 0, width * 0.068, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Warm stone bounce light from lush 3m spark columns onto back cloister arches
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const fx of fountainAnchorsX) {
        const gx = width * fx;
        const gy = height * 0.55;
        const sg = ctx.createRadialGradient(gx, gy, 2, gx, gy, width * 0.095);
        sg.addColorStop(0, `rgba(255, 218, 142, ${(0.34 * dim.fuego).toFixed(3)})`);
        sg.addColorStop(0.55, `rgba(242, 162, 58, ${(0.12 * dim.fuego).toFixed(3)})`);
        sg.addColorStop(1, "rgba(240, 156, 52, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(gx, gy, width * 0.095, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Seed snapshot for reduced motion or static initialization
      if (forceStaticSnapshot && sparks.length === 0) {
        const sRng = makeRng(3311);
        for (let fi = 0; fi < fountainAnchorsX.length; fi++) {
          const sx = width * fountainAnchorsX[fi]!;
          const sy = height * 0.718;
          for (let k = 0; k < 38; k++) {
            const frac = k / 38;
            const spread = (sRng() - 0.5) * width * 0.042 * frac;
            const rise = height * 0.44 * frac;
            const py = sy - rise + frac * frac * height * 0.06;
            sparks.push({
              fountainIdx: fi,
              x: sx + spread,
              y: py,
              px: sx + spread * 0.85,
              py: py + height * 0.028,
              vx: 0,
              vy: 0,
              life: frac * 28,
              maxLife: 34,
              hue: sRng(),
              width: 1.1 + sRng() * 1.2,
            });
          }
        }
      } else if (!forceStaticSnapshot) {
        for (let fi = 0; fi < fountainAnchorsX.length; fi++) {
          const sx = width * fountainAnchorsX[fi]!;
          const sy = height * 0.718;
          const emitCount = Math.max(1, Math.round(7 * dim.fuego));
          for (let k = 0; k < emitCount; k++) {
            const vx = (Math.random() - 0.5) * 2.1 * (width / 1344);
            const vy = -(7.4 + Math.random() * 5.2) * (height / 756);
            sparks.push({
              fountainIdx: fi,
              x: sx,
              y: sy,
              px: sx,
              py: sy,
              vx,
              vy,
              life: 0,
              maxLife: 28 + Math.random() * 18,
              hue: Math.random(),
              width: (0.95 + Math.random() * 1.45) * (width / 1344),
            });
          }
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.lineCap = "round";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i]!;
        if (!forceStaticSnapshot) {
          sp.px = sp.x;
          sp.py = sp.y;
          sp.life += dt * 60;
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vy += 0.145 * (height / 756);
        }
        const k = clamp(1 - sp.life / sp.maxLife, 0, 1);
        if (k <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.strokeStyle =
          k > 0.65
            ? `rgba(255, 250, 224, ${(k * dim.fuego).toFixed(3)})`
            : k > 0.3
              ? `rgba(248, 178, 72, ${(k * dim.fuego).toFixed(3)})`
              : `rgba(196, 88, 24, ${(k * dim.fuego).toFixed(3)})`;
        ctx.lineWidth = sp.width;
        ctx.beginPath();
        ctx.moveTo(sp.px, sp.py);
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();
      }
      ctx.restore();
    } else if (sparks.length > 0) {
      sparks.length = 0;
    }

    // =====================================================================
    // LAYER 10: Metallic Gold & Champagne Foil Confetti (`confeti` / climax)
    // =====================================================================
    if (dim.confeti > 0.01) {
      if (forceStaticSnapshot && confetti.length === 0) {
        const cRng = makeRng(7721);
        for (let k = 0; k < 56; k++) {
          confetti.push({
            x: width * (0.12 + cRng() * 0.76),
            y: height * (0.14 + cRng() * 0.64),
            vx: 0,
            vy: 0,
            w: (4 + cRng() * 5) * (width / 1344),
            h: (2.2 + cRng() * 3) * (width / 1344),
            phase: cRng() * Math.PI * 2,
            phaseSpeed: 0,
            tilt: cRng() * Math.PI * 2,
            tiltSpeed: 0,
            colorIdx: k % confettiColors.length,
            life: 20,
            maxLife: 100,
          });
        }
      } else if (!forceStaticSnapshot && confetti.length < 78 && Math.random() < 0.75) {
        confetti.push({
          x: width * (0.15 + Math.random() * 0.7),
          y: height * (0.04 + Math.random() * 0.22),
          vx: (Math.random() - 0.5) * 1.4 * (width / 1344),
          vy: (0.9 + Math.random() * 1.5) * (height / 756),
          w: (4.2 + Math.random() * 4.8) * (width / 1344),
          h: (2.2 + Math.random() * 2.6) * (width / 1344),
          phase: Math.random() * Math.PI * 2,
          phaseSpeed: 0.05 + Math.random() * 0.07,
          tilt: Math.random() * Math.PI * 2,
          tiltSpeed: (Math.random() - 0.5) * 0.14,
          colorIdx: Math.floor(Math.random() * confettiColors.length),
          life: 0,
          maxLife: 135 + Math.random() * 75,
        });
      }

      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i]!;
        if (!forceStaticSnapshot) {
          c.life += dt * 60;
          c.phase += c.phaseSpeed;
          c.tilt += c.tiltSpeed;
          c.x += c.vx + Math.sin(c.phase) * 0.65 * (width / 1344);
          c.y += c.vy;
        }
        const k = clamp(1 - c.life / c.maxLife, 0, 1);
        if (k <= 0 || c.y > height * 0.94) {
          confetti.splice(i, 1);
          continue;
        }
        const foilScaleY = Math.max(0.2, Math.abs(Math.cos(c.phase)));
        const specular = Math.abs(Math.cos(c.phase)) > 0.92;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.tilt);
        ctx.scale(1, foilScaleY);
        ctx.globalAlpha = Math.min(1, k * 1.6) * 0.9 * dim.confeti;
        ctx.fillStyle = specular ? "#FFF9E6" : confettiColors[c.colorIdx]!;
        ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
        ctx.restore();
      }
    } else if (confetti.length > 0) {
      confetti.length = 0;
    }

    ctx.restore();
  };

  const loop = (now: number) => {
    if (!visible) {
      rafId = 0;
      return;
    }
    const dt = clamp((now - lastTs) / 1000, 0.008, 0.05);
    lastTs = now;
    renderFrame(now, dt, false);
    rafId = window.requestAnimationFrame(loop);
  };

  syncSize();
  if (options.reducedMotion) {
    renderFrame(performance.now(), 0.016, true);
  }

  const ro = new ResizeObserver(() => {
    syncSize();
    if (options.reducedMotion) renderFrame(performance.now(), 0.016, true);
  });
  ro.observe(canvas);

  const io = new IntersectionObserver(
    (entries) => {
      visible = Boolean(entries[0]?.isIntersecting);
      if (visible && !options.reducedMotion && !rafId) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(loop);
      } else if (!visible && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },
    { threshold: 0.04 },
  );
  io.observe(canvas);

  if (!options.reducedMotion && visible) {
    rafId = window.requestAnimationFrame(loop);
  }

  return {
    redraw: () => renderFrame(performance.now(), 0.016, true),
    destroy: () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    },
  };
}
