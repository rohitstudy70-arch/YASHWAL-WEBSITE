/**
 * YASHWAL PHARMACEUTICAL PVT. LTD.
 * Self-Contained Interactive 3D Canvas Engine & 3D Card Tilt Physics
 * (Zero external CDN dependencies — works online, offline, and in sandboxed previews)
 */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  initHero3DStage(prefersReducedMotion);
  initCardTilt();
});

/* ==========================================================================
   Hero 3D Interactive Canvas Engine (Capsules, Tablets & Molecular Matrix)
   ========================================================================== */
function initHero3DStage(prefersReducedMotion) {
  const container = document.getElementById("hero3dCanvasWrap");
  if (!container) return;

  const canvas = document.createElement("canvas");
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  container.innerHTML = "";
  container.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let currentMode = "dosage";
  let targetRotX = 0.2;
  let targetRotY = -0.25;
  let rotX = 0.2;
  let rotY = -0.25;
  let dragRotX = 0;
  let dragRotY = 0;
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;

  // Bind Mode Toggle Buttons
  const modeButtons = document.querySelectorAll("[data-scene-mode]");
  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextMode = btn.dataset.sceneMode || "dosage";
      currentMode = nextMode;
      modeButtons.forEach((b) => {
        const isActive = b.dataset.sceneMode === nextMode;
        b.classList.toggle("is-active", isActive);
        b.setAttribute("aria-pressed", String(isActive));
      });
      if (prefersReducedMotion) {
        renderFrame(0);
      }
    });
  });

  // Pointer Drag & Parallax Controls
  container.addEventListener("pointerdown", (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
    container.style.cursor = "grabbing";
  });

  window.addEventListener("pointerup", () => {
    if (!isDragging) return;
    isDragging = false;
    container.style.cursor = "grab";
  });

  let stageRect = container.getBoundingClientRect();
  const refreshRect = () => {
    stageRect = container.getBoundingClientRect();
  };
  window.addEventListener("resize", refreshRect, { passive: true });

  container.addEventListener("pointermove", (e) => {
    if (isDragging) return;
    if (stageRect.width > 0 && stageRect.height > 0) {
      const nx = ((e.clientX - stageRect.left) / stageRect.width - 0.5) * 2;
      const ny = ((e.clientY - stageRect.top) / stageRect.height - 0.5) * 2;
      targetRotY = Math.max(-0.6, Math.min(0.6, nx * 0.35));
      targetRotX = Math.max(-0.45, Math.min(0.45, ny * 0.25));
    }
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    dragRotY += (e.clientX - prevX) * 0.008;
    dragRotX += (e.clientY - prevY) * 0.008;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  // 3D Math Helpers
  const FOV = 520;

  function rotateVec(v, rx, ry, rz = 0) {
    let { x, y, z } = v;
    if (rz !== 0) {
      const cz = Math.cos(rz);
      const sz = Math.sin(rz);
      const x0 = x * cz - y * sz;
      const y0 = x * sz + y * cz;
      x = x0;
      y = y0;
    }
    const cy = Math.cos(ry);
    const sy = Math.sin(ry);
    const x1 = x * cy - z * sy;
    const z1 = z * cy + x * sy;

    const cx = Math.cos(rx);
    const sx = Math.sin(rx);
    const y2 = y * cx - z1 * sx;
    const z2 = z1 * cx + y * sx;
    return { x: x1, y: y2, z: z2 };
  }

  function project(v, w, h) {
    const scale = FOV / (FOV + v.z + 240);
    return {
      x: w / 2 + v.x * scale,
      y: h / 2 + v.y * scale,
      z: v.z,
      scale
    };
  }

  // Shaded 3D Sphere Drawing
  function drawShadedSphere(cx, cy, r, lightColor, midColor, darkColor) {
    if (r <= 0.5) return;
    const grad = ctx.createRadialGradient(
      cx - r * 0.34,
      cy - r * 0.36,
      r * 0.08,
      cx,
      cy,
      r
    );
    grad.addColorStop(0, lightColor);
    grad.addColorStop(0.42, midColor);
    grad.addColorStop(1, darkColor);

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Specular highlight
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.28, cy - r * 0.3, r * 0.24, r * 0.14, -0.55, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.52)";
    ctx.fill();
  }

  // Shaded 3D Two-Tone Pharmaceutical Capsule
  function drawCapsule3D(center, axisDir, halfLen, radius, capPalette, bodyPalette, w, h) {
    const pMid = project(center, w, h);
    const pTop = project(
      {
        x: center.x + axisDir.x * halfLen,
        y: center.y + axisDir.y * halfLen,
        z: center.z + axisDir.z * halfLen
      },
      w,
      h
    );
    const pBot = project(
      {
        x: center.x - axisDir.x * halfLen,
        y: center.y - axisDir.y * halfLen,
        z: center.z - axisDir.z * halfLen
      },
      w,
      h
    );

    const dx = pTop.x - pBot.x;
    const dy = pTop.y - pBot.y;
    const angle = Math.atan2(dy, dx);
    const segLen = Math.hypot(dx, dy) / 2;
    const rMid = radius * pMid.scale;

    ctx.save();
    ctx.translate(pMid.x, pMid.y);
    ctx.rotate(angle);

    // Subtle soft drop shadow
    ctx.save();
    ctx.translate(0, 12);
    ctx.beginPath();
    ctx.roundRect(-segLen - rMid, -rMid * 0.85, (segLen + rMid) * 2, rMid * 1.7, rMid);
    ctx.fillStyle = "rgba(11, 79, 138, 0.12)";
    ctx.fill();
    ctx.restore();

    const drawHalf = (isTopHalf) => {
      const pal = isTopHalf ? capPalette : bodyPalette;
      const rHalf = isTopHalf ? rMid * 1.03 : rMid;
      const grad = ctx.createLinearGradient(0, -rHalf, 0, rHalf);
      grad.addColorStop(0, pal.highlight);
      grad.addColorStop(0.28, pal.mid);
      grad.addColorStop(0.82, pal.dark);
      grad.addColorStop(1, pal.rim);

      ctx.beginPath();
      if (isTopHalf) {
        ctx.moveTo(0, -rHalf);
        ctx.lineTo(segLen, -rHalf);
        ctx.arc(segLen, 0, rHalf, -Math.PI / 2, Math.PI / 2);
        ctx.lineTo(0, rHalf);
        ctx.closePath();
      } else {
        ctx.moveTo(0, -rHalf);
        ctx.lineTo(-segLen, -rHalf);
        ctx.arc(-segLen, 0, rHalf, -Math.PI / 2, Math.PI / 2, true);
        ctx.lineTo(0, rHalf);
        ctx.closePath();
      }
      ctx.fillStyle = grad;
      ctx.fill();
    };

    if (pTop.z < pBot.z) {
      drawHalf(false);
      drawHalf(true);
    } else {
      drawHalf(true);
      drawHalf(false);
    }

    // Center pharmaceutical seam band
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(2.5, rMid * 0.16), rMid * 1.03, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(15, 23, 42, 0.18)";
    ctx.fill();

    // Crisp glossy highlight streak across capsule
    ctx.beginPath();
    ctx.roundRect(-segLen * 0.85, -rMid * 0.62, segLen * 1.7, rMid * 0.28, rMid * 0.14);
    ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
    ctx.fill();

    ctx.restore();
  }

  // Shaded 3D Beveled Scored Tablet
  function drawTablet3D(center, normal, radius, thickness, palette, w, h) {
    const p = project(center, w, h);
    const r = radius * p.scale;
    const tiltRatio = Math.max(0.28, Math.abs(normal.z));
    const rx = r;
    const ry = r * tiltRatio;
    const rimDepth = thickness * p.scale * (1 - tiltRatio * 0.55);
    const rotAngle = Math.atan2(normal.y, normal.x) + Math.PI / 2;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(rotAngle);

    // Extruded tablet cylinder rim
    const rimGrad = ctx.createLinearGradient(-rx, 0, rx, 0);
    rimGrad.addColorStop(0, palette.dark);
    rimGrad.addColorStop(0.45, palette.mid);
    rimGrad.addColorStop(1, palette.dark);

    ctx.beginPath();
    ctx.ellipse(0, rimDepth, rx, ry, 0, 0, Math.PI);
    ctx.lineTo(-rx, 0);
    ctx.ellipse(0, 0, rx, ry, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fillStyle = rimGrad;
    ctx.fill();

    // Top face of tablet
    const faceGrad = ctx.createRadialGradient(-rx * 0.3, -ry * 0.35, r * 0.1, 0, 0, rx);
    faceGrad.addColorStop(0, palette.highlight);
    faceGrad.addColorStop(0.55, palette.mid);
    faceGrad.addColorStop(1, palette.dark);

    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = faceGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Center pharmaceutical score line
    ctx.beginPath();
    ctx.moveTo(-rx * 0.68, 0);
    ctx.lineTo(rx * 0.68, 0);
    ctx.strokeStyle = palette.score;
    ctx.lineWidth = Math.max(1.8, r * 0.08);
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.restore();
  }

  // Palettes (Yashwal Orange, Deep Navy & Pearl White)
  const PALETTE_BLUE = {
    highlight: "#16307f",
    mid: "#000d33",
    dark: "#00061a",
    rim: "#0b1e5c",
    score: "rgba(255, 255, 255, 0.45)"
  };

  const PALETTE_TEAL = {
    highlight: "#ffa22e",
    mid: "#f85e00",
    dark: "#d93700",
    rim: "#b52b00",
    score: "rgba(255, 255, 255, 0.72)"
  };

  const PALETTE_PEARL = {
    highlight: "#ffffff",
    mid: "#fff6ef",
    dark: "#e6cfc0",
    rim: "#c9ab97",
    score: "rgba(217, 55, 0, 0.38)"
  };

  // Molecular Hex Ring Geometry
  const hexAtoms = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3;
    return {
      x: Math.cos(a) * 86,
      y: Math.sin(a) * 86,
      z: (i % 2 === 0 ? 1 : -1) * 18,
      isBlue: i % 2 === 0
    };
  });

  const satAtoms = hexAtoms.map((pt, i) => ({
    x: pt.x * 1.62,
    y: pt.y * 1.62,
    z: -pt.z * 1.85,
    parentIdx: i
  }));

  // Floating Ambient Cleanroom Particles
  const microParticles = Array.from({ length: 18 }, (_, i) => ({
    x: Math.cos(i * 1.7) * (110 + (i % 4) * 28),
    y: Math.sin(i * 2.1) * (80 + (i % 3) * 24),
    z: ((i % 5) - 2) * 45,
    r: 2.5 + (i % 3) * 1.4,
    teal: i % 2 === 0
  }));

  function renderFrame(t) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = container.clientWidth || 460;
    const h = container.clientHeight || 310;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    if (!prefersReducedMotion) {
      rotY += (targetRotY + dragRotY + Math.sin(t * 0.45) * 0.22 - rotY) * 0.08;
      rotX += (targetRotX + dragRotX + Math.cos(t * 0.35) * 0.12 - rotX) * 0.08;
    }

    // Soft center warm cleanroom aura
    const aura = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.42);
    aura.addColorStop(0, "rgba(248, 94, 0, 0.14)");
    aura.addColorStop(0.55, "rgba(0, 13, 51, 0.06)");
    aura.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    const drawQueue = [];

    // Queue ambient micro-particles
    microParticles.forEach((p, idx) => {
      const drift = prefersReducedMotion ? 0 : Math.sin(t * 1.1 + idx) * 6;
      const rv = rotateVec({ x: p.x, y: p.y + drift, z: p.z }, rotX * 0.6, rotY * 0.6);
      const proj = project(rv, w, h);
      drawQueue.push({
        z: rv.z,
        draw: () => {
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, p.r * proj.scale, 0, Math.PI * 2);
          ctx.fillStyle = p.teal ? "rgba(248, 94, 0, 0.44)" : "rgba(0, 13, 51, 0.28)";
          ctx.fill();
        }
      });
    });

    if (currentMode === "dosage") {
      // Orbital 3D Ring Segments (front & back sorted)
      const ringSteps = 36;
      const ringR = Math.min(w, h) * 0.42;
      for (let i = 0; i < ringSteps; i++) {
        const a1 = (i / ringSteps) * Math.PI * 2 + (prefersReducedMotion ? 0 : t * 0.25);
        const a2 = ((i + 1) / ringSteps) * Math.PI * 2 + (prefersReducedMotion ? 0 : t * 0.25);
        const p1 = rotateVec({ x: Math.cos(a1) * ringR, y: Math.sin(a1) * ringR * 0.42, z: Math.sin(a1) * ringR * 0.65 }, rotX, rotY, -0.32);
        const p2 = rotateVec({ x: Math.cos(a2) * ringR, y: Math.sin(a2) * ringR * 0.42, z: Math.sin(a2) * ringR * 0.65 }, rotX, rotY, -0.32);
        const sp1 = project(p1, w, h);
        const sp2 = project(p2, w, h);
        drawQueue.push({
          z: (p1.z + p2.z) * 0.5,
          draw: () => {
            ctx.beginPath();
            ctx.moveTo(sp1.x, sp1.y);
            ctx.lineTo(sp2.x, sp2.y);
            ctx.strokeStyle = p1.z < 0 ? "rgba(248, 94, 0, 0.42)" : "rgba(0, 13, 51, 0.15)";
            ctx.lineWidth = p1.z < 0 ? 2.1 : 1.2;
            ctx.stroke();
          }
        });
      }

      // Hero Capsule (Orange + Pearl)
      const bob1 = prefersReducedMotion ? 0 : Math.sin(t * 1.4) * 7;
      const cap1Center = rotateVec({ x: -34, y: -6 + bob1, z: -18 }, rotX, rotY);
      const cap1Axis = rotateVec({ x: 0.68, y: -0.66, z: 0.31 }, rotX, rotY);
      drawQueue.push({
        z: cap1Center.z,
        draw: () => drawCapsule3D(cap1Center, cap1Axis, 34, 24, PALETTE_TEAL, PALETTE_PEARL, w, h)
      });

      // Accent Capsule (Deep Navy + Pearl)
      const bob2 = prefersReducedMotion ? 0 : Math.cos(t * 1.25) * 6;
      const cap2Center = rotateVec({ x: 76, y: 38 + bob2, z: 22 }, rotX, rotY);
      const cap2Axis = rotateVec({ x: -0.62, y: -0.62, z: -0.48 }, rotX, rotY);
      drawQueue.push({
        z: cap2Center.z,
        draw: () => drawCapsule3D(cap2Center, cap2Axis, 24, 17, PALETTE_BLUE, PALETTE_PEARL, w, h)
      });

      // Tablet 1 (Pearl Scored Tablet)
      const tab1Center = rotateVec({ x: 66, y: -48 - bob2 * 0.7, z: -8 }, rotX, rotY);
      const tab1Normal = rotateVec({ x: 0.32, y: -0.45, z: 0.83 }, rotX + (prefersReducedMotion ? 0 : Math.sin(t * 0.8) * 0.25), rotY);
      drawQueue.push({
        z: tab1Center.z,
        draw: () => drawTablet3D(tab1Center, tab1Normal, 30, 11, PALETTE_PEARL, w, h)
      });

      // Tablet 2 (Teal Coated Tablet)
      const tab2Center = rotateVec({ x: -88, y: 54 + bob1 * 0.6, z: 16 }, rotX, rotY);
      const tab2Normal = rotateVec({ x: -0.35, y: 0.38, z: 0.85 }, rotX, rotY + (prefersReducedMotion ? 0 : Math.cos(t * 0.7) * 0.25));
      drawQueue.push({
        z: tab2Center.z,
        draw: () => drawTablet3D(tab2Center, tab2Normal, 23, 9, PALETTE_TEAL, w, h)
      });
    } else {
      // Mode 2: 3D Molecular Matrix
      const spin = prefersReducedMotion ? 0 : t * 0.45;
      const rHex = hexAtoms.map((a) => rotateVec(a, rotX + Math.sin(spin * 0.5) * 0.2, rotY + spin));
      const rSat = satAtoms.map((a) => rotateVec(a, rotX + Math.sin(spin * 0.5) * 0.2, rotY + spin));
      const pHex = rHex.map((a) => project(a, w, h));
      const pSat = rSat.map((a) => project(a, w, h));

      // Ring Bonds
      for (let i = 0; i < 6; i++) {
        const next = (i + 1) % 6;
        const zAvg = (rHex[i].z + rHex[next].z) * 0.5;
        drawQueue.push({
          z: zAvg,
          draw: () => {
            ctx.beginPath();
            ctx.moveTo(pHex[i].x, pHex[i].y);
            ctx.lineTo(pHex[next].x, pHex[next].y);
            ctx.strokeStyle = "rgba(0, 13, 51, 0.45)";
            ctx.lineWidth = 3.2;
            ctx.stroke();
          }
        });

        // Satellite Bonds
        const satZ = (rHex[i].z + rSat[i].z) * 0.5;
        drawQueue.push({
          z: satZ,
          draw: () => {
            ctx.beginPath();
            ctx.moveTo(pHex[i].x, pHex[i].y);
            ctx.lineTo(pSat[i].x, pSat[i].y);
            ctx.strokeStyle = "rgba(248, 94, 0, 0.42)";
            ctx.lineWidth = 2.2;
            ctx.stroke();
          }
        });
      }

      // Central Core Atom
      const corePos = project({ x: 0, y: 0, z: 0 }, w, h);
      drawQueue.push({
        z: 0,
        draw: () => drawShadedSphere(corePos.x, corePos.y, 20 * corePos.scale, "#ffa22e", "#f85e00", "#d93700")
      });

      // Hex Atoms
      rHex.forEach((rv, i) => {
        const proj = pHex[i];
        const isBlue = hexAtoms[i].isBlue;
        drawQueue.push({
          z: rv.z,
          draw: () =>
            drawShadedSphere(
              proj.x,
              proj.y,
              15 * proj.scale,
              isBlue ? "#16307f" : "#ffa22e",
              isBlue ? "#000d33" : "#f85e00",
              isBlue ? "#00061a" : "#d93700"
            )
        });
      });

      // Satellite Atoms
      rSat.forEach((rv, i) => {
        const proj = pSat[i];
        drawQueue.push({
          z: rv.z,
          draw: () => drawShadedSphere(proj.x, proj.y, 10 * proj.scale, "#ffffff", "#e2e8f0", "#94a3b8")
        });
      });
    }

    // Painter's Algorithm Depth Sort (back to front)
    drawQueue.sort((a, b) => b.z - a.z);
    drawQueue.forEach((item) => item.draw());

    ctx.restore();
  }

  const startTime = performance.now();
  let isStageVisible = true;
  let rafId = 0;

  function loop(now) {
    rafId = 0;
    if (!isStageVisible || document.hidden) return;
    const t = (now - startTime) / 1000;
    renderFrame(t);
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function startLoop() {
    if (prefersReducedMotion || rafId || !isStageVisible || document.hidden) return;
    rafId = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (!rafId) return;
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        isStageVisible = Boolean(entries[0]?.isIntersecting);
        if (isStageVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    obs.observe(container);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  if (prefersReducedMotion) {
    renderFrame(0);
  } else {
    startLoop();
  }
}

/* ==========================================================================
   3D Interactive Card Tilt & Specular Sheen
   ========================================================================== */
function initTiltOnElements(elements) {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  if (prefersReducedMotion || isTouch || !elements) return;

  elements.forEach((card) => {
    if (card.dataset.tiltBound === "true") return;
    card.dataset.tiltBound = "true";
    const maxTilt = Number(card.dataset.tiltMax || 5.5);

    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      const rotateY = (px - 0.5) * (maxTilt * 2);
      const rotateX = (0.5 - py) * (maxTilt * 2);

      card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      if (typeof window.gsap !== "undefined") {
        window.gsap.to(card, {
          transformPerspective: 1000,
          rotateX: Number(rotateX.toFixed(2)),
          rotateY: Number(rotateY.toFixed(2)),
          y: -4,
          duration: 0.32,
          ease: "power2.out",
          overwrite: "auto"
        });
      } else {
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      }
    });

    card.addEventListener("pointerleave", () => {
      if (typeof window.gsap !== "undefined") {
        window.gsap.to(card, {
          rotateX: 0,
          rotateY: 0,
          y: 0,
          duration: 0.55,
          ease: "power3.out",
          overwrite: "auto",
          clearProps: "transform"
        });
      } else {
        card.style.transform = "";
      }
    });
  });
}

window.initTiltOnElements = initTiltOnElements;

function initCardTilt() {
  initTiltOnElements(document.querySelectorAll(".tilt-3d"));
}
