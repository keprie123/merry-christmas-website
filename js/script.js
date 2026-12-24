(() => {
  'use strict';

  const C = window.ChristmasConfig;
  // Priority: 1. URL parameters -> 2. localStorage -> 3. DEFAULT_CONFIG
  const config = C.applyUrlParams(C.loadConfig());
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
  const giftBox = document.getElementById('giftBox');
  const giftSparkles = document.getElementById('giftSparkles');
  const backFromGiftBtn = document.getElementById('backFromGiftBtn');

  const cardHeadingEl = document.getElementById('cardHeading');
  const cardSubtitleEl = document.getElementById('cardSubtitle');
  const cardLinesEl = document.getElementById('cardLines');
  const cardSecondaryEl = document.getElementById('cardSecondary');
  const cardFinalWishEl = document.getElementById('cardFinalWish');
  const cardSignatureEl = document.getElementById('cardSignature');
  const replayExperienceBtn = document.getElementById('replayExperienceBtn');
  const backToWelcomeBtn = document.getElementById('backToWelcomeBtn');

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
    cardSignatureEl.textContent = config.gift.signature || C.formatAutoSignature(sender);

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

  applyConfigToDOM();

  const engine = window.createChristmasEngine(canvas, {
    config,
    onRevealReady: () => overlay.classList.add('show')
  });

  // Always reveal greeting promptly for non-tree animation styles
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

  function renderGiftMessage() {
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
      const t = setTimeout(() => p.classList.add('card-line--visible'), 220 + idx * 420);
      cardTimers.push(t);
    });

    const sigTimer = setTimeout(() => {
      cardSignatureEl.classList.add('card-signature--visible');
    }, 300 + rawLines.length * 420);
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

  function replayExperience() {
    clearCardTimers();
    giftBox.classList.remove('gift-box--opening');
    showStage(stageWelcome);
    overlay.classList.remove('show');
    engine.replay();
    setTimeout(() => overlay.classList.add('show'), 350);
  }

  discoverBtn.addEventListener('click', () => {
    giftBox.classList.remove('gift-box--opening');
    showStage(stageGift);
  });

  backFromGiftBtn.addEventListener('click', () => showStage(stageWelcome));
  backToWelcomeBtn.addEventListener('click', () => showStage(stageWelcome));
  replayBtn.addEventListener('click', replayExperience);
  replayExperienceBtn.addEventListener('click', replayExperience);

  giftBox.addEventListener('click', () => {
    if (giftBox.classList.contains('gift-box--opening')) return;
    giftBox.classList.add('gift-box--opening');
    burstSparkles();
    setTimeout(() => {
      showStage(stageMessage);
      renderGiftMessage();
      if (config.effects.confetti) {
        engine.launchFirework(window.innerWidth * 0.3, window.innerHeight * 0.28);
        engine.launchFirework(window.innerWidth * 0.7, window.innerHeight * 0.28);
      }
    }, 650);
  });

  // --- Personalized Sharing ---
  function getShareableUrl() {
    const cleanBase = `${window.location.origin}${window.location.pathname}`;
    return C.buildShareUrl(config, cleanBase);
  }

  function updateWhatsAppHref() {
    const recipient = (config.personal.recipientName || '').trim();
    const prefix = recipient ? `Merry Christmas ${recipient}! ` : '';
    const text = encodeURIComponent(`${prefix}${config.share.message}\n${getShareableUrl()}`);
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
    const url = getShareableUrl();
    try {
      if (navigator.clipboard?.writeText && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
      } else {
        const tmp = document.createElement('input');
        tmp.value = url;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      }
      showShareToast('Personalized link copied!');
    } catch {
      showShareToast('Could not copy link');
    }
  });

  // Direct preview support (?preview=gift)
  const params = new URLSearchParams(window.location.search);
  if (params.get('preview') === 'gift') {
    showStage(stageMessage);
    renderGiftMessage();
  }
})();