import { useEffect, useRef, useState } from "react";

/**
 * GlossySilkBackground v5: full-screen WebGL silk ribbons (no libraries).
 *
 * - 6 ribbons of SATIN CLOTH sweep across the whole screen, edge to edge.
 * - Each ribbon is a surface, not a line: bright rim light on the folded edges,
 *   a dark shadowed centre, a soft sheen band sliding across it, and faint
 *   silk threads that only show where the cloth catches the light.
 * - The cloth twists through a point and flips over. At that point it goes
 *   edge-on and burns into a bright yellow-white flare with bloom.
 * - Slow smoke drifts in the gaps, and thin glowing filaments cross over the silk.
 * - SCROLL: ribbons drift at different speeds (depth), tilt as you scroll, the flow
 *   speeds up and flares brighten with scroll speed, and a light sweep crosses the
 *   screen every time you reach a new section.
 * - Mouse bends the ribbons toward it, fast movement makes a ripple,
 *   a click sends a pulse. Touch screens just get the slow drift.
 * - Scroll shifts the ribbons, and each section has its own preset
 *   (brightness, wave size, spread) that blends smoothly.
 *
 * Usage:
 *   <GlossySilkBackground />   // once in App.tsx, before the page content
 *   // page content wrapper: position: relative; z-index: 1;
 *
 * Check that THIS component is the one running: open DevTools, Elements, and
 * look for <canvas data-silk="glossy-v5">. The console also prints
 * "[GlossySilk] v5 running" once.
 */

/* ======== tweak these ======== */
const MASTER_INTENSITY = 0.72; // overall strength (0.7 = calmer)
const EXPOSURE = 1.5; // higher = more bloom / whiter highlights
const LEFT_DIM = 0.6; // 1.0 = same on the left, lower = softer behind text
const RIBBONS = 4; // whole number: how many silk ribbons
const SURFACE = 0.48; // strength of the satin cloth (rim light + sheen)
const FIBERS = 0.28; // strength of the fine silk threads inside the cloth
const HAZE = 0.55; // drifting smoke in the empty areas (0 = none)
const FLARE = 0.55; // size/strength of the bright flares at the twists
const EDGE_SOFT = 0.48; // fold-line crispness (lower = thinner)
const MAX_DPR = 1.5;

type Preset = { i: number; amp: number; spread: number };
// keys are matched against your section ids (e.g. "learning-journey" matches "learning")
const PRESETS: Record<string, Preset> = {
  home: { i: 1.25, amp: 1.0, spread: 1.0 },
  hero: { i: 0.82, amp: 1.0, spread: 1.0 },
  about: { i: 0.55, amp: 0.8, spread: 1.0 },
  skill: { i: 0.55, amp: 0.75, spread: 1.0 }, // flatter = pipeline lanes
  project: { i: 0.75, amp: 0.9, spread: 0.7 }, // ribbons gather toward the centre
  learning: { i: 0.7, amp: 1.0, spread: 1.1 },
  github: { i: 0.55, amp: 1.1, spread: 1.0 },
  terminal: { i: 0.35, amp: 0.6, spread: 1.0 }, // calm so typing is readable
  resume: { i: 0.55, amp: 0.8, spread: 1.0 },
  contact: { i: 0.75, amp: 1.2, spread: 0.8 },
};
const DEFAULT_PRESET: Preset = { i: 0.55, amp: 0.9, spread: 1.0 };

