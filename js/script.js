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
      fromLine: '— From Keprie Lomi'
    },
    card: {
      title: 'Merry Christmas!',
      lines: [
        'May this Christmas bring peace, happiness, warmth and beautiful memories.',
        'May the coming year open doors to new opportunities, meaningful friendships and success.',
        'Wishing you a wonderful New Year!'
      ],
      signature: '— From Keprie Lomi'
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

  // Customization Modal Elements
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

  // --- Greeting Personalization ---
  function applyGreeting(nameText, messageText) {
    const cleanName = (nameText || '').trim();
    const cleanMsg = (messageText || '').trim();

    greetingEl.textContent = SITE_CONFIG.welcome.greeting;
    subtitleEl.textContent = cleanMsg || SITE_CONFIG.welcome.subtitle;
    fromLineEl.textContent = cleanName ? `— From ${cleanName}` : SITE_CONFIG.welcome.fromLine;
    cardHeadingEl.textContent = SITE_CONFIG.card.title;
    cardSignatureEl.textContent = cleanName ? `— From ${cleanName}` : SITE_CONFIG.card.signature;
  }

  function loadSavedGreeting() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function updateCounters() {
    nameCounter.textContent = `${inputName.value.length}/50`;
    messageCounter.textContent = `${inputMessage.value.length}/200`;
  }

  function openModal() {
    const saved = loadSavedGreeting();
    inputName.value = saved?.name || '';
    inputMessage.value = saved?.message || '';
    updateCounters();
    modalFeedback.textContent = '';

    customizationModal.classList.add('is-open');
    customizationModal.setAttribute('aria-hidden', 'false');
    customizationBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('modal-open');
    setTimeout(() => inputName.focus(), 60);
  }

  function closeModal() {
    customizationModal.classList.remove('is-open');
    customizationModal.setAttribute('aria-hidden', 'true');
    customizationBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('modal-open');
    customizationBtn.focus();
  }

  // Load initial greeting
  const initialSaved = loadSavedGreeting();
  applyGreeting(initialSaved?.name, initialSaved?.message);

  customizationBtn.addEventListener('click', openModal);
  modalCloseX.addEventListener('click', closeModal);
  modalCloseBtn.addEventListener('click', closeModal);

  customizationModal.addEventListener('click', (e) => {
    if (e.target === customizationModal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && customizationModal.classList.contains('is-open')) {
      closeModal();
    }
  });

  inputName.addEventListener('input', updateCounters);
  inputMessage.addEventListener('input', updateCounters);

  modalSaveBtn.addEventListener('click', () => {
    const name = inputName.value.trim();
    const message = inputMessage.value.trim();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ name, message }));
    } catch { /* ignore storage quota errors */ }
    applyGreeting(name, message);
    modalFeedback.textContent = 'Saved! Your greeting has been updated ✨';
    setTimeout(closeModal, 600);
  });

  modalPreviewBtn.addEventListener('click', () => {
    applyGreeting(inputName.value.trim(), inputMessage.value.trim());
    showStage(stageWelcome);
    closeModal();
  });

  modalResetBtn.addEventListener('click', () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    inputName.value = '';
    inputMessage.value = '';
    updateCounters();
    applyGreeting('', '');
    modalFeedback.textContent = 'Reset to default greeting.';
  });

  // --- Stage Navigation ---
  let cardTimers = [];

  function clearCardTimers() {
    cardTimers.forEach((t) => clearTimeout(t));
    cardTimers = [];
  }

  function showStage(targetStage) {
    [stageWelcome, stageGift, stageMessage].forEach((stage) => {
      const isTarget = stage === targetStage;
      stage.classList.toggle('stage--active', isTarget);
      stage.hidden = !isTarget;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderCardLines() {
    clearCardTimers();
    cardLinesEl.innerHTML = '';
    cardSignatureEl.classList.remove('card-signature--visible');

    SITE_CONFIG.card.lines.forEach((line, idx) => {
      const p = document.createElement('p');
      p.className = 'card-line';
      p.textContent = line;
      cardLinesEl.appendChild(p);

      const timer = setTimeout(() => {
        p.classList.add('card-line--visible');
      }, 280 + idx * 520);
      cardTimers.push(timer);
    });

    const sigTimer = setTimeout(() => {
      cardSignatureEl.classList.add('card-signature--visible');
    }, 380 + SITE_CONFIG.card.lines.length * 520);
    cardTimers.push(sigTimer);
  }

  function burstSparkles() {
    giftSparkles.innerHTML = '';
    for (let i = 0; i < 16; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'gift-sparkle';
      const angle = (Math.PI * 2 * i) / 16;
      const dist = 58 + Math.random() * 44;
      dot.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      dot.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
      giftSparkles.appendChild(dot);
    }
  }

  discoverBtn.addEventListener('click', () => {
    giftBox.classList.remove('gift-box--opening');
    showStage(stageGift);
  });

  backFromGiftBtn.addEventListener('click', () => showStage(stageWelcome));
  backToWelcomeBtn.addEventListener('click', () => showStage(stageWelcome));

  giftBox.addEventListener('click', () => {
    if (giftBox.classList.contains('gift-box--opening')) return;
    giftBox.classList.add('gift-box--opening');
    burstSparkles();
    setTimeout(() => {
      showStage(stageMessage);
      renderCardLines();
    }, 680);
  });

  function replayExperience() {
    clearCardTimers();
    giftBox.classList.remove('gift-box--opening');
    showStage(stageWelcome);
    overlay.classList.remove('show');
    rotation = 0;
    setTimeout(() => overlay.classList.add('show'), 250);
  }

  replayBtn.addEventListener('click', replayExperience);
  replayExperienceBtn.addEventListener('click', replayExperience);

  // --- Sharing (Copy Link & WhatsApp) ---
  function updateWhatsAppHref() {
    const url = window.location.href;
    const text = encodeURIComponent(`${SITE_CONFIG.share.message}\n${url}`);
    whatsappShareBtn.href = `https://wa.me/?text=${text}`;
  }
  updateWhatsAppHref();

  let toastTimer = null;
  function showShareToast(msg) {
    shareToast.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { shareToast.textContent = ''; }, 2400);
  }

  copyLinkBtn.addEventListener('click', async () => {
    const url = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const tmp = document.createElement('input');
        tmp.value = url;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      }
      showShareToast('Link copied!');
    } catch {
      showShareToast('Could not copy link');
    }
  });

  // --- Animated Christmas Tree, Stars & Snowfall Canvas ---
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rotation = 0;
  let animId = null;
  let stars = [];
  let snow = [];
  let treeParticles = [];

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

  function initStars() {
    stars = Array.from({ length: 70 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.85,
      r: Math.random() * 1.4 + 0.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.02
    }));
  }

  function initSnow() {
    snow = Array.from({ length: 55 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.2 + 0.8,
      speed: 0.4 + Math.random() * 0.85,
      drift: (Math.random() - 0.5) * 0.4,
      alpha: 0.35 + Math.random() * 0.5
    }));
  }

  function initTree() {
    treeParticles = [];
    const total = 440;
    const ornaments = ['#ff5e6c', '#ffd97d', '#58c4ff', '#ffe8b0'];

    for (let i = 0; i < total; i += 1) {
      const t = i / total;
      const angle = t * Math.PI * 16;
      const radius = t;
      const isGold = i % 7 === 0;
      const isOrnament = !isGold && i % 13 === 0;

      treeParticles.push({
        t,
        angle,
        radius,
        color: isGold ? '#ffd97d' : isOrnament ? ornaments[i % ornaments.length] : '#2ec47b',
        size: isOrnament ? 3.2 : isGold ? 2.2 : 1.7,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function drawStar(cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i += 1) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    ctx.fillStyle = '#ffd97d';
    ctx.shadowColor = '#ffd97d';
    ctx.shadowBlur = 18;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  function renderFrame() {
    ctx.clearRect(0, 0, width, height);

    // Background stars
    stars.forEach((s) => {
      s.phase += s.speed;
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
      ctx.fillStyle = `rgba(255, 246, 220, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Christmas tree centered cleanly in top portion
    const treeHeight = Math.min(height * 0.36, 290);
    const treeRadius = Math.min(width * 0.28, 130);
    const topY = Math.max(46, Math.min(82, height * 0.08));
    const centerX = width / 2;

    if (!reducedMotionQuery.matches) rotation += 0.008;

    drawStar(centerX, topY - 4, 5, 13, 6);

    treeParticles.forEach((p) => {
      const a = p.angle + rotation;
      const x = centerX + Math.cos(a) * p.radius * treeRadius;
      const z = Math.sin(a);
      const y = topY + p.t * treeHeight + z * 8 * p.radius;
      const twinkle = 0.55 + 0.45 * Math.sin(rotation * 6 + p.phase);

      ctx.globalAlpha = Math.max(0.22, (0.55 + z * 0.4) * twinkle);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(x, y, p.size * (0.78 + z * 0.22), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Gentle snow
    snow.forEach((f) => {
      if (!reducedMotionQuery.matches) {
        f.y += f.speed;
        f.x += f.drift;
        if (f.y > height + 4) { f.y = -4; f.x = Math.random() * width; }
        if (f.x < -4) f.x = width + 4;
        if (f.x > width + 4) f.x = -4;
      }
      ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });

    animId = requestAnimationFrame(renderFrame);
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resizeCanvas();
      initStars();
      initSnow();
      initTree();
    }, 150);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (animId) cancelAnimationFrame(animId);
      animId = null;
    } else if (!animId) {
      animId = requestAnimationFrame(renderFrame);
    }
  });

  // Boot
  resizeCanvas();
  initStars();
  initSnow();
  initTree();
  animId = requestAnimationFrame(renderFrame);

  setTimeout(() => {
    overlay.classList.add('show');
  }, 200);
})();