(() => {
  'use strict';

  /**
   * ============================================================
   * SITE CONTENT CONFIGURATION — EDIT ONLY THIS SECTION
   * ============================================================
   */
  const SITE_CONFIG = {
    welcome: {
      greeting: 'Merry Christmas',
      subtitle: 'Wishing you warmth, joy, and a bright year ahead ✨',
      fromLine: '— From Pretso Lomi'
    },
    card: {
      title: 'Merry Christmas!',
      lines: [
        'May this Christmas bring peace, happiness, warmth and beautiful memories.',
        'May the coming year open doors to new opportunities, meaningful friendships and success.',
        'Wishing you a wonderful New Year!'
      ],
      signature: '— From Pretso Lomi'
    },
    share: {
      message: 'Merry Christmas! 🎄 I have a little Christmas surprise for you. Open this link!'
    }
  };

  const STORAGE_KEY = 'merry_christmas_custom_greeting_v1';

  // --- DOM References ---
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  const overlay = document.querySelector('.overlay');
  const replayBtn = document.getElementById('replayBtn');

  const stageWelcome = document.getElementById('stage-welcome');
  const stageGift = document.getElementById('stage-gift');
  const stageMessage = document.getElementById('stage-message');

  const greetingEl = document.getElementById('greeting');
  const subtitleEl = document.getElementById('subtitle');
  const fromLineEl = document.getElementById('fromLine');
  const discoverBtn = document.getElementById('discoverBtn');

  const giftBox = document.getElementById('giftBox');
  const giftSparkles = document.getElementById('giftSparkles');
  const backFromGiftBtn = document.getElementById('backFromGiftBtn');

  const cardHeadingEl = document.getElementById('cardHeading');
  const cardLinesEl = document.getElementById('cardLines');
  const cardSignatureEl = document.getElementById('cardSignature');
  const replayExperienceBtn = document.getElementById('replayExperienceBtn');
  const backToWelcomeBtn = document.getElementById('backToWelcomeBtn');

  const copyLinkBtn = document.getElementById('copyLinkBtn');
  const whatsappShareBtn = document.getElementById('whatsappShareBtn');
  const shareToast = document.getElementById('shareToast');

  // --- Customization Modal References ---
  const customizationBtn = document.getElementById('customizationBtn');
  const customizationModal = document.getElementById('customizationModal');
  const modalCloseX = document.getElementById('modalCloseX');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalSaveBtn = document.getElementById('modalSaveBtn');
  const modalPreviewBtn = document.getElementById('modalPreviewBtn');
  const modalResetBtn = document.getElementById('modalResetBtn');
  const inputName = document.getElementById('inputName');
  const inputMessage = document.getElementById('inputMessage');
  const nameCounter = document.getElementById('nameCounter');
  const messageCounter = document.getElementById('messageCounter');
  const modalFeedback = document.getElementById('modalFeedback');

  // Current active greeting state
  const DEFAULT_NAME = 'Pretso Lomi';
  const DEFAULT_MESSAGE = SITE_CONFIG.welcome.subtitle;
  let activeName = DEFAULT_NAME;
  let activeMessage = DEFAULT_MESSAGE;
  let feedbackTimer = null;

  // --- Personalization Helpers (safe textContent + localStorage) ---
  function loadSavedGreeting() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.name === 'string' && parsed.name.trim()) {
        activeName = parsed.name.trim().slice(0, 50);
      }
      if (parsed && typeof parsed.message === 'string' && parsed.message.trim()) {
        activeMessage = parsed.message.trim().slice(0, 200);
      }
    } catch {
      // Ignore malformed storage data
    }
  }

  function applyGreeting(name, message, animate = false) {
    const cleanName = (name || DEFAULT_NAME).trim().slice(0, 50);
    const cleanMessage = (message || DEFAULT_MESSAGE).trim().slice(0, 200);
    const signatureText = `— From ${cleanName}`;

    greetingEl.textContent = SITE_CONFIG.welcome.greeting;
    subtitleEl.textContent = cleanMessage;
    fromLineEl.textContent = signatureText;
    cardHeadingEl.textContent = SITE_CONFIG.card.title;
    cardSignatureEl.textContent = signatureText;

    if (animate) {
      [subtitleEl, fromLineEl].forEach((el) => {
        el.classList.remove('greeting-flash');
        void el.offsetWidth; // Restart CSS animation cleanly
        el.classList.add('greeting-flash');
      });
    }
  }

  function updateCounters() {
    nameCounter.textContent = `${inputName.value.length}/50`;
    messageCounter.textContent = `${inputMessage.value.length}/200`;
  }

  function showModalFeedback(text) {
    modalFeedback.textContent = text;
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      modalFeedback.textContent = '';
    }, 2600);
  }

  function openModal() {
    inputName.value = activeName;
    inputMessage.value = activeMessage;
    updateCounters();
    modalFeedback.textContent = '';

    customizationModal.classList.add('is-open');
    customizationModal.setAttribute('aria-hidden', 'false');
    customizationBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('modal-open');

    setTimeout(() => {
      inputName.focus({ preventScroll: true });
    }, 80);
  }

  function closeModal() {
    customizationModal.classList.remove('is-open');
    customizationModal.setAttribute('aria-hidden', 'true');
    customizationBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('modal-open');
    customizationBtn.focus({ preventScroll: true });
  }

  function handleSaveCustomization() {
    const nextName = inputName.value.trim() || DEFAULT_NAME;
    const nextMessage = inputMessage.value.trim() || DEFAULT_MESSAGE;

    activeName = nextName.slice(0, 50);
    activeMessage = nextMessage.slice(0, 200);

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ name: activeName, message: activeMessage })
      );
    } catch {
      // Storage may be blocked in private browsing
    }

    applyGreeting(activeName, activeMessage, true);
    showModalFeedback('Greeting saved!');
    setTimeout(closeModal, 550);
  }

  function handlePreviewCustomization() {
    const previewName = inputName.value.trim() || DEFAULT_NAME;
    const previewMessage = inputMessage.value.trim() || DEFAULT_MESSAGE;
    applyGreeting(previewName, previewMessage, true);
    showModalFeedback('Preview applied behind this window');
  }

  function handleResetCustomization() {
    activeName = DEFAULT_NAME;
    activeMessage = DEFAULT_MESSAGE;
    inputName.value = DEFAULT_NAME;
    inputMessage.value = DEFAULT_MESSAGE;
    updateCounters();

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }

    applyGreeting(activeName, activeMessage, true);
    showModalFeedback('Reset to default greeting');
  }

  // Initialize saved greeting before first paint
  loadSavedGreeting();
  applyGreeting(activeName, activeMessage, false);

  // --- Reduced Motion Check ---
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = reducedMotionQuery.matches;

  // --- Canvas Sizing & Debounced Resize ---
  let width = 0;
  let height = 0;
  let dpr = 1;
  let resizeTimer = null;

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function handleResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resizeCanvas();
      initStars();
      initSnow();
      initTree();
    }, 150);
  }

  resizeCanvas();
  window.addEventListener('resize', handleResize);

  // --- Animation State ---
  let phase = 'comet';
  let startTime = performance.now();
  let rotation = 0;
  let treeRevealProgress = 0;
  let lastAutoFirework = 0;
  let rafId = null;
  let isPageHidden = document.hidden;

  let currentStage = 'welcome';
  let giftOpened = false;
  let cardTimers = [];
  let giftTimer = null;
  let toastTimer = null;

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
        r: Math.random() * 1.6 + 0.35,
        twinkleSpeed: Math.random() * 2.2 + 0.8,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  // 2. Layered Snowfall
  function initSnow() {
    snow.length = 0;
    const count = Math.min(150, Math.floor((width * height) / 8500));
    for (let i = 0; i < count; i++) {
      const depth = Math.random();
      snow.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.7 + depth * 2.4,
        speedY: 0.3 + depth * 1.1,
        wobbleAmp: 0.15 + depth * 0.65,
        wobbleSpeed: 0.0006 + depth * 0.0008,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.2 + depth * 0.58
      });
    }
  }

  // 3. 3D Spiral Particle Christmas Tree
  function initTree() {
    treeParticles.length = 0;
    const totalPoints = 480;
    const treeHeight = Math.min(height * 0.54, 450);
    const maxRadius = Math.min(width * 0.28, 205);
    const ornamentColors = ['#ff4d5a', '#ffd166', '#4cc9f0', '#ff9f1c', '#f72585'];

    for (let i = 0; i < totalPoints; i++) {
      const t = i / totalPoints;
      const angle = t * Math.PI * 18;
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
        sparklePhase: Math.random() * Math.PI * 2,
        sparkleSpeed: 0.003 + Math.random() * 0.005
      });
    }
  }

  // 4. Fireworks
  function launchFirework(x, y) {
    if (prefersReducedMotion) return;
    const palette = ['#ffd166', '#ff5c8a', '#70d6ff', '#a8ff78', '#fff3b0', '#ff9770'];
    const baseColor = palette[Math.floor(Math.random() * palette.length)];
    const count = 60;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
      const speed = Math.random() * 3.6 + 1.1;
      fireworks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: Math.random() * 0.015 + 0.011,
        size: Math.random() * 2.2 + 1.1,
        color: Math.random() < 0.25 ? '#ffffff' : baseColor
      });
    }
  }

  function drawTopStar(cx, cy, outerR, innerR, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = alpha;
    ctx.shadowColor = '#ffe066';
    ctx.shadowBlur = 30;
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

  function drawScene(now) {
    const elapsed = (now - startTime) / 1000;
    ctx.clearRect(0, 0, width, height);

    const baseX = width / 2;
    const baseY = height * 0.72;
    const treeHeight = Math.min(height * 0.54, 450);

    for (const s of stars) {
      const twinkle = prefersReducedMotion
        ? 0.75
        : 0.38 + 0.62 * Math.abs(Math.sin(now * 0.001 * s.twinkleSpeed + s.phase));
      ctx.fillStyle = `rgba(255, 250, 235, ${twinkle * 0.85})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (phase === 'comet') {
      if (prefersReducedMotion) {
        phase = 'celebrate';
        treeRevealProgress = 1;
        overlay.classList.add('show');
      } else {
        const p = Math.min(elapsed / 1.8, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const cx = width * 0.08 + (baseX - width * 0.08) * eased;
        const cy = height * 0.14 + (baseY - height * 0.14) * eased - Math.sin(p * Math.PI) * 130;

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
    }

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

    if (phase === 'tree' || phase === 'celebrate') {
      if (prefersReducedMotion) {
        treeRevealProgress = 1;
      } else {
        treeRevealProgress = Math.min(treeRevealProgress + 0.015, 1);
        rotation += 0.009;
      }

      const treeDim = currentStage === 'welcome' ? 1 : 0.35;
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
        const twinkle = prefersReducedMotion
          ? 0.9
          : 0.68 + 0.32 * Math.sin(now * pt.sparkleSpeed + pt.sparklePhase);

        ctx.save();
        ctx.globalAlpha = twinkle * (0.55 + 0.45 * scale) * treeDim;
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = pt.type === 'leaf' ? 8 : 16;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(x, y, pt.size * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (treeRevealProgress > 0.92) {
        const starAlpha = Math.min((treeRevealProgress - 0.92) / 0.08, 1) * treeDim;
        const pulse = prefersReducedMotion ? 1 : 1 + 0.08 * Math.sin(now * 0.006);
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

    if (
      phase === 'celebrate' &&
      currentStage === 'welcome' &&
      !prefersReducedMotion &&
      now - lastAutoFirework > 3200
    ) {
      lastAutoFirework = now;
      const fx = width * (0.18 + Math.random() * 0.64);
      const fy = height * (0.14 + Math.random() * 0.28);
      launchFirework(fx, fy);
    }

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
      ctx.shadowBlur = 10;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const flake of snow) {
      if (!prefersReducedMotion) {
        flake.y += flake.speedY;
        flake.x += Math.sin(now * flake.wobbleSpeed + flake.phase) * flake.wobbleAmp;

        if (flake.y > height + 10) {
          flake.y = -10;
          flake.x = Math.random() * width;
        }
      }
      ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function animate(now) {
    if (isPageHidden) {
      rafId = null;
      return;
    }
    drawScene(now);
    rafId = requestAnimationFrame(animate);
  }

  function startLoop() {
    if (rafId === null && !isPageHidden) {
      rafId = requestAnimationFrame(animate);
    }
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    isPageHidden = document.hidden;
    if (isPageHidden) stopLoop();
    else startLoop();
  });

  reducedMotionQuery.addEventListener('change', (e) => {
    prefersReducedMotion = e.matches;
    if (prefersReducedMotion) {
      phase = 'celebrate';
      treeRevealProgress = 1;
      overlay.classList.add('show');
    }
  });

  // --- Stage Management ---
  function clearTimers() {
    if (giftTimer) {
      clearTimeout(giftTimer);
      giftTimer = null;
    }
    cardTimers.forEach((id) => clearTimeout(id));
    cardTimers = [];
  }

  function setStage(stageName) {
    currentStage = stageName;
    const map = {
      welcome: stageWelcome,
      gift: stageGift,
      message: stageMessage
    };

    Object.entries(map).forEach(([key, el]) => {
      const active = key === stageName;
      el.classList.toggle('stage--active', active);
      el.setAttribute('aria-hidden', active ? 'false' : 'true');
    });

    if (stageName === 'gift') {
      resetGiftUI();
      giftBox.focus({ preventScroll: true });
    } else if (stageName === 'message') {
      revealCardLines();
      replayExperienceBtn.focus({ preventScroll: true });
    }
  }

  function resetGiftUI() {
    giftOpened = false;
    giftBox.classList.remove('gift-box--opening');
    giftBox.disabled = false;
    giftSparkles.innerHTML = '';
  }

  function createGiftSparkles() {
    giftSparkles.innerHTML = '';
    const count = 16;
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span');
      sp.className = 'gift-sparkle';
      const angle = (Math.PI * 2 * i) / count;
      const dist = 58 + Math.random() * 44;
      sp.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      sp.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
      giftSparkles.appendChild(sp);
    }
  }

  function openGift() {
    if (giftOpened) return;
    giftOpened = true;
    giftBox.disabled = true;
    giftBox.classList.add('gift-box--opening');
    createGiftSparkles();

    const delay = prefersReducedMotion ? 150 : 750;
    giftTimer = setTimeout(() => {
      setStage('message');
      launchFirework(width * 0.3, height * 0.28);
      launchFirework(width * 0.7, height * 0.28);
    }, delay);
  }

  function revealCardLines() {
    clearTimers();
    cardLinesEl.innerHTML = '';
    cardSignatureEl.classList.remove('card-signature--visible');

    const linesToShow =
      activeMessage !== DEFAULT_MESSAGE
        ? [activeMessage, ...SITE_CONFIG.card.lines.slice(1)]
        : SITE_CONFIG.card.lines;

    linesToShow.forEach((text, index) => {
      const p = document.createElement('p');
      p.className = 'card-line';
      p.textContent = text;
      cardLinesEl.appendChild(p);

      if (prefersReducedMotion) {
        p.classList.add('card-line--visible');
      } else {
        const timerId = setTimeout(() => {
          p.classList.add('card-line--visible');
        }, 250 + index * 650);
        cardTimers.push(timerId);
      }
    });

    if (prefersReducedMotion) {
      cardSignatureEl.classList.add('card-signature--visible');
    } else {
      const sigTimer = setTimeout(() => {
        cardSignatureEl.classList.add('card-signature--visible');
      }, 250 + linesToShow.length * 650 + 250);
      cardTimers.push(sigTimer);
    }
  }

  function resetExperience(replayIntro = true) {
    clearTimers();
    resetGiftUI();
    setStage('welcome');

    if (replayIntro && !prefersReducedMotion) {
      phase = 'comet';
      startTime = performance.now();
      treeRevealProgress = 0;
      cometTrail.length = 0;
      fireworks.length = 0;
      overlay.classList.remove('show');
    } else {
      phase = 'celebrate';
      treeRevealProgress = 1;
      overlay.classList.add('show');
    }

    initStars();
    initSnow();
    initTree();
  }

  // --- Sharing Controls ---
  function getShareUrl() {
    return window.location.href;
  }

  function showToast(msg) {
    shareToast.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      shareToast.textContent = '';
    }, 2600);
  }

  function updateWhatsAppHref() {
    const text = `${SITE_CONFIG.share.message} ${getShareUrl()}`;
    whatsappShareBtn.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  async function copyShareLink() {
    const url = getShareUrl();
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Merry Christmas',
          text: SITE_CONFIG.share.message,
          url
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
      } else {
        const temp = document.createElement('textarea');
        temp.value = url;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      showToast('Link copied!');
    } catch {
      showToast('Could not copy');
    }
  }

  // --- Event Listeners (registered once) ---
  canvas.addEventListener('click', (e) => {
    if (currentStage === 'welcome') {
      launchFirework(e.clientX, e.clientY);
    }
  });

  replayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    resetExperience(true);
  });

  discoverBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setStage('gift');
  });

  giftBox.addEventListener('click', (e) => {
    e.stopPropagation();
    openGift();
  });

  backFromGiftBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setStage('welcome');
  });

  replayExperienceBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    resetExperience(true);
  });

  backToWelcomeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setStage('welcome');
  });

  copyLinkBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    copyShareLink();
  });

  whatsappShareBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    updateWhatsAppHref();
  });

  // Customization Modal Events
  customizationBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openModal();
  });

  modalCloseX.addEventListener('click', closeModal);
  modalCloseBtn.addEventListener('click', closeModal);
  modalSaveBtn.addEventListener('click', handleSaveCustomization);
  modalPreviewBtn.addEventListener('click', handlePreviewCustomization);
  modalResetBtn.addEventListener('click', handleResetCustomization);

  inputName.addEventListener('input', updateCounters);
  inputMessage.addEventListener('input', updateCounters);

  customizationModal.addEventListener('click', (e) => {
    if (e.target === customizationModal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && customizationModal.classList.contains('is-open')) {
      closeModal();
    }
  });

  // --- Boot ---
  updateWhatsAppHref();
  resetExperience(!prefersReducedMotion);
  startLoop();
})();