(() => {
  'use strict';

  function createChristmasEngine(canvas, options = {}) {
    const ctx = canvas.getContext('2d');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let config = options.config || window.ChristmasConfig.DEFAULT_CONFIG;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isHidden = document.hidden;
    let isDimmed = false;

    let style = config.animation.style || 'classic-tree';
    let rotation = 0;
    let startTime = performance.now();
    let phase = 'comet';
    let treeRevealProgress = 0;
    let lastAutoFirework = 0;

    let stars = [];
    let snow = [];
    let treeParticles = [];
    let cometTrail = [];
    let fireworks = [];
    let bokeh = [];
    let sleighX = -180;

    function getIntensityFactor() {
      const m = config.animation.intensity;
      if (m === 'minimal') return 0.55;
      if (m === 'magical') return 1.35;
      return 1;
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
      const factor = getIntensityFactor();

      const starCount = Math.min(140, Math.floor(((width * height) / 9500) * factor));
      stars = Array.from({ length: Math.max(24, starCount) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.8,
        r: Math.random() * 1.5 + 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 2
      }));

      const snowCount = Math.min(150, Math.floor(((width * height) / 9000) * factor));
      snow = Array.from({ length: Math.max(25, snowCount) }, () => {
        const depth = Math.random();
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.8 + depth * 2.5,
          speedY: 0.3 + depth * 1.05,
          wobbleAmp: 0.15 + depth * 0.65,
          wobbleSpeed: 0.0007 + depth * 0.0008,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.25 + depth * 0.6
        };
      });

      treeParticles = [];
      const totalPoints = Math.floor(460 * Math.min(1.15, factor));
      const treeHeight = Math.min(height * 0.44, 340);
      const maxRadius = Math.min(width * 0.3, 155);
      const ornaments = ['#ff4d5a', '#ffd166', '#4cc9f0', '#ff9f1c', '#f72585'];

      for (let i = 0; i < totalPoints; i++) {
        const t = i / totalPoints;
        const angle = t * Math.PI * 18;
        const radius = (1 - t) * maxRadius + (Math.random() - 0.5) * 8;
        const y = -t * treeHeight;

        let type = 'leaf';
        let color = i % 3 === 0 ? '#1b8a5a' : '#2ec47b';
        let size = Math.random() * 1.6 + 1.3;

        if (i % 11 === 0) {
          type = 'garland';
          color = '#ffd97d';
          size = 2.3;
        } else if (i % 19 === 0) {
          type = 'ornament';
          color = ornaments[i % ornaments.length];
          size = Math.random() * 1.6 + 2.6;
        }

        treeParticles.push({
          t,
          angle,
          radius,
          y,
          type,
          color,
          size,
          sparklePhase: Math.random() * Math.PI * 2,
          sparkleSpeed: 0.003 + Math.random() * 0.004
        });
      }

      const bokehCount = Math.floor(38 * factor);
      bokeh = Array.from({ length: bokehCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 4 + Math.random() * 20,
        speedY: 0.15 + Math.random() * 0.45,
        alpha: 0.08 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2
      }));

      sleighX = -220;
    }

    function launchFirework(x, y) {
      if (reducedMotionQuery.matches || !config.effects.confetti) return;
      const palette = ['#ffd166', '#ff5c8a', '#70d6ff', '#a8ff78', '#fff3b0', '#ff9770'];
      const baseColor = palette[Math.floor(Math.random() * palette.length)];
      for (let i = 0; i < 48; i++) {
        const angle = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.2;
        const speed = Math.random() * 3.4 + 1.1;
        fireworks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: Math.random() * 0.016 + 0.012,
          size: Math.random() * 2 + 1.1,
          color: Math.random() < 0.25 ? '#ffffff' : baseColor
        });
      }
    }

    /**
     * Celebratory burst using canvas-confetti CDN when available,
     * with automatic fallback to built-in canvas fireworks.
     */
    function triggerGiftCelebration() {
      if (reducedMotionQuery.matches || !config.effects.confetti) return;
      if (typeof window.confetti === 'function') {
        try {
          window.confetti({
            particleCount: 80,
            spread: 75,
            origin: { y: 0.6 },
            colors: ['#ffd97d', '#ff4d5a', '#2ec47b', '#fff6dc', '#70d6ff']
          });
          return;
        } catch {
          // Fallback below
        }
      }
      launchFirework(width * 0.3, height * 0.28);
      launchFirework(width * 0.7, height * 0.28);
    }

    function drawStar(cx, cy, outerR, innerR, alpha, color = '#fff3b0') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = alpha;
      ctx.shadowColor = '#ffd97d';
      ctx.shadowBlur = 24 * (config.effects.glowIntensity || 0.85);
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

    function drawStars(now) {
      for (const s of stars) {
        const tw = reducedMotionQuery.matches
          ? 0.75
          : 0.35 + 0.65 * Math.abs(Math.sin(now * 0.001 * s.speed + s.phase));
        ctx.fillStyle = `rgba(255, 250, 235, ${tw * 0.85})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawSnow(now, multiplier = 1) {
      if (!config.effects.snowfall) return;
      for (const f of snow) {
        if (!reducedMotionQuery.matches) {
          f.y += f.speedY * multiplier;
          f.x += Math.sin(now * f.wobbleSpeed + f.phase) * f.wobbleAmp;
          if (f.y > height + 10) {
            f.y = -10;
            f.x = Math.random() * width;
          }
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawFireworks() {
      for (let i = fireworks.length - 1; i >= 0; i--) {
        const f = fireworks[i];
        f.x += f.vx;
        f.y += f.vy;
        f.vy += 0.045;
        f.vx *= 0.985;
        f.alpha -= f.decay;
        if (f.alpha <= 0) {
          fireworks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = f.alpha;
        ctx.shadowColor = f.color;
        ctx.shadowBlur = 10 * (config.effects.glowIntensity || 0.85);
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function drawClassicTree(now, dim) {
      const baseX = width / 2;
      const baseY = Math.min(height * 0.56, 405);
      const treeHeight = Math.min(height * 0.44, 340);
      const elapsed = (now - startTime) / 1000;

      if (phase === 'comet') {
        if (reducedMotionQuery.matches) {
          phase = 'celebrate';
          treeRevealProgress = 1;
        } else {
          const p = Math.min(elapsed / 1.4, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          const cx = width * 0.1 + (baseX - width * 0.1) * eased;
          const cy = height * 0.12 + (baseY - height * 0.12) * eased - Math.sin(p * Math.PI) * 90;
          for (let i = 0; i < 3; i++) {
            cometTrail.push({
              x: cx + (Math.random() - 0.5) * 5,
              y: cy + (Math.random() - 0.5) * 5,
              vx: (Math.random() - 0.5) * 0.5,
              vy: (Math.random() - 0.5) * 0.5,
              alpha: 1,
              r: Math.random() * 2.2 + 1.4
            });
          }
          if (p >= 1) {
            phase = 'tree';
            launchFirework(baseX, baseY - 24);
          }
        }
      }

      for (let i = cometTrail.length - 1; i >= 0; i--) {
        const pt = cometTrail[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.alpha -= 0.03;
        if (pt.alpha <= 0) {
          cometTrail.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = '#ffe8a3';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (phase === 'tree' || phase === 'celebrate') {
        if (reducedMotionQuery.matches) {
          treeRevealProgress = 1;
        } else {
          treeRevealProgress = Math.min(treeRevealProgress + 0.02, 1);
          rotation += 0.009;
        }

        const projected = [];
        for (const pt of treeParticles) {
          if (pt.t > treeRevealProgress) continue;
          if (!config.effects.treeLights && pt.type !== 'leaf') continue;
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

        const glow = config.effects.glowIntensity || 0.85;
        for (const item of projected) {
          const { x, y, scale, pt } = item;
          const tw = reducedMotionQuery.matches
            ? 0.9
            : 0.65 + 0.35 * Math.sin(now * pt.sparkleSpeed + pt.sparklePhase);
          ctx.save();
          ctx.globalAlpha = tw * (0.55 + 0.45 * scale) * dim;
          ctx.shadowColor = pt.color;
          ctx.shadowBlur = (pt.type === 'leaf' ? 7 : 15) * glow;
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(x, y, pt.size * scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (treeRevealProgress > 0.9) {
          const pulse = reducedMotionQuery.matches ? 1 : 1 + 0.08 * Math.sin(now * 0.005);
          drawStar(baseX, baseY - treeHeight - 10, 15 * pulse, 6.5 * pulse, dim);
        }

        if (treeRevealProgress >= 1 && phase === 'tree') {
          phase = 'celebrate';
          lastAutoFirework = now;
          if (typeof options.onRevealReady === 'function') options.onRevealReady();
        }
      }

      if (phase === 'celebrate' && !reducedMotionQuery.matches && !isDimmed && now - lastAutoFirework > 3600) {
        lastAutoFirework = now;
        launchFirework(width * (0.2 + Math.random() * 0.6), height * (0.14 + Math.random() * 0.22));
      }
    }

    function drawMagicalSnowfall(now, dim) {
      drawStars(now);
      if (config.effects.particles) {
        for (const b of bokeh) {
          b.y -= b.speedY * 0.3;
          if (b.y < -30) b.y = height + 30;
          ctx.save();
          ctx.globalAlpha = b.alpha * 0.9 * dim;
          ctx.fillStyle = '#ffe8b0';
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      drawSnow(now, 1.5);
    }

    function drawSantasArrival(now, dim) {
      drawStars(now);
      const moonX = width * 0.5;
      const moonY = Math.min(height * 0.26, 170);
      const moonR = Math.min(width * 0.16, 78);

      ctx.save();
      ctx.globalAlpha = 0.9 * dim;
      const grad = ctx.createRadialGradient(moonX, moonY, moonR * 0.2, moonX, moonY, moonR * 1.9);
      grad.addColorStop(0, 'rgba(255, 246, 220, 0.95)');
      grad.addColorStop(0.5, 'rgba(180, 205, 255, 0.4)');
      grad.addColorStop(1, 'rgba(10, 20, 40, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR * 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#eef4ff';
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (!reducedMotionQuery.matches) {
        sleighX += 1.45;
        if (sleighX > width + 220) sleighX = -220;
      }
      const sy = moonY + Math.sin(now * 0.002) * 14;

      if (config.effects.particles) {
        for (let i = 0; i < 18; i++) {
          ctx.save();
          ctx.globalAlpha = (1 - i / 18) * 0.6 * dim;
          ctx.fillStyle = '#ffd97d';
          ctx.beginPath();
          ctx.arc(sleighX - 24 - i * 10, sy + Math.sin(now * 0.008 + i) * 6, 3.2 - i * 0.12, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.save();
      ctx.translate(sleighX, sy);
      ctx.globalAlpha = 0.95 * dim;
      ctx.fillStyle = '#091224';
      ctx.strokeStyle = '#ffd97d';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-24, -8, 42, 16, 6);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-28, 12);
      ctx.lineTo(24, 12);
      ctx.stroke();
      ctx.fillStyle = '#ffd97d';
      ctx.beginPath();
      ctx.arc(46, -2, 6, 0, Math.PI * 2);
      ctx.arc(70, -4, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawSnow(now, 1.15);
    }

    function drawChristmasLights(now, dim) {
      drawStars(now);
      const baseX = width / 2;
      const baseY = Math.min(height * 0.56, 405);
      const treeH = Math.min(height * 0.42, 320);
      const maxW = Math.min(width * 0.32, 165);
      const layers = 9;
      const colors = ['#ff5e6c', '#ffd97d', '#2ec47b', '#58c4ff'];

      for (let i = 0; i < layers; i++) {
        const t = i / (layers - 1);
        const y = baseY - treeH * (1 - t);
        const halfW = maxW * t;
        const count = Math.max(2, Math.floor(2 + t * 9));

        ctx.save();
        ctx.globalAlpha = 0.28 * dim;
        ctx.strokeStyle = '#2ec47b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(baseX - halfW, y);
        ctx.quadraticCurveTo(baseX, y + 14, baseX + halfW, y);
        ctx.stroke();
        ctx.restore();

        for (let j = 0; j < count; j++) {
          const frac = count === 1 ? 0.5 : j / (count - 1);
          const lx = baseX - halfW + frac * halfW * 2;
          const ly = y + Math.sin(frac * Math.PI) * 10;
          const color = colors[(i + j) % colors.length];
          const tw = 0.45 + 0.55 * Math.abs(Math.sin(now * 0.003 + i + j * 0.9));
          ctx.save();
          ctx.globalAlpha = tw * dim;
          ctx.shadowColor = color;
          ctx.shadowBlur = 16 * (config.effects.glowIntensity || 0.85);
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      drawStar(baseX, baseY - treeH - 12, 15, 6.5, dim);
      drawSnow(now, 0.85);
    }

    function drawGiftReveal(now, dim) {
      drawStars(now);
      const cx = width / 2;
      const cy = Math.min(height * 0.36, 260);
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.min(width, height) * 0.42);
      grad.addColorStop(0, `rgba(255, 224, 150, ${0.42 * dim})`);
      grad.addColorStop(0.5, `rgba(255, 190, 90, ${0.14 * dim})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(width, height) * 0.42, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(now * 0.00025);
      ctx.globalAlpha = 0.16 * dim;
      ctx.fillStyle = '#ffe8b0';
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-10, -220);
        ctx.lineTo(10, -220);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      drawStar(cx, cy, 18, 8, dim);
      drawSnow(now, 0.9);
    }

    function drawSnowGlobe(now, dim) {
      drawStars(now);
      const cx = width / 2;
      const cy = Math.min(height * 0.36, 250);
      const r = Math.min(width * 0.34, 145);

      ctx.save();
      ctx.globalAlpha = dim;
      const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
      grad.addColorStop(0.7, 'rgba(15, 35, 70, 0.35)');
      grad.addColorStop(1, 'rgba(255, 224, 150, 0.28)');
      ctx.fillStyle = grad;
      ctx.strokeStyle = 'rgba(255, 224, 150, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = '#e8f1ff';
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.8, r * 0.95, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1f6f4c';
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.55);
      ctx.lineTo(cx - r * 0.38, cy + r * 0.52);
      ctx.lineTo(cx + r * 0.38, cy + r * 0.52);
      ctx.closePath();
      ctx.fill();
      drawStar(cx, cy - r * 0.58, 10, 4.5, 1);

      for (let i = 0; i < 36; i++) {
        const angle = now * 0.0005 + i * 1.1;
        const dist = (i * 19) % (r * 0.85);
        const sx = cx + Math.cos(angle) * dist;
        const sy = cy + Math.sin(angle * 1.3 + i) * (dist * 0.7);
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.beginPath();
        ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.fillStyle = '#4a2415';
      ctx.strokeStyle = '#d8a74a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx - r * 0.56, cy + r * 0.82, r * 1.12, 26, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function drawGoldenChristmas(now, dim) {
      drawStars(now);
      if (config.effects.particles) {
        for (const b of bokeh) {
          b.y -= b.speedY;
          if (b.y < -30) {
            b.y = height + 30;
            b.x = Math.random() * width;
          }
          const tw = 0.55 + 0.45 * Math.sin(now * 0.002 + b.phase);
          ctx.save();
          ctx.globalAlpha = b.alpha * tw * dim;
          ctx.fillStyle = '#ffd97d';
          ctx.shadowColor = '#ffd97d';
          ctx.shadowBlur = 18 * (config.effects.glowIntensity || 0.85);
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r * 0.7, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      drawSnow(now, 0.7);
    }

    function drawFrame(now) {
      ctx.clearRect(0, 0, width, height);
      const dim = isDimmed ? 0.35 : 1;

      switch (style) {
        case 'magical-snowfall':
          drawMagicalSnowfall(now, dim);
          break;
        case 'santas-arrival':
          drawSantasArrival(now, dim);
          break;
        case 'christmas-lights':
          drawChristmasLights(now, dim);
          break;
        case 'gift-reveal':
          drawGiftReveal(now, dim);
          break;
        case 'snow-globe':
          drawSnowGlobe(now, dim);
          break;
        case 'golden-christmas':
          drawGoldenChristmas(now, dim);
          break;
        case 'classic-tree':
        default:
          drawStars(now);
          drawClassicTree(now, dim);
          drawSnow(now, 1);
          break;
      }

      drawFireworks();
    }

    function loop(now) {
      if (isHidden) {
        rafId = null;
        return;
      }
      drawFrame(now);
      rafId = requestAnimationFrame(loop);
    }

    function start() {
      if (rafId === null && !isHidden) rafId = requestAnimationFrame(loop);
    }

    function stop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function updateConfig(newConfig) {
      config = newConfig || config;
      style = config.animation.style || 'classic-tree';
      initScene();
    }

    function replay() {
      startTime = performance.now();
      phase = 'comet';
      treeRevealProgress = 0;
      rotation = 0;
      cometTrail.length = 0;
      fireworks.length = 0;
      sleighX = -220;
    }

    let resizeTimer = null;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    };

    const onVisibility = () => {
      isHidden = document.hidden;
      if (isHidden) stop();
      else start();
    };

    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);

    resize();
    start();

    return {
      updateConfig,
      replay,
      setDimmed: (val) => { isDimmed = Boolean(val); },
      launchFirework,
      triggerGiftCelebration,
      destroy: () => {
        stop();
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVisibility);
      }
    };
  }

  window.createChristmasEngine = createChristmasEngine;
})();