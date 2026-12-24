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
  const stageGift = document.getElementById('stage-gift');
  const stageMessage = document.getElementById('stage-message');

  const recipientLineEl = document.getElementById('recipientLine');
  const greetingEl = document.getElementById('greeting');
  const subtitleEl = document.getElementById('subtitle');
  const fromLineEl = document.getElementById('fromLine');
  const discoverBtn = document.getElementById('discoverBtn');
  const discoverBtnText = document.getElementById('discoverBtnText');

  const giftHeadingEl = document.getElementById('giftHeading');
  const giftHintEl = document.getElementById('giftHint');
  const giftBoxes = Array.from(document.querySelectorAll('.gift-box[data-gift-index]'));
  const backFromGiftBtn = document.getElementById('backFromGiftBtn');

  const cardGiftBadgeEl = document.getElementById('cardGiftBadge');
  const cardHeadingEl = document.getElementById('cardHeading');
  const cardSubtitleEl = document.getElementById('cardSubtitle');
  const cardGiftMessageTextEl = document.getElementById('cardGiftMessageText');
  const cardLinesEl = document.getElementById('cardLines');
  const cardSecondaryEl = document.getElementById('cardSecondary');
  const cardFinalWishEl = document.getElementById('cardFinalWish');
  const cardSignatureEl = document.getElementById('cardSignature');
  const backToGiftsBtn = document.getElementById('backToGiftsBtn');
  const replayExperienceBtn = document.getElementById('replayExperienceBtn');
  const backToWelcomeBtn = document.getElementById('backToWelcomeBtn');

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
    giftHeadingEl.textContent = config.greeting.giftHeading;
    giftHintEl.textContent = config.greeting.giftHint;
    backFromGiftBtn.textContent = config.greeting.backToTreeText;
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

  // --- Stage Management ---
  let cardTimers = [];

  function clearCardTimers() {
    cardTimers.forEach((id) => clearTimeout(id));
    cardTimers = [];
  }

  function showStage(targetStage) {
    [stageWelcome, stageGift, stageMessage].forEach((stage) => {
      const active = stage === targetStage;
      stage.classList.toggle('stage--active', active);
      stage.hidden = !active;
    });
    engine.setDimmed(targetStage !== stageWelcome);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetGiftBoxes() {
    giftBoxes.forEach((box) => box.classList.remove('gift-box--opening'));
  }

  function renderGiftMessage(giftIndex) {
    clearCardTimers();
    cardLinesEl.innerHTML = '';
    cardSignatureEl.classList.remove('card-signature--visible');

    const safeIndex = Math.max(0, Math.min(2, giftIndex));
    const giftMsg = config.gift.messages[safeIndex] || C.DEFAULT_CONFIG.gift.messages[safeIndex];
    cardGiftBadgeEl.textContent = `Gift ${safeIndex + 1} Opened`;
    cardGiftMessageTextEl.textContent = giftMsg;

    const rawLines = (config.gift.message || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    rawLines.forEach((line, idx) => {
      const p = document.createElement('p');
      p.className = 'card-line';
      p.textContent = line;
      cardLinesEl.appendChild(p);
      const t = setTimeout(() => p.classList.add('card-line--visible'), 220 + idx * 380);
      cardTimers.push(t);
    });

    const sigTimer = setTimeout(() => {
      cardSignatureEl.classList.add('card-signature--visible');
    }, 300 + rawLines.length * 380);
    cardTimers.push(sigTimer);
  }

  function burstSparkles(sparkleContainer) {
    if (!sparkleContainer) return;
    sparkleContainer.innerHTML = '';
    for (let i = 0; i < 16; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'gift-sparkle';
      const angle = (Math.PI * 2 * i) / 16;
      const dist = 58 + Math.random() * 44;
      dot.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      dot.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
      sparkleContainer.appendChild(dot);
    }
  }

  function replayExperience() {
    clearCardTimers();
    resetGiftBoxes();
    showStage(stageWelcome);
    overlay.classList.remove('show');
    engine.replay();
    setTimeout(() => overlay.classList.add('show'), 350);
  }

  discoverBtn.addEventListener('click', () => {
    resetGiftBoxes();
    showStage(stageGift);
  });

  backFromGiftBtn.addEventListener('click', () => showStage(stageWelcome));
  backToGiftsBtn.addEventListener('click', () => {
    resetGiftBoxes();
    showStage(stageGift);
  });
  backToWelcomeBtn.addEventListener('click', () => showStage(stageWelcome));
  replayBtn.addEventListener('click', replayExperience);
  replayExperienceBtn.addEventListener('click', replayExperience);

  giftBoxes.forEach((box) => {
    box.addEventListener('click', () => {
      if (box.classList.contains('gift-box--opening')) return;
      const idx = Number(box.dataset.giftIndex || 0);
      box.classList.add('gift-box--opening');
      burstSparkles(document.getElementById(`giftSparkles${idx + 1}`));
      setTimeout(() => {
        showStage(stageMessage);
        renderGiftMessage(idx);
        engine.triggerGiftCelebration();
      }, 650);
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