const VERT = `
attribute vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uMouseOn;
uniform float uRipple;
uniform vec3 uClick;
uniform float uScroll;
uniform float uIntensity;
uniform float uAmp;
uniform float uSpread;
uniform float uVel;
uniform float uSec;

#define N ${RIBBONS}

float h(float i){ return fract(sin(i * 91.7 + 13.1) * 43758.5453); }
float hash2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash2(i);
  float b = hash2(i + vec2(1.0, 0.0));
  float c = hash2(i + vec2(0.0, 1.0));
  float d = hash2(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p){
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; }
  return s;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  float x = uv.x;
  float pxH = 900.0; // work in "900px tall screen" units so it looks the same on any display

  vec3 lime = vec3(0.80, 1.0, 0.10);
  vec3 deep = vec3(0.60, 0.92, 0.10);   // body colour of the silk
  vec3 hotc = vec3(1.0, 1.0, 0.80);
  vec3 col  = vec3(0.0);

  // slow drifting smoke so the gaps breathe instead of feeling empty
  float nz = fbm(vec2(x * aspect * 1.4 + uTime * 0.018, uv.y * 1.4 - uTime * 0.012));
  col += deep * smoothstep(0.38, 0.85, nz) * 0.07 * ${HAZE.toFixed(3)};

  // light sweep that crosses the screen each time you reach a new section
  float sweep = exp(-pow((x - (uSec * 0.85 - 0.15)) * aspect, 2.0) / 0.035) * exp(-uSec * 1.0);

  for (int i = 0; i < N; i++) {
    float fi = float(i);
    float r  = fi * 17.0;

    // ribbons spread from the top edge to the bottom edge, each at its own depth
    float slot = (fi + 0.5) / float(N);
    float base = 0.5 + (slot - 0.5) * 1.10 * uSpread + (h(r) - 0.5) * 0.05;
    base += (h(r + 30.0) - 0.5) * 0.45 * uScroll;                // parallax: each ribbon drifts at its own speed

    float f1 = 2.0 + h(r + 1.0) * 2.4;
    float s1 = 0.09 + h(r + 2.0) * 0.11;
    float p1 = h(r + 3.0) * 6.283;
    float A1 = (0.085 + h(r + 4.0) * 0.075) * uAmp;
    float f2 = 5.0 + h(r + 5.0) * 4.0;
    float s2 = 0.11 + h(r + 6.0) * 0.14;
    float p2 = h(r + 7.0) * 6.283;
    float A2 = (0.014 + h(r + 8.0) * 0.022) * uAmp;
    float tilt = 0.22 + (h(r + 12.0) - 0.45) * 0.60 + (uScroll - 0.5) * 0.30;   // strong diagonal, tilts as you scroll
    float sc = uScroll * (2.5 + h(r + 14.0) * 2.0);

    float yc = base + tilt * (x - 0.5)
             + A1 * sin(x * f1 + uTime * s1 + p1 + sc)
             + A2 * sin(x * f2 - uTime * s2 + p2 - sc * 0.7);

    // SIGNED width: the cloth twists through a single point and flips over
    float kw   = 2.0 + h(r + 9.0) * 2.4;
    float p3   = h(r + 10.0) * 6.283;
    float wmax = 0.050 + h(r + 11.0) * 0.060;
    float ws   = sin(x * kw + p3 + uTime * 0.055 + sc * 0.5);
    float w    = wmax * ws * (0.8 + 0.2 * uAmp);

    // mouse: cloth bends toward the cursor + ripple
    float dxm  = (x - uMouse.x) * aspect;
    float dym  = yc - uMouse.y;
    float d2   = dxm * dxm + dym * dym;
    float dm   = sqrt(d2);
    float pull = exp(-d2 / 0.06) * uMouseOn;
    yc += (uMouse.y - yc) * 0.35 * pull
        + uRipple * 0.016 * sin(dm * 36.0 - uTime * 7.0) * exp(-dm * 3.5);

    float aw  = abs(w) * pxH;
    float dyp = (uv.y - yc) * pxH;
    float sw  = (w < 0.0 ? -1.0 : 1.0) * (aw + 1.5);
    float v   = dyp / sw;
    float u   = abs(v);
    float inside = smoothstep(1.10, 0.90, u);
    float de  = abs(dyp) - aw;
    float din = max(-de, 0.0);

    float front = smoothstep(-0.25, 0.55, ws);
    float shade = mix(0.50, 1.0, front);

    // 1) rim light: bright at the folded edges, falling into a dark centre
    float rim = exp(-din / (0.28 * aw + 7.0)) * inside * 0.70;

    // 2) satin sheen: slides across the cloth, and slides faster as you scroll
    float v0    = 0.55 * sin(x * 2.6 + p1 * 1.7 + uTime * 0.11 + sc);
    float sb    = (v - v0) / (0.20 + 0.08 * uVel);
    float sheen = exp(-sb * sb) * inside * (0.25 + 0.75 * abs(ws)) * (0.55 + 0.35 * uVel);

    // 3) faint silk threads, visible only where the cloth is lit
    float fiber = pow(0.5 + 0.5 * cos(v * 31.0 + 5.0 * sin(x * 3.1 + p2) + 2.0 * sin(x * 7.3 + p1) + uTime * 0.15), 16.0);
    fiber *= smoothstep(10.0, 45.0, aw) * inside * (rim + sheen + 0.10) * 0.55 * ${FIBERS.toFixed(3)};

    // 4) translucent body
    float fill = inside * 0.045 * (0.4 + 0.6 * (1.0 - u));

    // 5) crisp fold lines on the edges, brighter near the twist, faint elsewhere
    float tw    = exp(-(aw * aw) / (2.0 * 95.0 * 95.0));
    float edge  = 1.0 / (1.0 + de * de / ${EDGE_SOFT.toFixed(3)});
    float eglow = exp(-abs(de) / 14.0) * 0.26;
    float vary  = 0.65 + 0.35 * sin(x * 4.1 + p2 + uTime * 0.10);
    float edgeL = (edge * 1.15 + eglow * 1.1) * (0.32 + 0.68 * tw) * vary;

    // 6) the flare where the cloth pinches: bright core, streak along the ribbon, smoky cloud
    float hot   = exp(-(aw * aw) / (2.0 * 16.0 * 16.0));
    float flare = hot * (exp(-abs(dyp) / 5.0) * 0.95 + exp(-abs(dyp) / 30.0) * 0.34
                       + exp(-abs(dyp) / 85.0) * 0.12) * ${FLARE.toFixed(3)} * (1.0 + 0.6 * uVel);

    float surf = (rim + sheen + fiber + fill) * shade * ${SURFACE.toFixed(3)};

    float boost = 1.0 + pull * 0.9 + 0.20 * uVel + 1.0 * sweep;
    float pd    = length(vec2((uv.x - uClick.x) * aspect, uv.y - uClick.y));
    float rd    = pd - uClick.z * 0.8;
    boost *= 1.0 + 2.2 * exp(-(rd * rd) / 0.004) * exp(-uClick.z * 1.8);

    // one clearly dominant ribbon, the others quieter
    float focal = 0.26 + 0.74 * h(r + 20.0);

    col += (deep * surf + lime * edgeL + mix(lime, hotc, clamp(hot * 0.9, 0.0, 1.0)) * flare * 1.4) * boost * focal;
  }

  // long thin filaments that cross over the silk, like fine glowing wires of light
  for (int j = 0; j < 3; j++) {
    float fj = float(j);
    float rj = 120.0 + fj * 23.0;
    float by = 0.14 + fj * 0.36 + (h(rj) - 0.5) * 0.08;
    by += (h(rj + 5.0) - 0.5) * 0.4 * uScroll;
    float yj = by + (0.20 + (h(rj + 1.0) - 0.4) * 0.5) * (x - 0.5)
             + (0.07 + h(rj + 2.0) * 0.05) * uAmp * sin(x * (2.4 + h(rj + 3.0) * 2.0) + uTime * 0.10 + h(rj + 4.0) * 6.283 + uScroll * 4.0);
    float dj  = (uv.y - yj) * pxH;
    float lj  = 1.0 / (1.0 + dj * dj / 0.6) * 0.34 + exp(-abs(dj) / 9.0) * 0.035;
    float bj  = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(x * 3.0 + h(rj + 6.0) * 6.283 + uTime * 0.2), 2.0);
    col += lime * lj * bj * (1.0 + 0.5 * uVel + 0.6 * sweep);
  }

  float topFade = 1.0 - smoothstep(0.90, 1.0, uv.y);   // nothing glowing behind the navbar
  float botFade = smoothstep(0.0, 0.04, uv.y);
  float leftDim = mix(${LEFT_DIM.toFixed(3)}, 1.0, smoothstep(0.0, 0.55, uv.x));
  col *= uIntensity * ${MASTER_INTENSITY.toFixed(3)} * topFade * botFade * leftDim;

  // soft tone mapping: dark stays dark, bright folds bloom toward yellow-white
  col = 1.0 - exp(-col * ${EXPOSURE.toFixed(3)});

  float a = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  gl_FragColor = vec4(col, a); // premultiplied, transparent where dark
}
`;

