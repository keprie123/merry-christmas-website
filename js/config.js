(() => {
  'use strict';

  const STORAGE_KEY = 'merry_christmas_config_v2';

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

  function buildShareUrl(cfg, baseUrl) {
    const url = new URL(baseUrl);
    const sender = (cfg.personal.senderName || '').trim();
    const recipient = (cfg.personal.recipientName || '').trim();
    const subtitle = (cfg.greeting.subtitle || '').trim();
    const giftMsg = (cfg.gift.message || '').trim();
    const style = (cfg.animation.style || '').trim();

    if (recipient) url.searchParams.set('to', recipient);
    if (sender) url.searchParams.set('from', sender);
    if (subtitle && subtitle !== DEFAULT_CONFIG.greeting.subtitle) {
      url.searchParams.set('sub', subtitle);
    }
    if (giftMsg && giftMsg !== DEFAULT_CONFIG.gift.message) {
      url.searchParams.set('msg', giftMsg);
    }
    if (style && style !== DEFAULT_CONFIG.animation.style) {
      url.searchParams.set('style', style);
    }
    return url.toString();
  }

  function applyUrlParams(cfg) {
    const params = new URLSearchParams(window.location.search);
    const out = deepClone(cfg);

    if (params.has('to')) out.personal.recipientName = params.get('to').slice(0, 50);
    if (params.has('from')) {
      const f = params.get('from').slice(0, 50);
      out.personal.senderName = f;
      out.gift.signature = `— From ${f}`;
    }
    if (params.has('sub')) out.greeting.subtitle = params.get('sub').slice(0, 200);
    if (params.has('msg')) out.gift.message = params.get('msg').slice(0, 500);
    if (params.has('style')) out.animation.style = params.get('style');

    return out;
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
    buildShareUrl,
    applyUrlParams
  };
})();