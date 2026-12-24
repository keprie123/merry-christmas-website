(() => {
  'use strict';

  const C = window.ChristmasConfig;
  let current = C.loadConfigFromUrl();

  const previewCanvas = document.getElementById('previewCanvas');
  const previewStyleLabel = document.getElementById('previewStyleLabel');
  const feedback = document.getElementById('editorFeedback');

  const inputName = document.getElementById('inputName');
  const inputNameCounter = document.getElementById('inputNameCounter');
  const senderName = document.getElementById('senderName');
  const autoSigPreview = document.getElementById('autoSigPreview');
  const greetingHeading = document.getElementById('greetingHeading');
  const greetingSubtitle = document.getElementById('greetingSubtitle');
  const mainMessage = document.getElementById('mainMessage');
  const mainMessageCounter = document.getElementById('mainMessageCounter');

  const gift1Message = document.getElementById('gift1Message');
  const gift2Message = document.getElementById('gift2Message');
  const gift3Message = document.getElementById('gift3Message');
  const giftTitle = document.getElementById('giftTitle');

  const animationStyle = document.getElementById('animationStyle');
  const themeSelect = document.getElementById('themeSelect');

  const styleLabels = {
    'classic-tree': 'Classic Christmas Tree',
    'magical-snowfall': 'Magical Snowfall',
    'santas-arrival': "Santa's Arrival",
    'christmas-lights': 'Christmas Lights',
    'gift-reveal': 'Gift Reveal',
    'snow-globe': 'Snow Globe',
    'golden-christmas': 'Golden Christmas'
  };

  function showError(msg) {
    feedback.textContent = msg;
  }

  function updateCounters() {
    inputNameCounter.textContent = `${inputName.value.length}/50`;
    mainMessageCounter.textContent = `${mainMessage.value.length}/400`;
    autoSigPreview.textContent = `Signature: ${C.formatAutoSignature(senderName.value)}`;
  }

  function getGreetingBaseUrl() {
    return new URL('index.html', window.location.href).toString();
  }

  function fillForm(cfg) {
    inputName.value = cfg.personal.recipientName || '';
    senderName.value = cfg.personal.senderName || C.DEFAULT_CONFIG.personal.senderName;
    greetingHeading.value = cfg.greeting.heading || '';
    greetingSubtitle.value = cfg.greeting.subtitle || '';
    mainMessage.value = cfg.gift.message || '';

    gift1Message.value = cfg.gift.messages[0] || C.DEFAULT_CONFIG.gift.messages[0];
    gift2Message.value = cfg.gift.messages[1] || C.DEFAULT_CONFIG.gift.messages[1];
    gift3Message.value = cfg.gift.messages[2] || C.DEFAULT_CONFIG.gift.messages[2];
    giftTitle.value = cfg.gift.title || '';

    animationStyle.value = cfg.animation.style || 'classic-tree';
    themeSelect.value = cfg.animation.theme || 'midnight-navy';

    document.body.dataset.theme = themeSelect.value;
    previewStyleLabel.textContent = styleLabels[animationStyle.value] || 'Preview';
    updateCounters();
  }

  function readForm() {
    return {
      personal: {
        recipientName: inputName.value.trim(),
        senderName: senderName.value.trim()
      },
      greeting: {
        ...C.DEFAULT_CONFIG.greeting,
        heading: greetingHeading.value.trim() || C.DEFAULT_CONFIG.greeting.heading,
        subtitle: greetingSubtitle.value.trim() || C.DEFAULT_CONFIG.greeting.subtitle
      },
      gift: {
        ...C.DEFAULT_CONFIG.gift,
        title: giftTitle.value.trim() || C.DEFAULT_CONFIG.gift.title,
        message: mainMessage.value.trim() || C.DEFAULT_CONFIG.gift.message,
        messages: [
          gift1Message.value.trim() || C.DEFAULT_CONFIG.gift.messages[0],
          gift2Message.value.trim() || C.DEFAULT_CONFIG.gift.messages[1],
          gift3Message.value.trim() || C.DEFAULT_CONFIG.gift.messages[2]
        ]
      },
      animation: {
        style: animationStyle.value,
        theme: themeSelect.value,
        intensity: 'balanced'
      },
      effects: { ...C.DEFAULT_CONFIG.effects }
    };
  }

  fillForm(current);
  const previewEngine = window.createChristmasEngine(previewCanvas, { config: current });

  function syncPreview() {
    current = readForm();
    document.body.dataset.theme = current.animation.theme;
    previewStyleLabel.textContent = styleLabels[current.animation.style] || 'Preview';
    previewEngine.updateConfig(current);
  }

  inputName.addEventListener('input', updateCounters);
  senderName.addEventListener('input', updateCounters);
  mainMessage.addEventListener('input', updateCounters);
  animationStyle.addEventListener('input', syncPreview);
  themeSelect.addEventListener('input', syncPreview);

  document.getElementById('saveAndShareBtn').addEventListener('click', () => {
    const formData = readForm();
    if (!formData.personal.recipientName) {
      showError('Please enter a recipient name.');
      inputName.focus();
      return;
    }
    if (!formData.personal.senderName) {
      showError('Please enter your name (sender name).');
      senderName.focus();
      return;
    }
    feedback.textContent = '';

    const personalizedURL = C.buildShareUrl(formData, getGreetingBaseUrl());
    window.location.href = personalizedURL;
  });

  document.getElementById('resetDefaultBtn').addEventListener('click', () => {
    current = C.deepClone(C.DEFAULT_CONFIG);
    fillForm(current);
    previewEngine.updateConfig(current);
    feedback.textContent = '';
  });
})();