const UNIFORMS = [
  "uRes",
  "uTime",
  "uMouse",
  "uMouseOn",
  "uRipple",
  "uClick",
  "uScroll",
  "uIntensity",
  "uAmp",
  "uSpread",
  "uVel",
  "uSec",
];

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error("[GlossySilk] shader error:", gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

function presetFor(id: string): Preset {
  const key = Object.keys(PRESETS).find((k) => id.includes(k));
  return key ? PRESETS[key] : DEFAULT_PRESET;
}

export default function GlossySilkBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      setFallback(true);
      return;
    }
    const canvasElement = canvas;
    const glContext = gl;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const U: Record<string, WebGLUniformLocation | null> = {};

    const setup = () => {
      const vs = compile(glContext, glContext.VERTEX_SHADER, VERT);
      const fs = compile(glContext, glContext.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return false;
      const prog = glContext.createProgram();
      if (!prog) return false;
      glContext.attachShader(prog, vs);
      glContext.attachShader(prog, fs);
      glContext.linkProgram(prog);
      if (!glContext.getProgramParameter(prog, glContext.LINK_STATUS)) {
        console.error("[GlossySilk] link error:", glContext.getProgramInfoLog(prog));
        return false;
      }
      glContext.useProgram(prog);
      const buf = glContext.createBuffer();
      glContext.bindBuffer(glContext.ARRAY_BUFFER, buf);
      glContext.bufferData(glContext.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), glContext.STATIC_DRAW);
      const loc = glContext.getAttribLocation(prog, "p");
      glContext.enableVertexAttribArray(loc);
      glContext.vertexAttribPointer(loc, 2, glContext.FLOAT, false, 0, 0);
      UNIFORMS.forEach((n) => (U[n] = glContext.getUniformLocation(prog, n)));
      return true;
    };

    if (!setup()) {
      setFallback(true);
      return;
    }
    console.info("[GlossySilk] v5 running");

    // ---- state ----
    let raf = 0;
    let last = performance.now();
    let time = reduce ? 6 : 0;
    let scale = 1;
    let slowFrames = 0;
    let frames = 0;

    // pointer
    let tmx = 0.5;
    let tmy = 0.5;
    let mx = 0.5;
    let my = 0.5;
    let mouseOn = 0;
    let mouseTarget = 0;
    let ripple = 0;
    let clickX = 0.5;
    let clickY = 0.5;
    let clickT = -1000;

    // scroll + section morph
    let scroll = 0;
    let scrollTarget = 0;
    let target: Preset = presetFor("home");
    const cur: Preset = { ...target };
    let vel = 0; // smoothed scroll speed, 0..1
    let lastSy = window.scrollY;
    let secT = -1000; // when the active section last changed
    let lastId = "";

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR) * scale;
      canvasElement.width = Math.max(2, Math.floor(window.innerWidth * dpr));
      canvasElement.height = Math.max(2, Math.floor(window.innerHeight * dpr));
      glContext.viewport(0, 0, canvasElement.width, canvasElement.height);
      if (reduce) draw();
    };

    const updateSection = () => {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollTarget = Math.min(1, Math.max(0, window.scrollY / maxS));
      const mid = window.innerHeight * 0.5;
      let found: HTMLElement | null = null;
      document.querySelectorAll<HTMLElement>("section[id], [data-section]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) found = el;
      });
      const el = found as HTMLElement | null;
      const id = (el?.id || el?.dataset.section || "home").toLowerCase();
      if (lastId && id !== lastId) secT = performance.now();
      lastId = id;
      target = presetFor(id);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tmx = e.clientX / window.innerWidth;
      tmy = 1 - e.clientY / window.innerHeight;
      mouseTarget = 1;
      ripple = Math.min(1, ripple + Math.hypot(e.movementX, e.movementY) * 0.004);
    };
    const onLeave = () => {
      mouseTarget = 0;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      clickX = e.clientX / window.innerWidth;
      clickY = 1 - e.clientY / window.innerHeight;
      clickT = performance.now();
    };

    function draw() {
      glContext.uniform2f(U.uRes, canvasElement.width, canvasElement.height);
      glContext.uniform1f(U.uTime, time);
      glContext.uniform2f(U.uMouse, mx, my);
      glContext.uniform1f(U.uMouseOn, mouseOn);
      glContext.uniform1f(U.uRipple, ripple);
      const age = Math.min(99, (performance.now() - clickT) / 1000);
      glContext.uniform3f(U.uClick, clickX, clickY, age);
      glContext.uniform1f(U.uScroll, scroll);
      glContext.uniform1f(U.uIntensity, cur.i);
      glContext.uniform1f(U.uAmp, cur.amp);
      glContext.uniform1f(U.uSpread, cur.spread);
      glContext.uniform1f(U.uVel, vel);
      glContext.uniform1f(U.uSec, Math.min(99, (performance.now() - secT) / 1000));
      glContext.drawArrays(glContext.TRIANGLES, 0, 3);
    }

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const sy = window.scrollY;
      const sv = Math.min(1, Math.abs(sy - lastSy) / Math.max(dt, 0.001) / 2500);
      lastSy = sy;
      vel += (sv - vel) * (1 - Math.exp(-dt * 5));
      time += dt * (1 + vel * 2.2); // the flow speeds up while you scroll

      const k = 1 - Math.exp(-dt * 2.5); // ~1.2s morph between sections
      cur.i += (target.i - cur.i) * k;
      cur.amp += (target.amp - cur.amp) * k;
      cur.spread += (target.spread - cur.spread) * k;
      scroll += (scrollTarget - scroll) * (1 - Math.exp(-dt * 4));
      const km = 1 - Math.exp(-dt * 6);
      mx += (tmx - mx) * km;
      my += (tmy - my) * km;
      mouseOn += (mouseTarget - mouseOn) * km;
      ripple *= Math.exp(-dt * 2.2);

      draw();

      // if the GPU is struggling, quietly lower the render resolution once
      frames++;
      if (dt > 0.026) slowFrames++;
      if (frames === 90 && slowFrames > 45 && scale > 0.7) {
        scale = 0.7;
        resize();
      }

      raf = requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else if (!reduce) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      setFallback(true);
    };
    const onRestored = () => {
      if (setup()) {
        setFallback(false);
        glContext.enable(glContext.BLEND);
        glContext.blendFunc(glContext.ONE, glContext.ONE_MINUS_SRC_ALPHA);
        resize();
        if (!reduce) raf = requestAnimationFrame(loop);
      } else {
        setFallback(true);
      }
    };

    glContext.enable(glContext.BLEND);
    glContext.blendFunc(glContext.ONE, glContext.ONE_MINUS_SRC_ALPHA);
    glContext.clearColor(0, 0, 0, 0);

    updateSection();
    cur.i = target.i;
    cur.amp = target.amp;
    cur.spread = target.spread;
    scroll = scrollTarget;
    resize();

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", updateSection, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    canvasElement.addEventListener("webglcontextlost", onLost);
    canvasElement.addEventListener("webglcontextrestored", onRestored);

    if (reduce) {
      draw(); // one still frame
    } else {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", updateSection);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      canvasElement.removeEventListener("webglcontextlost", onLost);
      canvasElement.removeEventListener("webglcontextrestored", onRestored);
    };
  }, []);

  const common: React.CSSProperties = {
    position: "fixed",
    inset: 0,
    width: "100vw",
    height: "100vh",
    zIndex: 0,
    pointerEvents: "none",
  };

  return (
    <>
      <canvas
        ref={ref}
        aria-hidden="true"
        data-silk="glossy-v5"
        style={{ ...common, display: fallback ? "none" : "block" }}
      />
      {fallback ? (
        <div
          className="silk-background--fallback"
          aria-hidden="true"
          data-silk="fallback"
          style={{
            ...common,
            background:
              "radial-gradient(ellipse at 70% 40%, rgba(198,255,61,0.12), transparent 60%), radial-gradient(ellipse at 20% 80%, rgba(198,255,61,0.07), transparent 55%)",
          }}
        >
          <svg
            className="silk-background__fallback-lines"
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            focusable="false"
          >
            <path d="M-80 250 C150 115 320 315 520 230 S900 100 1520 285" />
            <path d="M-80 470 C170 330 380 520 610 405 S1050 300 1520 470" />
            <path d="M-80 710 C180 590 390 800 650 655 S1110 560 1520 700" />
            <path d="M-80 840 C180 720 410 920 700 790 S1160 690 1520 820" />
          </svg>
        </div>
      ) : null}
    </>
  );
}
