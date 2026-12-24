(() => {
  'use strict';

  const C = window.ChristmasConfig;
  let current = C.loadConfig();

  const previewCanvas = document.getElementById('previewCanvas');
  const previewStyleLabel = document.getElementById('previewStyleLabel');
  const feedback = document.getElementById('editorFeedback');

  const inputName = document.getElementById('inputName');
  const inputNameCounter = document.getElementById('inputNameCounter');
  const senderName = document.getElementById('senderName');
  const greetingHeading = document.getElementById('greetingHeading');
  const greetingSubtitle = document.getElementById('greetingSubtitle');

  const giftTitle = document.getElementById('giftTitle');
  const giftSubtitle = document.getElementById('giftSubtitle');
  const giftMessage = document.getElementById('giftMessage');
  const giftMessageCounter = document.getElementById('giftMessageCounter');
  const giftSecondary = document.getElementById('giftSecondary');
  const giftFinalWish = document.getElementById('giftFinalWish');
  const giftSignature = document.getElementById('giftSignature');

  const discoverButtonText = document.getElementById('discoverButtonText');
  const giftHeading = document.getElementById('giftHeading');
  const replayButtonText = document.getElementById('replayButtonText');
  const returnToWelcomeText = document.getElementById('returnToWelcomeText');

  const animationStyle = document.getElementById('animationStyle');
  const themeSelect = document.getElementById('themeSelect');
  const intensitySelect = document.getElementById('intensitySelect');
  const toggleSnowfall = document.getElementById('toggleSnowfall');
  const toggleParticles = document.getElementById('toggleParticles');
  const toggleLights = document.getElementById('toggleLights');
  const toggleConfetti = document.getElementById('toggleConfetti');
  const glowIntensity = document.getElementById('glowIntensity');

  const shareResultPanel = document.getElementById('shareResultPanel');
  const generatedShareUrl = document.getElementById('generatedShareUrl');
  const copyShareUrlBtn = document.getElementById('copyShareUrlBtn');
  const nativeShareBtn = document.getElementById('nativeShareBtn');
  const openSharedPreviewBtn = document.getElementById('openSharedPreviewBtn');

  let signatureManuallyEdited = false;

  const styleLabels = {
    'classic-tree': 'Classic Christmas Tree',
    'magical-snowfall': 'Magical Snowfall',
    'santas-arrival': "Santa's Arrival",
    'christmas-lights': 'Christmas Lights',
    'gift-reveal': 'Gift Reveal',
    'snow-globe': 'Snow Globe',
    'golden-christmas': 'Golden Christmas'
  };

  function showFeedback(msg) {
    feedback.textContent = msg;
    setTimeout(() => {
      if (feedback.textContent === msg) feedback.textContent = '';
    }, 3500);
  }

  function updateCounters() {
    inputNameCounter.textContent = `${inputName.value.length}/50`;
    giftMessageCounter.textContent = `${giftMessage.value.length}/500`;
  }

  function getGreetingBaseUrl() {
    const base = new URL('index.html', window.location.href);
    return base.toString();
  }

  function fillForm(cfg) {
    inputName.value = cfg.personal.recipientName || '';
    senderName.value = cfg.personal.senderName || C.DEFAULT_CONFIG.personal.senderName;
    greetingHeading.value = cfg.greeting.heading || '';
    greetingSubtitle.value = cfg.greeting.subtitle || '';

    giftTitle.value = cfg.gift.title || '';
    giftSubtitle.value = cfg.gift.subtitle || '';
    giftMessage.value = cfg.gift.message || '';
    giftSecondary.value = cfg.gift.secondaryMessage || '';
    giftFinalWish.value = cfg.gift.finalWish || '';
    giftSignature.value = cfg.gift.signature || C.formatAutoSignature(senderName.value);
    signatureManuallyEdited = false;

    discoverButtonText.value = cfg.greeting.discoverButtonText || '';
    giftHeading.value = cfg.greeting.giftHeading || '';
    replayButtonText.value = cfg.greeting.replayButtonText || '';
    returnToWelcomeText.value = cfg.greeting.returnToWelcomeText || '';

    animationStyle.value = cfg.animation.style || 'classic-tree';
    themeSelect.value = cfg.animation.theme || 'midnight-navy';
    intensitySelect.value = cfg.animation.intensity || 'balanced';
    toggleSnowfall.checked = Boolean(cfg.effects.snowfall);
    toggleParticles.checked = Boolean(cfg.effects.particles);
    toggleLights.checked = Boolean(cfg.effects.treeLights);
    toggleConfetti.checked = Boolean(cfg.effects.confetti);
    glowIntensity.value = cfg.effects.glowIntensity ?? 0.85;

    document.body.dataset.theme = themeSelect.value;
    previewStyleLabel.textContent = styleLabels[animationStyle.value] || 'Preview';
    updateCounters();
  }

  function readForm() {
    const sender = senderName.value.trim() || C.DEFAULT_CONFIG.personal.senderName;
    const autoSig = C.formatAutoSignature(sender);
    const sig = signatureManuallyEdited
      ? giftSignature.value.trim() || autoSig
      : autoSig;

    return {
      personal: {
        recipientName: inputName.value.trim(),
        senderName: sender
      },
      greeting: {
        ...current.greeting,
        heading: greetingHeading.value.trim() || C.DEFAULT_CONFIG.greeting.heading,
        subtitle: greetingSubtitle.value.trim() || C.DEFAULT_CONFIG.greeting.subtitle,
        discoverButtonText: discoverButtonText.value.trim() || C.DEFAULT_CONFIG.greeting.discoverButtonText,
        giftHeading: giftHeading.value.trim() || C.DEFAULT_CONFIG.greeting.giftHeading,
        replayButtonText: replayButtonText.value.trim() || C.DEFAULT_CONFIG.greeting.replayButtonText,
        returnToWelcomeText: returnToWelcomeText.value.trim() || C.DEFAULT_CONFIG.greeting.returnToWelcomeText
      },
      gift: {
        title: giftTitle.value.trim() || C.DEFAULT_CONFIG.gift.title,
        subtitle: giftSubtitle.value.trim(),
        message: giftMessage.value.trim() || C.DEFAULT_CONFIG.gift.message,
        secondaryMessage: giftSecondary.value.trim(),
        finalWish: giftFinalWish.value.trim(),
        signature: sig
      },
      share: { ...current.share },
      animation: {
        style: animationStyle.value,
        theme: themeSelect.value,
        intensity: intensitySelect.value
      },
      effects: {
        snowfall: toggleSnowfall.checked,
        particles: toggleParticles.checked,
        treeLights: toggleLights.checked,
        confetti: toggleConfetti.checked,
        glowIntensity: Number(glowIntensity.value),
        soundEffects: false
      }
    };
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const tmp = document.createElement('input');
    tmp.value = text;
    document.body.appendChild(tmp);
    tmp.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(tmp);
    return ok;
  }

  function showSharePanel(cfg) {
    const shareUrl = C.buildShareUrl(cfg, getGreetingBaseUrl());
    generatedShareUrl.value = shareUrl;
    openSharedPreviewBtn.href = shareUrl;
    shareResultPanel.hidden = false;
    shareResultPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return shareUrl;
  }

  fillForm(current);
  const previewEngine = window.createChristmasEngine(previewCanvas, { config: current });

  function syncPreview() {
    current = readForm();
    document.body.dataset.theme = current.animation.theme;
    previewStyleLabel.textContent = styleLabels[current.animation.style] || 'Preview';
    previewEngine.updateConfig(current);
  }

  senderName.addEventListener('input', () => {
    if (!signatureManuallyEdited) {
      giftSignature.value = C.formatAutoSignature(senderName.value);
    }
  });

  giftSignature.addEventListener('input', () => {
    signatureManuallyEdited = true;
  });

  inputName.addEventListener('input', updateCounters);
  giftMessage.addEventListener('input', updateCounters);

  [
    animationStyle,
    themeSelect,
    intensitySelect,
    toggleSnowfall,
    toggleParticles,
    toggleLights,
    toggleConfetti,
    glowIntensity
  ].forEach((el) => el.addEventListener('input', syncPreview));

  document.getElementById('saveAndShareBtn').addEventListener('click', () => {
    current = readForm();
    if (!signatureManuallyEdited) {
      giftSignature.value = current.gift.signature;
    }
    C.saveConfig(current);
    showSharePanel(current);
    showFeedback('Personalized link generated! Copy or share it with your recipient ✨');
  });

  copyShareUrlBtn.addEventListener('click', async () => {
    const url = generatedShareUrl.value;
    if (!url) return;
    try {
      await copyTextToClipboard(url);
      showFeedback('Personalized link copied to clipboard!');
    } catch {
      showFeedback('Could not copy link. Please select and copy it manually.');
    }
  });

  nativeShareBtn.addEventListener('click', async () => {
    const url = generatedShareUrl.value;
    if (!url) return;

    const recipient = current.personal.recipientName;
    const sender = current.personal.senderName;
    const shareText = recipient
      ? `Merry Christmas, ${recipient}! ${sender} sent you a personalized Christmas greeting 🎄`
      : `${sender} sent you a personalized Christmas greeting 🎄`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Merry Christmas — Personalized Greeting',
          text: shareText,
          url
        });
        showFeedback('Shared successfully!');
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    // Fallback: copy to clipboard
    try {
      await copyTextToClipboard(url);
      showFeedback('Native share unavailable — personalized link copied to clipboard!');
    } catch {
      showFeedback('Native share unavailable. Please copy the link above.');
    }
  });

  document.getElementById('saveChangesBtn').addEventListener('click', () => {
    current = readForm();
    C.saveConfig(current);
    showFeedback('Changes saved locally! Open Preview Greeting to view them ✨');
  });

  document.getElementById('previewGreetingBtn').addEventListener('click', () => {
    current = readForm();
    C.saveConfig(current);
    window.location.href = C.buildShareUrl(current, getGreetingBaseUrl());
  });

  document.getElementById('previewGiftBtn').addEventListener('click', () => {
    current = readForm();
    C.saveConfig(current);
    window.location.href = 'index.html?preview=gift';
  });

  document.getElementById('resetDefaultBtn').addEventListener('click', () => {
    if (!window.confirm('Reset all customization settings back to default?')) return;
    current = C.resetConfig();
    fillForm(current);
    previewEngine.updateConfig(current);
    shareResultPanel.hidden = true;
    showFeedback('Reset to default settings.');
  });

  document.getElementById('exportConfigBtn').addEventListener('click', () => {
    const data = JSON.stringify(readForm(), null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'christmas-config.json';
    a.click();
    URL.revokeObjectURL(url);
    showFeedback('Exported christmas-config.json');
  });

  document.getElementById('importConfigInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const result = C.validateImportedConfig(parsed);
        if (!result.valid) {
          showFeedback(result.error);
          return;
        }
        current = result.config;
        C.saveConfig(current);
        fillForm(current);
        previewEngine.updateConfig(current);
        showFeedback('Configuration imported and saved!');
      } catch {
        showFeedback('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  });
})();