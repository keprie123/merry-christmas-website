(() => {
  'use strict';

  const MAX_URL_LENGTH = 1900;

  const VALID_STYLES = [
    'magical-wonderland',
    'classic-snowfall',
    'twinkling-lights',
    'sparkles-magic',
    'festive-celebration'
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
      style: 'magical-wonderland',
      theme: 'midnight-navy'
    },
    effects: {
      snowfall: true,
      snowSpeed: 0.9,
      snowDensity: 1.0,
      snowSize: 1.0,
      particles: true,
      sparkleIntensity: 0.9,
      particleCount: 1.0,
      treeLights: true,
      lightBrightness: 1.05,
      twinkleSpeed: 0.9,
      glowIntensity: 1.0,
      confetti: true,
      primaryColor: '#ffd97d',
      secondaryColor: '#ff5e6c'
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

    if (sender) params.set('from', sender);
    if (recipient) params.set('to', recipient);
    if (message && message !== DEFAULT_CONFIG.gift.message) params.set('message', message);
    if (style && VALID_STYLES.includes(style) && style !== DEFAULT_CONFIG.animation.style) {
      params.set('style', style);
    }
    if (theme && VALID_THEMES.includes(theme) && theme !== DEFAULT_CONFIG.animation.theme) {
      params.set('theme', theme);
    }

    ['gift1', 'gift2', 'gift3'].forEach((key, idx) => {
      const val = cleanParam(cfg.gift?.messages?.[idx], 200);
      if (val && val !== DEFAULT_CONFIG.gift.messages[idx]) {
        params.set(key, val);
      }
    });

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

  function loadConfigFromUrl(search = window.location.search) {
    const cfg = deepClone(DEFAULT_CONFIG);
    if (!search) return cfg;

    let params;
    try {
      params = new URLSearchParams(search);
    } catch {
      return cfg;
    }

    if (params.has('to')) cfg.personal.recipientName = cleanParam(params.get('to'), 50);
    if (params.has('from')) {
      const sender = cleanParam(params.get('from'), 50);
      if (sender) cfg.personal.senderName = sender;
    }
    if (params.has('heading')) {
      const h = cleanParam(params.get('heading'), 60);
      if (h) cfg.greeting.heading = h;
    }
    if (params.has('sub')) {
      const s = cleanParam(params.get('sub'), 160);
      if (s) cfg.greeting.subtitle = s;
    }
    const rawMsg = params.has('message') ? params.get('message') : params.get('msg');
    if (rawMsg !== null) {
      const m = cleanParam(rawMsg, 400);
      if (m) cfg.gift.message = m;
    }
    if (params.has('title')) {
      const t = cleanParam(params.get('title'), 70);
      if (t) cfg.gift.title = t;
    }
    ['gift1', 'gift2', 'gift3'].forEach((key, idx) => {
      if (params.has(key)) {
        const g = cleanParam(params.get(key), 200);
        if (g) cfg.gift.messages[idx] = g;
      }
    });
    if (params.has('style')) {
      const st = cleanParam(params.get('style'), 40);
      if (VALID_STYLES.includes(st)) cfg.animation.style = st;
    }
    if (params.has('theme')) {
      const th = cleanParam(params.get('theme'), 40);
      if (VALID_THEMES.includes(th)) cfg.animation.theme = th;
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