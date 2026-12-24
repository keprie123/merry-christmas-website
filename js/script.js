(() => {
  'use strict';

  const C = window.ChristmasConfig;
  // Priority: 1. URL parameters -> 2. DEFAULT_CONFIG (no localStorage required)
  const config = C.loadConfigFromUrl();

  // Apply theme and personalization BEFORE initializing animations
  document.body.dataset.theme = config.animation.theme || 'midnight-navy';

  const canvas = document.getElementById('canvas');
  const overlay = document.querySelector('.overlay');
  const replayBtn = document.getElementById('replayBtn');

  const stageWelcome = document.getElementById('stage-welcome');
  const stageMessage = document.getElementById('stage-message');

  const recipientLineEl = document.getElementById('recipientLine');
  const greetingEl = document.getElementById('greeting');
  const subtitleEl = document.getElementById('subtitle');
  const fromLineEl = document.getElementById('fromLine');
  const discoverBtn = document.getElementById('discoverBtn');
  const discoverBtnText = document.getElementById('discoverBtnText');

  const giftBoxes = Array.from(document.querySelectorAll('.gift-box[data-gift-index]'));

  const cardHeadingEl = document.getElementById('cardHeading');
  const cardSubtitleEl = document.getElementById('cardSubtitle');
  const cardLinesEl = document.getElementById('cardLines');
  const cardSecondaryEl = document.getElementById('cardSecondary');
  const cardFinalWishEl = document.getElementById('cardFinalWish');
  const cardSignatureEl = document.getElementById('cardSignature');
  const replayExperienceBtn = document.getElementById('replayExperienceBtn');
  const backToWelcomeBtn = document.getElementById('backToWelcomeBtn');

  const giftModal = document.getElementById('giftModal');
  const giftModalBadge = document.getElementById('giftModalBadge');
  const giftModalIcon = document.getElementById('giftModalIcon');
  const giftModalMessage = document.getElementById('giftModalMessage');
  const giftModalCloseBtn = document.getElementById('giftModalCloseBtn');
  const giftModalBackBtn = document.getElementById('giftModalBackBtn');

  const shareNativeBtn = document.getElementById('shareNativeBtn');
  const copyLinkBtn = document.getElementById('copyLinkBtn');
  const whatsappShareBtn = document.getElementById('whatsappShareBtn');
  const shareToast = document.getElementById('shareToast');

  function applyConfigToDOM() {
    const recipient = (config.personal.recipientName || '').trim();
    const sender = (config.personal.senderName || C.DEFAULT_CONFIG.personal.senderName).trim();

    if (recipient) {
      recipientLineEl.textContent = `Dear ${recipient},`;
      recipientLineEl.hidden = false;
    } else {
      recipientLineEl.hidden = true;
    }

    greetingEl.textContent = config.greeting.heading;
    subtitleEl.textContent = config.greeting.subtitle;
    fromLineEl.textContent = `${config.greeting.fromPrefix}${sender}`;
    discoverBtnText.textContent = config.greeting.discoverButtonText;
    replayBtn.textContent = config.greeting.replayButtonText;
    replayExperienceBtn.textContent = config.greeting.replayExperienceText;
    backToWelcomeBtn.textContent = config.greeting.returnToWelcomeText;

    cardHeadingEl.textContent = config.gift.title;
    cardSubtitleEl.textContent = config.gift.subtitle || '';
    cardSubtitleEl.hidden = !config.gift.subtitle;
    cardSignatureEl.textContent = C.formatAutoSignature(sender);

    if (config.gift.secondaryMessage) {
      cardSecondaryEl.textContent = config.gift.secondaryMessage;
      cardSecondaryEl.hidden = false;
    } else {
      cardSecondaryEl.hidden = true;
    }

    if (config.gift.finalWish) {
      cardFinalWishEl.textContent = config.gift.finalWish;
      cardFinalWishEl.hidden = false;
    } else {
      cardFinalWishEl.hidden = true;
    }
  }

  // 1. Apply personalization immediately
  applyConfigToDOM();

  // 2. Initialize animation engine after DOM text & theme are ready
  const engine = window.createChristmasEngine(canvas, {
    config,
    onRevealReady: () => overlay.classList.add('show')
  });

  setTimeout(() => {
    overlay.classList.add('show');
  }, config.animation.style === 'classic-tree' ? 950 : 250);

  // --- Stage & Gift Management ---
  let isGiftOpening = false;
  let cardTimers = [];

  function clearCardTimers() {
    cardTimers.forEach((id) => clearTimeout(id));
    cardTimers = [];
  }

  function showStage(targetStage) {
    [stageWelcome, stageMessage].forEach((stage) => {
      const active = stage === targetStage;
      stage.classList.toggle('stage--active', active);
      stage.hidden = !active;
    });
    engine.setDimmed(targetStage !== stageWelcome);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetGiftBoxes() {
    isGiftOpening = false;
    giftBoxes.forEach((box) => {
      box.classList.remove('gift-box--magic-open', 'gift-box--snow-open', 'gift-box--finale-open');
    });
    [1, 2, 3].forEach((n) => {
      const el = document.getElementById(`giftSparkles${n}`);
      if (el) el.innerHTML = '';
    });
  }

  function renderMainMessage() {
    clearCardTimers();
    cardLinesEl.innerHTML = '';
    cardSignatureEl.classList.remove('card-signature--visible');

    const rawLines = (config.gift.message || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    rawLines.forEach((line, idx) => {
      const p = document.createElement('p');
      p.className = 'card-line';
      p.textContent = line;
      cardLinesEl.appendChild(p);
      const t = setTimeout(() => p.classList.add('card-line--visible'), 200 + idx * 320);
      cardTimers.push(t);
    });

    const sigTimer = setTimeout(() => {
      cardSignatureEl.classList.add('card-signature--visible');
    }, 280 + rawLines.length * 320);
    cardTimers.push(sigTimer);
  }

  function burstSparkles(sparkleContainer, isSnow = false) {
    if (!sparkleContainer) return;
    sparkleContainer.innerHTML = '';
    const count = isSnow ? 14 : 16;
    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement('span');
      dot.className = isSnow ? 'gift-snowflake' : 'gift-sparkle';
      if (isSnow) dot.textContent = '❄';
      const angle = (Math.PI * 2 * i) / count;
      const dist = 42 + Math.random() * 44;
      dot.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      dot.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
      sparkleContainer.appendChild(dot);
    }
  }

  function openGiftModal(giftIndex) {
    const safeIndex = Math.max(0, Math.min(2, giftIndex));
    const msg = config.gift.messages[safeIndex] || C.DEFAULT_CONFIG.gift.messages[safeIndex];
    giftModalBadge.textContent = `GIFT ${safeIndex + 1} OPENED`;
    giftModalIcon.textContent = ['🎁', '🎄', '✨'][safeIndex];
    giftModalMessage.textContent = msg;
    giftModal.hidden = false;
    giftModalCloseBtn.focus({ preventScroll: true });
  }

  function closeGiftModal() {
    giftModal.hidden = true;
    resetGiftBoxes();
  }

  function replayExperience() {
    clearCardTimers();
    closeGiftModal();
    showStage(stageWelcome);
    overlay.classList.remove('show');
    engine.replay();
    setTimeout(() => overlay.classList.add('show'), 350);
  }

  // --- Event Listeners ---
  discoverBtn.addEventListener('click', () => {
    resetGiftBoxes();
    showStage(stageMessage);
    renderMainMessage();
  });

  backToWelcomeBtn.addEventListener('click', () => {
    closeGiftModal();
    showStage(stageWelcome);
  });

  replayBtn.addEventListener('click', replayExperience);
  replayExperienceBtn.addEventListener('click', replayExperience);

  giftModalCloseBtn.addEventListener('click', closeGiftModal);
  giftModalBackBtn.addEventListener('click', closeGiftModal);
  giftModal.addEventListener('click', (e) => {
    if (e.target === giftModal) closeGiftModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !giftModal.hidden) closeGiftModal();
  });

  giftBoxes.forEach((box) => {
    box.addEventListener('click', () => {
      if (isGiftOpening) return;
      isGiftOpening = true;
      const idx = Number(box.dataset.giftIndex || 0);
      const sparklesEl = document.getElementById(`giftSparkles${idx + 1}`);

      if (idx === 0) {
        // Gift 1 — Magical Opening
        box.classList.add('gift-box--magic-open');
        burstSparkles(sparklesEl, false);
        setTimeout(() => openGiftModal(0), 620);
      } else if (idx === 1) {
        // Gift 2 — Snowstorm Reveal
        box.classList.add('gift-box--snow-open');
        burstSparkles(sparklesEl, true);
        setTimeout(() => openGiftModal(1), 820);
      } else {
        // Gift 3 — Grand Finale
        box.classList.add('gift-box--finale-open');
        burstSparkles(sparklesEl, false);
        if (typeof engine.triggerGrandFinale === 'function') {
          engine.triggerGrandFinale();
        } else {
          engine.triggerGiftCelebration();
        }
        setTimeout(() => openGiftModal(2), 900);
      }
    });
  });

  // --- Sharing ---
  function getCurrentShareUrl() {
    return window.location.href;
  }

  function updateWhatsAppHref() {
    const recipient = (config.personal.recipientName || '').trim();
    const prefix = recipient ? `Merry Christmas ${recipient}! ` : '';
    const text = encodeURIComponent(`${prefix}${config.share.message}\n${getCurrentShareUrl()}`);
    whatsappShareBtn.href = `https://wa.me/?text=${text}`;
  }
  updateWhatsAppHref();

  let toastTimer = null;
  function showShareToast(msg) {
    shareToast.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { shareToast.textContent = ''; }, 2400);
  }

  async function copyCurrentUrl() {
    const url = getCurrentShareUrl();
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(url);
      return;
    }
    const tmp = document.createElement('input');
    tmp.value = url;
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand('copy');
    document.body.removeChild(tmp);
  }

  copyLinkBtn.addEventListener('click', async () => {
    try {
      await copyCurrentUrl();
      showShareToast('Link copied!');
    } catch {
      showShareToast('Could not copy link');
    }
  });

  shareNativeBtn.addEventListener('click', async () => {
    const url = getCurrentShareUrl();
    const recipient = config.personal.recipientName;
    const sender = config.personal.senderName;
    const shareText = recipient
      ? `Merry Christmas, ${recipient}! ${sender} sent you a personalized Christmas greeting 🎄`
      : `${sender} sent you a personalized Christmas greeting 🎄`;

    if (navigator.share) {
      try {
        await navigator.share({ title: 'Merry Christmas', text: shareText, url });
        showShareToast('Shared!');
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    try {
      await copyCurrentUrl();
      showShareToast('Share unavailable — link copied!');
    } catch {
      showShareToast('Could not share or copy link');
    }
  });
})();