(() => {
  'use strict';

  const STORAGE_KEY = 'merry_christmas_config_v2';
  const MAX_URL_LENGTH = 1800;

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
      giftHeading: 'A little surprise is waiting for you...',
      giftHint: 'Tap the gift box to open it',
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
      signature: 'With love, Keprie Lomi'
    },
    share: {
      message: 'Merry Christmas! 🎄 I have a little Christmas surprise for you. Open this link!'
    },
    animation: {
      style: 'classic-tree', // classic-tree | magical-snowfall | santas-arrival | christmas-lights | gift-reveal | snow-globe | golden-christmas
      intensity: 'balanced', // minimal | balanced | magical
      theme: 'midnight-navy' // midnight-navy | winter-pine | royal-burgundy | champagne-gold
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

  function mergeConfig(base, override) {
    const out = deepClone(base);
    if (!override || typeof override !== 'object') return out;

    ['personal', 'greeting', 'gift', 'share', 'animation', 'effects'].forEach((section) => {
      if (override[section] && typeof override[section] === 'object') {
        Object.keys(out[section]).forEach((key) => {
          if (override[section][key] !== undefined) {
            out[section][key] = override[section][key];
          }
        });
      }
    });
    return out;
  }

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return deepClone(DEFAULT_CONFIG);
      return mergeConfig(DEFAULT_CONFIG, JSON.parse(raw));
    } catch {
      return deepClone(DEFAULT_CONFIG);
    }
  }

  function saveConfig(cfg) {
    const safe = mergeConfig(DEFAULT_CONFIG, cfg);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
      return true;
    } catch {
      return false;
    }
  }

  function resetConfig() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    return deepClone(DEFAULT_CONFIG);
  }

  function validateImportedConfig(data) {
    if (!data || typeof data !== 'object') {
      return { valid: false, error: 'File must contain a valid JSON object.' };
    }
    const merged = mergeConfig(DEFAULT_CONFIG, data);
    return { valid: true, config: merged };
  }

  function cleanParam(value, maxLen) {
    if (typeof value !== 'string') return '';
    return value.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
  }

  function formatAutoSignature(senderName) {
    const clean = cleanParam(senderName, 50) || DEFAULT_CONFIG.personal.senderName;
    return `With love, ${clean}`;
  }

  function hasPersonalUrlParams(search = window.location.search) {
    const params = new URLSearchParams(search);
    const keys = ['from', 'to', 'heading', 'sub', 'message', 'msg', 'title', 'gSub', 'sec', 'wish', 'sig', 'style', 'theme'];
    return keys.some((k) => params.has(k));
  }

  /**
   * Builds a safe, shareable URL using URLSearchParams.
   * Priority keeps essential fields (from, to, message, sub) even if optional fields are truncated for length.
   */
  function buildShareUrl(cfg, baseUrl) {
    const url = new URL(baseUrl);
    const params = new URLSearchParams();

    const sender = cleanParam(cfg.personal?.senderName, 50);
    const recipient = cleanParam(cfg.personal?.recipientName, 50);
    const heading = cleanParam(cfg.greeting?.heading, 60);
    const subtitle = cleanParam(cfg.greeting?.subtitle, 160);
    const giftTitle = cleanParam(cfg.gift?.title, 70);
    const giftSubtitle = cleanParam(cfg.gift?.subtitle, 100);
    const giftMessage = cleanParam(cfg.gift?.message, 500);
    const giftSecondary = cleanParam(cfg.gift?.secondaryMessage, 160);
    const giftFinalWish = cleanParam(cfg.gift?.finalWish, 140);
    const signature = cleanParam(cfg.gift?.signature, 80);
    const style = cleanParam(cfg.animation?.style, 40);
    const theme = cleanParam(cfg.animation?.theme, 40);

    // Core personalization parameters
    if (sender) params.set('from', sender);
    if (recipient) params.set('to', recipient);
    if (giftMessage && giftMessage !== DEFAULT_CONFIG.gift.message) {
      params.set('message', giftMessage);
    }
    if (subtitle && subtitle !== DEFAULT_CONFIG.greeting.subtitle) {
      params.set('sub', subtitle);
    }

    // Optional parameters (included while keeping URL safe and compact)
    const optionalEntries = [
      ['heading', heading, DEFAULT_CONFIG.greeting.heading],
      ['title', giftTitle, DEFAULT_CONFIG.gift.title],
      ['gSub', giftSubtitle, DEFAULT_CONFIG.gift.subtitle],
      ['sec', giftSecondary, DEFAULT_CONFIG.gift.secondaryMessage],
      ['wish', giftFinalWish, DEFAULT_CONFIG.gift.finalWish],
      ['sig', signature, formatAutoSignature(sender)],
      ['style', style, DEFAULT_CONFIG.animation.style],
      ['theme', theme, DEFAULT_CONFIG.animation.theme]
    ];

    for (const [key, val, defVal] of optionalEntries) {
      if (val && val !== defVal) {
        const candidate = new URLSearchParams(params);
        candidate.set(key, val);
        const testUrl = `${url.origin}${url.pathname}?${candidate.toString()}`;
        if (testUrl.length <= MAX_URL_LENGTH) {
          params.set(key, val);
        }
      }
    }

    url.search = params.toString();
    return url.toString();
  }

  /**
   * Priority:
   * 1. URL query parameters (highest priority for that visit)
   * 2. Existing localStorage customization (passed in as `cfg`)
   * 3. DEFAULT_CONFIG
   */
  function applyUrlParams(cfg, search = window.location.search) {
    const base = mergeConfig(DEFAULT_CONFIG, cfg);
    if (!search) return base;

    let params;
    try {
      params = new URLSearchParams(search);
    } catch {
      return base;
    }

    const validStyles = [
      'classic-tree',
      'magical-snowfall',
      'santas-arrival',
      'christmas-lights',
      'gift-reveal',
      'snow-globe',
      'golden-christmas'
    ];
    const validThemes = ['midnight-navy', 'winter-pine', 'royal-burgundy', 'champagne-gold'];

    if (params.has('to')) {
      base.personal.recipientName = cleanParam(params.get('to'), 50);
    }

    if (params.has('from')) {
      const sender = cleanParam(params.get('from'), 50);
      if (sender) {
        base.personal.senderName = sender;
        base.gift.signature = formatAutoSignature(sender);
      }
    }

    if (params.has('heading')) {
      const heading = cleanParam(params.get('heading'), 60);
      if (heading) base.greeting.heading = heading;
    }

    if (params.has('sub')) {
      const sub = cleanParam(params.get('sub'), 160);
      if (sub) base.greeting.subtitle = sub;
    }

    // Support both ?message= and legacy ?msg=
    const rawMsg = params.has('message') ? params.get('message') : params.get('msg');
    if (rawMsg !== null) {
      const msg = cleanParam(rawMsg, 500);
      if (msg) base.gift.message = msg;
    }

    if (params.has('title')) {
      const title = cleanParam(params.get('title'), 70);
      if (title) base.gift.title = title;
    }

    if (params.has('gSub')) {
      base.gift.subtitle = cleanParam(params.get('gSub'), 100);
    }

    if (params.has('sec')) {
      base.gift.secondaryMessage = cleanParam(params.get('sec'), 160);
    }

    if (params.has('wish')) {
      base.gift.finalWish = cleanParam(params.get('wish'), 140);
    }

    if (params.has('sig')) {
      const sig = cleanParam(params.get('sig'), 80);
      if (sig) base.gift.signature = sig;
    }

    if (params.has('style')) {
      const style = cleanParam(params.get('style'), 40);
      if (validStyles.includes(style)) base.animation.style = style;
    }

    if (params.has('theme')) {
      const theme = cleanParam(params.get('theme'), 40);
      if (validThemes.includes(theme)) base.animation.theme = theme;
    }

    return base;
  }

  window.ChristmasConfig = {
    STORAGE_KEY,
    DEFAULT_CONFIG,
    deepClone,
    mergeConfig,
    loadConfig,
    saveConfig,
    resetConfig,
    validateImportedConfig,
    formatAutoSignature,
    hasPersonalUrlParams,
    buildShareUrl,
    applyUrlParams
  };
})();