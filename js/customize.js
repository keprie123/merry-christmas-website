(() => {
  'use strict';

  const C = window.ChristmasConfig;
  let current = C.loadConfigFromUrl();

  const previewCanvas = document.getElementById('previewCanvas');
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
  const themeSelect = document.getElementById('themeSelect');

  const previewHeading = document.getElementById('previewHeading');
  const previewSubtitle = document.getElementById('previewSubtitle');
  const previewFrom = document.getElementById('previewFrom');

  function showError(msg) {
    feedback.textContent = msg;
  }

  function updateCountersAndPreviewText() {
    inputNameCounter.textContent = `${inputName.value.length}/50`;
    mainMessageCounter.textContent = `${mainMessage.value.length}/400`;
    autoSigPreview.textContent = `Signature: ${C.formatAutoSignature(senderName.value)}`;
    previewHeading.textContent = greetingHeading.value.trim() || C.DEFAULT_CONFIG.greeting.heading;
    previewSubtitle.textContent = greetingSubtitle.value.trim() || C.DEFAULT_CONFIG.greeting.subtitle;
    previewFrom.textContent = `— From ${senderName.value.trim() || C.DEFAULT_CONFIG.personal.senderName}`;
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
    themeSelect.value = cfg.animation.theme || 'midnight-navy';
    document.body.dataset.theme = themeSelect.value;
    updateCountersAndPreviewText();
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
        style: current.animation.style,
        theme: themeSelect.value
      },
      effects: { ...current.effects }
    };
  }

  fillForm(current);
  const previewEngine = window.createChristmasEngine(previewCanvas, { config: current, isPreview: true });
  const animCtrl = window.ChristmasAnimationSettings.initAnimationControls(current, (updated) => {
    previewEngine.updateConfig(updated);
  });

  [inputName, senderName, greetingHeading, greetingSubtitle, mainMessage].forEach((el) => {
    el.addEventListener('input', updateCountersAndPreviewText);
  });

  themeSelect.addEventListener('input', () => {
    current.animation.theme = themeSelect.value;
    document.body.dataset.theme = themeSelect.value;
  });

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
    const baseUrl = new URL('index.html', window.location.href).toString();
    window.location.href = C.buildShareUrl(formData, baseUrl);
  });

  document.getElementById('resetDefaultBtn').addEventListener('click', () => {
    current = C.deepClone(C.DEFAULT_CONFIG);
    fillForm(current);
    if (animCtrl) animCtrl.syncUI();
    previewEngine.updateConfig(current);
    feedback.textContent = '';
  });
})();