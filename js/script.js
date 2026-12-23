const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const overlay = document.querySelector('.overlay');
const replayBtn = document.getElementById('replayBtn');

let width = 0;
let height = 0;
let dpr = 1;

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// --- Configuration & State ---
let phase = 'comet'; // 'comet' -> 'tree' -> 'celebrate'
let startTime = performance.now();
let rotation = 0;
let treeRevealProgress = 0;
let lastAutoFirework = 0;

const stars = [];
const snow = [];
const treeParticles = [];
const cometTrail = [];
const fireworks = [];

// 1. Twinkling Background Stars
function initStars() {
  stars.length = 0;
  const count = Math.min(140, Math.floor((width * height) / 9000));
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height * 0.78,
      r: Math.random() * 1.6 + 0.4,
      twinkleSpeed: Math.random() * 0.03 + 0.01,
      phase: Math.random() * Math.PI * 2
    });
  }
}

// 2. Falling Snow
function initSnow() {
  snow.length = 0;
  const count = Math.min(160, Math.floor((width * height) / 8000));
  for (let i = 0; i < count; i++) {
    snow.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.4 + 0.8,
      speedY: Math.random() * 0.9 + 0.35,
      wobbleAmp: Math.random() * 0.8 + 0.2,
      wobbleSpeed: Math.random() * 0.02 + 0.008,
      phase: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.65 + 0.25
    });
  }
}

// 3. 3D Spiral Particle Christmas Tree
function initTree() {
  treeParticles.length = 0;
  const totalPoints = 480;
  const treeHeight = Math.min(height * 0.56, 460);
  const maxRadius = Math.min(width * 0.28, 210);
  const ornamentColors = ['#ff4d5a', '#ffd166', '#4cc9f0', '#ff9f1c', '#f72585'];

  for (let i = 0; i < totalPoints; i++) {
    const t = i / totalPoints; // 0 (bottom) to 1 (top)
    const angle = t * Math.PI * 18; // Spiral turns
    const radius = (1 - t) * maxRadius + (Math.random() - 0.5) * 10;
    const y = -t * treeHeight;

    let type = 'leaf';
    let color = '#2ec47b';
    let size = Math.random() * 1.8 + 1.4;

    if (i % 11 === 0) {
      type = 'garland';
      color = '#ffd97d';
      size = 2.4;
    } else if (i % 19 === 0) {
      type = 'ornament';
      color = ornamentColors[Math.floor(Math.random() * ornamentColors.length)];
      size = Math.random() * 2 + 2.8;
    } else if (Math.random() < 0.35) {
      color = '#1b8a5a';
    }

    treeParticles.push({
      t,
      angle,
      radius,
      y,
      type,
      color,
      size,
      sparklePhase: Math.random() * Math.PI * 2
    });
  }
}

// 4. Fireworks
function launchFirework(x, y) {
  const palette = ['#ffd166', '#ff5c8a', '#70d6ff', '#a8ff78', '#fff3b0', '#ff9770'];
  const baseColor = palette[Math.floor(Math.random() * palette.length)];
  const count = 65;

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
    const speed = Math.random() * 3.8 + 1.2;
    fireworks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: Math.random() * 0.015 + 0.01,
      size: Math.random() * 2.2 + 1.2,
      color: Math.random() < 0.25 ? '#ffffff' : baseColor
    });
  }
}

function resetAnimation() {
  phase = 'comet';
  startTime = performance.now();
  treeRevealProgress = 0;
  cometTrail.length = 0;
  fireworks.length = 0;
  overlay.classList.remove('show');
  initStars();
  initSnow();
  initTree();
}

canvas.addEventListener('click', (e) => {
  launchFirework(e.clientX, e.clientY);
});

replayBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  resetAnimation();
});

// Helper: Draw glowing 5-point star on top of the tree
function drawTopStar(cx, cy, outerR, innerR, alpha) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha;
  ctx.shadowColor = '#ffe066';
  ctx.shadowBlur = 28;
  ctx.fillStyle = '#fff3b0';

  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (Math.PI * i) / 5 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Main Animation Loop
