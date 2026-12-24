(() => {
  'use strict';

  function createChristmasEngine(canvas, options = {}) {
    const ctx = canvas.getContext('2d');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isPreview = Boolean(options.isPreview);

    let config = options.config || window.ChristmasConfig.DEFAULT_CONFIG;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isHidden = document.hidden;
    let isDimmed = false;

    let rotation = 0;
    let stars = [];
    let snow = [];
    let sparkles = [];
    let treeParticles = [];
    let fireworks = [];
    let floatingOrnaments = [];

    function getEffects() {
      const fx = config.effects || {};
      return {
        style: config.animation?.style || 'magical-wonderland',
        snowfall: fx.snowfall !== false,
        snowSpeed: Number(fx.snowSpeed ?? 0.9),
        snowDensity: Number(fx.snowDensity ?? 1.0),
        snowSize: Number(fx.snowSize ?? 1.0),
        particles: fx.particles !== false,
        sparkleIntensity: Number(fx.sparkleIntensity ?? 0.9),
        particleCount: Number(fx.particleCount ?? 1.0),
        treeLights: fx.treeLights !== false,
        lightBrightness: Number(fx.lightBrightness ?? 1.05),
        twinkleSpeed: Number(fx.twinkleSpeed ?? 0.9),
        glowIntensity: Number(fx.glowIntensity ?? 1.0),
        confetti: fx.confetti !== false,
        primaryColor: fx.primaryColor || '#ffd97d',
        secondaryColor: fx.secondaryColor || '#ff5e6c'
      };
    }

    function applyCssVars(fx) {
      document.body.dataset.animStyle = fx.style;
      document.documentElement.style.setProperty('--anim-accent', fx.primaryColor);
      document.documentElement.style.setProperty('--anim-secondary', fx.secondaryColor);
      document.documentElement.style.setProperty('--anim-glow-strength', String(fx.glowIntensity));
      const twinkleSec = Math.max(0.8, 3.4 / Math.max(0.3, fx.twinkleSpeed));
      document.documentElement.style.setProperty('--anim-twinkle-duration', `${twinkleSec.toFixed(2)}s`);
    }

    function getTreeMetrics() {
      if (isPreview) {
        return {
          baseX: width / 2,
          baseY: height * 0.64,
          treeHeight: height * 0.48,
          maxRadius: Math.min(width * 0.24, height * 0.26)
        };
      }
      // Strictly matches .tree-space in css/style.css so tree stays ABOVE greeting text
      const treeSpaceBottom = width <= 560
        ? Math.min(360, Math.max(290, height * 0.48))
        : Math.min(450, Math.max(320, height * 0.54));
      const baseY = treeSpaceBottom - 18;
      const treeHeight = Math.min(baseY - 46, 300);
      const maxRadius = Math.min(width * 0.28, 145);
      return { baseX: width / 2, baseY, treeHeight, maxRadius };
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initScene();
    }

    function initScene() {
      const fx = getEffects();
      applyCssVars(fx);
      const metrics = getTreeMetrics();

      const starCount = Math.min(120, Math.max(24, Math.floor((width * height) / 10000)));
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.85,
        r: Math.random() * 1.4 + 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 1.8
      }));

      const baseSnow = fx.style === 'classic-snowfall' ? 110 : 65;
      const snowCount = Math.min(200, Math.max(15, Math.floor(baseSnow * fx.snowDensity)));
      snow = Array.from({ length: snowCount }, () => {
        const depth = Math.random();
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: (0.7 + depth * 2.2) * fx.snowSize,
          speedY: (0.35 + depth * 1.1) * fx.snowSpeed,
          wobbleAmp: 0.2 + depth * 0.7,
          wobbleSpeed: 0.0007 + depth * 0.0009,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.28 + depth * 0.58
        };
      });

      const baseSparkles = fx.style === 'sparkles-magic' ? 68 : fx.style === 'festive-celebration' ? 48 : 34;
      const sparkleTotal = Math.min(120, Math.max(10, Math.floor(baseSparkles * fx.particleCount)));
      sparkles = Array.from({ length: sparkleTotal }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.2 + Math.random() * 2.6,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -(0.18 + Math.random() * 0.55),
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.55,
        useSecondary: Math.random() > 0.65
      }));

      const ornamentColors = [fx.primaryColor, fx.secondaryColor, '#58c4ff', '#2ec47b'];
      floatingOrnaments = Array.from({ length: 14 }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 4 + Math.random() * 5,
        speedY: 0.22 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        color: ornamentColors[i % ornamentColors.length]
      }));

      treeParticles = [];
      const totalPoints = Math.min(520, Math.floor(400 * Math.max(0.6, fx.particleCount)));
      const festiveColors = [fx.secondaryColor, fx.primaryColor, '#58c4ff', '#2ec47b'];

      for (let i = 0; i < totalPoints; i++) {
        const t = i / totalPoints;
        const angle = t * Math.PI * 16;
        const radius = (1 - t) * metrics.maxRadius;
        const y = -t * metrics.treeHeight;

        let type = 'leaf';
        let color = i % 3 === 0 ? '#1b8a5a' : '#2ec47b';
        let size = 1.6 + Math.random() * 1.1;

        if (i % 10 === 0) {
          type = 'garland';
          color = fx.primaryColor;
          size = fx.style === 'twinkling-lights' ? 2.9 : 2.3;
        } else if (i % 17 === 0) {
          type = 'ornament';
          color = festiveColors[i % festiveColors.length];
          size = fx.style === 'twinkling-lights' ? 3.5 : 2.9;
        }

        treeParticles.push({ t, angle, radius, y, type, color, size, phase: Math.random() * Math.PI * 2 });
      }
    }

    function drawStar(cx, cy, outerR, innerR, color, alpha, glow) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = alpha;
      ctx.shadowColor = color;
      ctx.shadowBlur = 22 * glow;
      ctx.fillStyle = color;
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

    function drawTree(now, fx, dim) {
      const { baseX, baseY, treeHeight } = getTreeMetrics();
      if (!reducedMotionQuery.matches) rotation += 0.008;

      const projected = [];
      for (const pt of treeParticles) {
        if (!fx.treeLights && pt.type !== 'leaf') continue;
        const angle = pt.angle + rotation;
        const x3d = Math.cos(angle) * pt.radius;
        const z3d = Math.sin(angle) * pt.radius;
        const scale = 600 / (600 + z3d);
        projected.push({
          x: baseX + x3d * scale,
          y: baseY + pt.y * scale,
          z: z3d,
          scale,
          pt
        });
      }
      projected.sort((a, b) => b.z - a.z);

      for (const item of projected) {
        const { x, y, scale, pt } = item;
        const tw = reducedMotionQuery.matches
          ? 0.9
          : 0.55 + 0.45 * Math.sin(now * 0.0025 * fx.twinkleSpeed + pt.phase);
        const brightness = pt.type === 'leaf' ? 0.85 : Math.min(1.25, fx.lightBrightness);

        ctx.save();
        ctx.globalAlpha = Math.min(1, tw * (0.55 + 0.45 * scale) * brightness * dim);
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = (pt.type === 'leaf' ? 6 : 16) * fx.glowIntensity;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(x, y, pt.size * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const pulse = reducedMotionQuery.matches ? 1 : 1 + 0.08 * Math.sin(now * 0.004 * fx.twinkleSpeed);
      drawStar(baseX, baseY - treeHeight - 10, (isPreview ? 11 : 14) * pulse, (isPreview ? 5 : 6) * pulse, fx.primaryColor, dim, fx.glowIntensity);
    }

    function drawSnow(now, fx, dim) {
      if (!fx.snowfall) return;
      for (const f of snow) {
        if (!reducedMotionQuery.matches) {
          f.y += f.speedY;
          f.x += Math.sin(now * f.wobbleSpeed + f.phase) * f.wobbleAmp;
          if (f.y > height + 10) { f.y = -10; f.x = Math.random() * width; }
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${(f.alpha * dim).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawSparkles(now, fx, dim) {
      if (!fx.particles) return;
      for (const s of sparkles) {
        if (!reducedMotionQuery.matches) {
          s.x += s.vx;
          s.y += s.vy;
          if (s.y < -12) { s.y = height + 12; s.x = Math.random() * width; }
        }
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(now * 0.0025 * fx.twinkleSpeed + s.phase));
        const color = s.useSecondary && fx.style === 'festive-celebration' ? fx.secondaryColor : fx.primaryColor;
        ctx.save();
        ctx.globalAlpha = Math.min(1, s.alpha * tw * fx.sparkleIntensity * dim);
        ctx.shadowColor = color;
        ctx.shadowBlur = 14 * fx.glowIntensity;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function drawFestiveOrnaments(now, fx, dim) {
      if (fx.style !== 'festive-celebration') return;
      for (const o of floatingOrnaments) {
        if (!reducedMotionQuery.matches) {
          o.y -= o.speedY;
          o.x += Math.sin(now * 0.001 + o.phase) * 0.35;
          if (o.y < -20) { o.y = height + 20; o.x = Math.random() * width; }
        }
        ctx.save();
        ctx.globalAlpha = 0.55 * dim;
        ctx.shadowColor = o.color;
        ctx.shadowBlur = 12 * fx.glowIntensity;
        ctx.fillStyle = o.color;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function launchFirework(x, y) {
      const fx = getEffects();
      if (reducedMotionQuery.matches || !fx.confetti) return;
      const palette = [fx.primaryColor, fx.secondaryColor, '#70d6ff', '#a8ff78', '#fff3b0'];
      const color = palette[Math.floor(Math.random() * palette.length)];
      for (let i = 0; i < 42; i++) {
        const angle = (Math.PI * 2 * i) / 42;
        const speed = 1 + Math.random() * 3.2;
        fireworks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, alpha: 1, decay: 0.014 + Math.random() * 0.012, size: 1.2 + Math.random() * 1.8, color });
      }
    }

    function triggerGiftCelebration() {
      const fx = getEffects();
      if (reducedMotionQuery.matches || !fx.confetti) return;
      if (typeof window.confetti === 'function') {
        try {
          window.confetti({
            particleCount: 80,
            spread: 75,
            origin: { y: 0.6 },
            colors: [fx.primaryColor, fx.secondaryColor, '#2ec47b', '#fff6dc', '#70d6ff']
          });
          return;
        } catch { /* fallback below */ }
      }
      launchFirework(width * 0.3, height * 0.28);
      launchFirework(width * 0.7, height * 0.28);
    }

    function triggerGrandFinale() {
      const fx = getEffects();
      if (reducedMotionQuery.matches || !fx.confetti) return;

      // Multi-burst fireworks on the existing canvas
      launchFirework(width * 0.25, height * 0.25);
      launchFirework(width * 0.75, height * 0.22);
      setTimeout(() => launchFirework(width * 0.5, height * 0.18), 260);
      setTimeout(() => launchFirework(width * 0.2, height * 0.35), 520);
      setTimeout(() => launchFirework(width * 0.8, height * 0.32), 680);

      // Intensified confetti burst if library is loaded
      if (typeof window.confetti === 'function') {
        try {
          window.confetti({
            particleCount: 110,
            spread: 95,
            origin: { y: 0.58 },
            colors: [fx.primaryColor, fx.secondaryColor, '#2ec47b', '#fff6dc', '#70d6ff']
          });
          setTimeout(() => {
            window.confetti({ particleCount: 70, angle: 60, spread: 65, origin: { x: 0, y: 0.65 } });
            window.confetti({ particleCount: 70, angle: 120, spread: 65, origin: { x: 1, y: 0.65 } });
          }, 300);
        } catch { /* fallback already launched fireworks */ }
      }
    }

    function drawFireworks(fx) {
      for (let i = fireworks.length - 1; i >= 0; i--) {
        const f = fireworks[i];
        f.x += f.vx; f.y += f.vy; f.vy += 0.04; f.alpha -= f.decay;
        if (f.alpha <= 0) { fireworks.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = f.alpha;
        ctx.shadowColor = f.color;
        ctx.shadowBlur = 10 * fx.glowIntensity;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function render(now) {
      ctx.clearRect(0, 0, width, height);
      const fx = getEffects();
      const dim = isDimmed ? 0.35 : 1;

      for (const s of stars) {
        const tw = reducedMotionQuery.matches ? 0.7 : 0.3 + 0.7 * Math.abs(Math.sin(now * 0.001 * s.speed + s.phase));
        ctx.fillStyle = `rgba(255, 250, 235, ${(tw * 0.8 * dim).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (fx.style !== 'classic-snowfall') {
        drawTree(now, fx, dim);
      } else {
        drawStar(width / 2, height * 0.22, 16, 7, '#e8f4ff', 0.8 * dim, fx.glowIntensity);
      }

      drawFestiveOrnaments(now, fx, dim);
      drawSparkles(now, fx, dim);
      drawSnow(now, fx, dim);
      drawFireworks(fx);
    }

    function loop(now) {
      if (isHidden) { rafId = null; return; }
      render(now);
      rafId = requestAnimationFrame(loop);
    }

    function start() { if (rafId === null && !isHidden) rafId = requestAnimationFrame(loop); }
    function stop() { if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } }

    const onResize = () => resize();
    const onVisibility = () => { isHidden = document.hidden; if (isHidden) stop(); else start(); };

    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    resize();
    start();

    return {
      updateConfig: (newConfig) => { config = newConfig || config; initScene(); },
      replay: () => { rotation = 0; fireworks.length = 0; initScene(); },
      setDimmed: (val) => { isDimmed = Boolean(val); },
      launchFirework,
      triggerGiftCelebration,
      triggerGrandFinale,
      destroy: () => {
        stop();
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVisibility);
      }
    };
  }

  window.createChristmasEngine = createChristmasEngine;
})();