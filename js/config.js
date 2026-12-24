(() => {
  'use strict';

  const MAX_URL_LENGTH = 1900;

  const VALID_STYLES = [
    'classic-tree',
    'magical-snowfall',
    'santas-arrival',
    'christmas-lights',
    'gift-reveal',
    'snow-globe',
    'golden-christmas'
  ];

  const VALID_THEMES = [
    'midnight-navy',
    'winter-pine',
    'royal-burgundy',
    'champagne-gold'
  ];

  const DEFAULT_CONFIG = {
    personal: {
      recipientName: '',
      senderName: 'Keprie Lomi'
    },
    greeting: {
      heading: 'Merry Christmas',
      subtitle: 'Wishing you warmth, joy, and a bright year ahead ✨',
      fromPrefix: '— From ',
      discoverButtonText: 'Discover Your Christmas Surprise',
      replayButtonText: 'Replay',
      giftHeading: 'Three little surprises are waiting for you...',
      giftHint: 'Tap each gift box to reveal its message',
      backToTreeText: '← Back to Tree',
      returnToWelcomeText: 'Return to Welcome',
      replayExperienceText: 'Replay Experience'
    },
    gift: {
      title: 'A Little Christmas Magic',
      subtitle: 'Opened just for you ✨',
      message:
        'May this Christmas bring peace, happiness, warmth and beautiful memories.\nMay the coming year open doors to new opportunities, meaningful friendships and success.',
      secondaryMessage: 'Wishing you a wonderful New Year!',
      finalWish: 'May your days be merry and bright.',
      messages: [
        "You are one of the best people I've met this year! 🎄",
        'May your Christmas be filled with happiness and laughter! ❤️',
        'Never stop smiling. You deserve all the happiness in the world! ✨'
      ]
    },
    share: {
      message: 'Merry Christmas! 🎄 I made a personalized Christmas greeting for you. Open this link!'
    },
    animation: {
      style: 'classic-tree',
      intensity: 'balanced',
      theme: 'midnight-navy'
    },
    effects: {
      snowfall: true,
      particles: true,
      treeLights: true,
      confetti: true,
      glowIntensity: 0.85,
      soundEffects: false
    }
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function cleanParam(value, maxLen) {
    if (typeof value !== 'string') return '';
    return value.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
  }

  function formatAutoSignature(senderName) {
    const clean = cleanParam(senderName, 50) || DEFAULT_CONFIG.personal.senderName;
    return `With love, ${clean}`;
  }

  /**
   * Builds a shareable URL using URLSearchParams.
   * No localStorage is used.
   */
  function buildShareUrl(cfg, baseUrl) {
    const url = new URL(baseUrl);
    const params = new URLSearchParams();

    const sender = cleanParam(cfg.personal?.senderName, 50);
    const recipient = cleanParam(cfg.personal?.recipientName, 50);
    const heading = cleanParam(cfg.greeting?.heading, 60);
    const subtitle = cleanParam(cfg.greeting?.subtitle, 160);
    const message = cleanParam(cfg.gift?.message, 400);
    const giftTitle = cleanParam(cfg.gift?.title, 70);
    const style = cleanParam(cfg.animation?.style, 40);
    const theme = cleanParam(cfg.animation?.theme, 40);
    const g1 = cleanParam(cfg.gift?.messages?.[0], 200);
    const g2 = cleanParam(cfg.gift?.messages?.[1], 200);
    const g3 = cleanParam(cfg.gift?.messages?.[2], 200);

    if (sender) params.set('from', sender);
    if (recipient) params.set('to', recipient);
    if (message && message !== DEFAULT_CONFIG.gift.message) params.set('message', message);
    if (style && VALID_STYLES.includes(style) && style !== DEFAULT_CONFIG.animation.style) {
      params.set('style', style);
    }
    if (theme && VALID_THEMES.includes(theme) && theme !== DEFAULT_CONFIG.animation.theme) {
      params.set('theme', theme);
    }

    const giftEntries = [
      ['gift1', g1, DEFAULT_CONFIG.gift.messages[0]],
      ['gift2', g2, DEFAULT_CONFIG.gift.messages[1]],
      ['gift3', g3, DEFAULT_CONFIG.gift.messages[2]]
    ];

    for (const [key, val, defVal] of giftEntries) {
      if (val && val !== defVal) {
        params.set(key, val);
      }
    }

    const optionalEntries = [
      ['heading', heading, DEFAULT_CONFIG.greeting.heading],
      ['sub', subtitle, DEFAULT_CONFIG.greeting.subtitle],
      ['title', giftTitle, DEFAULT_CONFIG.gift.title]
    ];

    for (const [key, val, defVal] of optionalEntries) {
      if (val && val !== defVal) {
        const candidate = new URLSearchParams(params);
        candidate.set(key, val);
        if (`${url.origin}${url.pathname}?${candidate.toString()}`.length <= MAX_URL_LENGTH) {
          params.set(key, val);
        }
      }
    }

    url.search = params.toString();
    return url.toString();
  }

  /**
   * Configuration priority:
   * 1. URL query parameters
   * 2. DEFAULT_CONFIG
   */
  function loadConfigFromUrl(search = window.location.search) {
    const cfg = deepClone(DEFAULT_CONFIG);
    if (!search) return cfg;

    let params;
    try {
      params = new URLSearchParams(search);
    } catch {
      return cfg;
    }

    if (params.has('to')) {
      cfg.personal.recipientName = cleanParam(params.get('to'), 50);
    }

    if (params.has('from')) {
      const sender = cleanParam(params.get('from'), 50);
      if (sender) cfg.personal.senderName = sender;
    }

    if (params.has('heading')) {
      const heading = cleanParam(params.get('heading'), 60);
      if (heading) cfg.greeting.heading = heading;
    }

    if (params.has('sub')) {
      const sub = cleanParam(params.get('sub'), 160);
      if (sub) cfg.greeting.subtitle = sub;
    }

    const rawMsg = params.has('message') ? params.get('message') : params.get('msg');
    if (rawMsg !== null) {
      const msg = cleanParam(rawMsg, 400);
      if (msg) cfg.gift.message = msg;
    }

    if (params.has('title')) {
      const title = cleanParam(params.get('title'), 70);
      if (title) cfg.gift.title = title;
    }

    if (params.has('gift1')) {
      const g1 = cleanParam(params.get('gift1'), 200);
      if (g1) cfg.gift.messages[0] = g1;
    }
    if (params.has('gift2')) {
      const g2 = cleanParam(params.get('gift2'), 200);
      if (g2) cfg.gift.messages[1] = g2;
    }
    if (params.has('gift3')) {
      const g3 = cleanParam(params.get('gift3'), 200);
      if (g3) cfg.gift.messages[2] = g3;
    }

    if (params.has('style')) {
      const style = cleanParam(params.get('style'), 40);
      if (VALID_STYLES.includes(style)) cfg.animation.style = style;
    }

    if (params.has('theme')) {
      const theme = cleanParam(params.get('theme'), 40);
      if (VALID_THEMES.includes(theme)) cfg.animation.theme = theme;
    }

    return cfg;
  }

  window.ChristmasConfig = {
    DEFAULT_CONFIG,
    VALID_STYLES,
    VALID_THEMES,
    deepClone,
    formatAutoSignature,
    buildShareUrl,
    loadConfigFromUrl
  };
})();