function animate(now) {
  const elapsed = (now - startTime) / 1000;
  ctx.clearRect(0, 0, width, height);

  // Subtle floor glow under the tree
  const baseX = width / 2;
  const baseY = height * 0.78;
  const treeHeight = Math.min(height * 0.56, 460);

  // 1. Draw Stars
  for (const s of stars) {
    const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(now * 0.001 * 2 + s.phase));
    ctx.fillStyle = `rgba(255, 250, 235, ${twinkle * 0.85})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Intro Comet Phase (0s - 1.8s)
  if (phase === 'comet') {
    const p = Math.min(elapsed / 1.8, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const cx = width * 0.08 + (baseX - width * 0.08) * eased;
    const cy = height * 0.14 + (baseY - height * 0.14) * eased - Math.sin(p * Math.PI) * 140;

    for (let i = 0; i < 4; i++) {
      cometTrail.push({
        x: cx + (Math.random() - 0.5) * 6,
        y: cy + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        alpha: 1,
        r: Math.random() * 2.5 + 1.5
      });
    }

    if (p >= 1) {
      phase = 'tree';
      launchFirework(baseX, baseY - 20);
    }
  }

  // Render Comet Trail
  for (let i = cometTrail.length - 1; i >= 0; i--) {
    const pt = cometTrail[i];
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.alpha -= 0.025;
    if (pt.alpha <= 0) {
      cometTrail.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = pt.alpha;
    ctx.shadowColor = '#ffd166';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ffe8a3';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Draw 3D Spiral Particle Tree
  if (phase === 'tree' || phase === 'celebrate') {
    treeRevealProgress = Math.min(treeRevealProgress + 0.014, 1);
    rotation += 0.01;

    // Sort back-to-front using 3D Z coordinate
    const projected = [];
    for (const pt of treeParticles) {
      if (pt.t > treeRevealProgress) continue;

      const angle = pt.angle + rotation;
      const x3d = Math.cos(angle) * pt.radius;
      const z3d = Math.sin(angle) * pt.radius;
      const perspective = 600 / (600 + z3d);

      projected.push({
        x: baseX + x3d * perspective,
        y: baseY + pt.y * perspective,
        z: z3d,
        scale: perspective,
        pt
      });
    }
    projected.sort((a, b) => b.z - a.z);

    for (const item of projected) {
      const { x, y, scale, pt } = item;
      const twinkle = pt.type === 'leaf'
        ? 0.75 + 0.25 * Math.sin(now * 0.004 + pt.sparklePhase)
        : 0.7 + 0.3 * Math.sin(now * 0.007 + pt.sparklePhase);

      ctx.save();
      ctx.globalAlpha = twinkle * (0.55 + 0.45 * scale);
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = pt.type === 'leaf' ? 8 : 16;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(x, y, pt.size * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (treeRevealProgress > 0.92) {
      const starAlpha = Math.min((treeRevealProgress - 0.92) / 0.08, 1);
      const pulse = 1 + 0.08 * Math.sin(now * 0.006);
      drawTopStar(baseX, baseY - treeHeight - 10, 16 * pulse, 7 * pulse, starAlpha);
    }

    if (treeRevealProgress >= 1 && phase === 'tree') {
      phase = 'celebrate';
      overlay.classList.add('show');
      lastAutoFirework = now;
      launchFirework(width * 0.25, height * 0.25);
      launchFirework(width * 0.75, height * 0.22);
    }
  }

  // 4. Auto Fireworks during Celebration
  if (phase === 'celebrate' && now - lastAutoFirework > 2600) {
    lastAutoFirework = now;
    const fx = width * (0.18 + Math.random() * 0.64);
    const fy = height * (0.14 + Math.random() * 0.3);
    launchFirework(fx, fy);
  }

  for (let i = fireworks.length - 1; i >= 0; i--) {
    const f = fireworks[i];
    f.x += f.vx;
    f.y += f.vy;
    f.vy += 0.045; // gravity
    f.vx *= 0.985;
    f.alpha -= f.decay;

    if (f.alpha <= 0) {
      fireworks.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = f.alpha;
    ctx.shadowColor = f.color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5. Falling Snow
  for (const flake of snow) {
    flake.y += flake.speedY;
    flake.x += Math.sin(now * 0.001 + flake.phase) * flake.wobbleAmp;

    if (flake.y > height + 10) {
      flake.y = -10;
      flake.x = Math.random() * width;
    }
    ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
    ctx.beginPath();
    ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
    ctx.fill();
  }

  requestAnimationFrame(animate);
}

resetAnimation();
requestAnimationFrame(animate);