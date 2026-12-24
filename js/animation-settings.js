(() => {
  'use strict';

  const PRESETS = {
    'magical-wonderland': {
      label: 'Magical Christmas Wonderland',
      desc: 'Gentle snow, golden lights, floating sparkles & glowing tree',
      swatchClass: 'preset-swatch--wonderland',
      icon: '✨',
      effects: {
        snowfall: true, snowSpeed: 0.9, snowDensity: 1.0, snowSize: 1.0,
        particles: true, sparkleIntensity: 0.9, particleCount: 1.0,
        treeLights: true, lightBrightness: 1.05, twinkleSpeed: 0.9,
        glowIntensity: 1.0, confetti: true,
        primaryColor: '#ffd97d', secondaryColor: '#ff5e6c'
      }
    },
    'classic-snowfall': {
      label: 'Classic Winter Snowfall',
      desc: 'Calm, layered snowfall with soft winter lighting',
      swatchClass: 'preset-swatch--snowfall',
      icon: '❄️',
      effects: {
        snowfall: true, snowSpeed: 0.75, snowDensity: 1.5, snowSize: 1.15,
        particles: false, sparkleIntensity: 0.4, particleCount: 0.7,
        treeLights: false, lightBrightness: 0.8, twinkleSpeed: 0.6,
        glowIntensity: 0.65, confetti: false,
        primaryColor: '#d8ecff', secondaryColor: '#7fb5ff'
      }
    },
    'twinkling-lights': {
      label: 'Twinkling Christmas Lights',
      desc: 'Warm glowing tree lights with gentle transitions',
      swatchClass: 'preset-swatch--lights',
      icon: '💡',
      effects: {
        snowfall: true, snowSpeed: 0.7, snowDensity: 0.6, snowSize: 0.9,
        particles: true, sparkleIntensity: 0.7, particleCount: 0.9,
        treeLights: true, lightBrightness: 1.25, twinkleSpeed: 1.35,
        glowIntensity: 1.15, confetti: true,
        primaryColor: '#ffe082', secondaryColor: '#ff6b6b'
      }
    },
    'sparkles-magic': {
      label: 'Christmas Sparkles & Magic',
      desc: 'Floating golden glitter & enchanting glow effects',
      swatchClass: 'preset-swatch--magic',
      icon: '🌟',
      effects: {
        snowfall: false, snowSpeed: 0.8, snowDensity: 0.5, snowSize: 0.9,
        particles: true, sparkleIntensity: 1.15, particleCount: 1.4,
        treeLights: true, lightBrightness: 1.1, twinkleSpeed: 1.1,
        glowIntensity: 1.25, confetti: true,
        primaryColor: '#ffd166', secondaryColor: '#fff0b3'
      }
    },
    'festive-celebration': {
      label: 'Festive Christmas Celebration',
      desc: 'Colorful lights, floating ornaments & joyful motion',
      swatchClass: 'preset-swatch--festive',
      icon: '🎉',
      effects: {
        snowfall: true, snowSpeed: 1.15, snowDensity: 1.0, snowSize: 1.0,
        particles: true, sparkleIntensity: 1.0, particleCount: 1.25,
        treeLights: true, lightBrightness: 1.2, twinkleSpeed: 1.5,
        glowIntensity: 1.05, confetti: true,
        primaryColor: '#ffd97d', secondaryColor: '#ff4d6d'
      }
    }
  };

  function initAnimationControls(config, onChange) {
    const presetContainer = document.getElementById('presetCards');
    if (!presetContainer) return null;

    const controls = {
      snowfall: document.getElementById('toggleSnowfall'),
      snowSpeed: document.getElementById('snowSpeed'),
      snowDensity: document.getElementById('snowDensity'),
      snowSize: document.getElementById('snowSize'),
      particles: document.getElementById('toggleParticles'),
      sparkleIntensity: document.getElementById('sparkleIntensity'),
      particleCount: document.getElementById('particleCount'),
      treeLights: document.getElementById('toggleLights'),
      lightBrightness: document.getElementById('lightBrightness'),
      twinkleSpeed: document.getElementById('twinkleSpeed'),
      glowIntensity: document.getElementById('glowIntensity'),
      confetti: document.getElementById('toggleConfetti'),
      primaryColor: document.getElementById('primaryColor'),
      secondaryColor: document.getElementById('secondaryColor')
    };

    function renderPresetCards(selectedId) {
      presetContainer.innerHTML = '';
      Object.entries(PRESETS).forEach(([id, p]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `preset-card${id === selectedId ? ' is-selected' : ''}`;
        btn.dataset.preset = id;
        btn.innerHTML = `
          <div class="preset-swatch ${p.swatchClass}" aria-hidden="true">${p.icon}</div>
          <div class="preset-name">${p.label}</div>
          <div class="preset-desc">${p.desc}</div>
        `;
        btn.addEventListener('click', () => {
          config.animation.style = id;
          config.effects = { ...config.effects, ...p.effects };
          syncUI();
          onChange(config);
        });
        presetContainer.appendChild(btn);
      });
    }

    function updateValueLabels() {
      const map = {
        snowSpeed: `${Number(controls.snowSpeed.value).toFixed(2)}x`,
        snowDensity: `${Number(controls.snowDensity.value).toFixed(2)}x`,
        snowSize: `${Number(controls.snowSize.value).toFixed(2)}x`,
        sparkleIntensity: Number(controls.sparkleIntensity.value).toFixed(2),
        particleCount: `${Number(controls.particleCount.value).toFixed(2)}x`,
        lightBrightness: `${Number(controls.lightBrightness.value).toFixed(2)}x`,
        twinkleSpeed: `${Number(controls.twinkleSpeed.value).toFixed(2)}x`,
        glowIntensity: Number(controls.glowIntensity.value).toFixed(2)
      };
      Object.entries(map).forEach(([key, text]) => {
        const el = document.getElementById(`${key}Val`);
        if (el) el.textContent = text;
      });
    }

    function syncUI() {
      const fx = config.effects || {};
      const activeStyle = PRESETS[config.animation.style] ? config.animation.style : 'magical-wonderland';
      renderPresetCards(activeStyle);

      if (controls.snowfall) controls.snowfall.checked = fx.snowfall !== false;
      if (controls.snowSpeed) controls.snowSpeed.value = fx.snowSpeed ?? 0.9;
      if (controls.snowDensity) controls.snowDensity.value = fx.snowDensity ?? 1.0;
      if (controls.snowSize) controls.snowSize.value = fx.snowSize ?? 1.0;
      if (controls.particles) controls.particles.checked = fx.particles !== false;
      if (controls.sparkleIntensity) controls.sparkleIntensity.value = fx.sparkleIntensity ?? 0.9;
      if (controls.particleCount) controls.particleCount.value = fx.particleCount ?? 1.0;
      if (controls.treeLights) controls.treeLights.checked = fx.treeLights !== false;
      if (controls.lightBrightness) controls.lightBrightness.value = fx.lightBrightness ?? 1.05;
      if (controls.twinkleSpeed) controls.twinkleSpeed.value = fx.twinkleSpeed ?? 0.9;
      if (controls.glowIntensity) controls.glowIntensity.value = fx.glowIntensity ?? 1.0;
      if (controls.confetti) controls.confetti.checked = fx.confetti !== false;
      if (controls.primaryColor) controls.primaryColor.value = fx.primaryColor || '#ffd97d';
      if (controls.secondaryColor) controls.secondaryColor.value = fx.secondaryColor || '#ff5e6c';

      const badge = document.getElementById('previewStyleLabel');
      if (badge) badge.textContent = PRESETS[activeStyle].label;
      updateValueLabels();
    }

    Object.entries(controls).forEach(([key, el]) => {
      if (!el) return;
      el.addEventListener('input', () => {
        config.effects = config.effects || {};
        config.effects[key] = el.type === 'checkbox'
          ? el.checked
          : el.type === 'color'
            ? el.value
            : Number(el.value);
        updateValueLabels();
        onChange(config);
      });
    });

    syncUI();
    return { syncUI, PRESETS };
  }

  window.ChristmasAnimationSettings = { PRESETS, initAnimationControls };
})();