(() => {
  'use strict';

  /**
   * ============================================================
   * MUSIC PLAYER CONFIGURATION — EDIT ONLY THIS SECTION
   * ============================================================
   * type: 'youtube' -> Official YouTube IFrame Player API
   * type: 'audio'   -> Direct MP3, OGG, or WAV URL (or local file)
   */
  const MUSIC_CONFIG = {
    type: 'youtube',
    title: 'Christmas Music',
    audioUrl: 'assets/audio/bells.mp3',
    youtubeVideoId: 'x_eS79m3UYk',  // Updated from 'KbwIVRqOylk'
    loop: true,
    defaultVolume: 0.5,
    startCollapsed: true,
    attemptAutoplay: true // Tries autoplay; shows "Play music? [Allow]" if blocked
  };

  const root = document.getElementById('music-player-root');
  if (!root || document.getElementById('christmas-music-player')) return;

  const isYouTube = MUSIC_CONFIG.type === 'youtube';

  const playerEl = document.createElement('div');
  playerEl.id = 'christmas-music-player';
  playerEl.className = MUSIC_CONFIG.startCollapsed ? 'cmp-collapsed' : '';
  playerEl.setAttribute('role', 'region');
  playerEl.setAttribute('aria-label', 'Background Christmas music player');

  playerEl.innerHTML = `
    <button
      type="button"
      class="cmp-launcher"
      id="cmpLauncherBtn"
      aria-label="Open music player"
      aria-expanded="${MUSIC_CONFIG.startCollapsed ? 'false' : 'true'}"
      title="Christmas Music"
    >🎵</button>

    <div class="cmp-panel" id="cmpPanel">
      <div class="cmp-bar">
        <button type="button" class="cmp-btn" id="cmpPlayBtn" aria-label="Play music" title="Play">▶</button>
        <div class="cmp-track-info">
          <span class="cmp-title" id="cmpTitle"></span>
          <span class="cmp-status" id="cmpStatus" role="status" aria-live="polite">Loading...</span>
        </div>
        <div class="cmp-volume-wrap">
          <button type="button" class="cmp-btn" id="cmpMuteBtn" aria-label="Mute music" title="Mute">🔊</button>
          <input
            type="range"
            class="cmp-volume"
            id="cmpVolume"
            min="0"
            max="100"
            value="${Math.round(MUSIC_CONFIG.defaultVolume * 100)}"
            aria-label="Music volume"
          />
          ${isYouTube ? '<button type="button" class="cmp-btn" id="cmpVideoToggle" aria-expanded="false" aria-label="Show YouTube player" title="Video">📺</button>' : ''}
          <button type="button" class="cmp-btn" id="cmpCollapseBtn" aria-label="Collapse music player" title="Collapse">✕</button>
        </div>
      </div>
      ${isYouTube ? '<div class="cmp-yt-host cmp-yt-collapsed" id="cmpYtHost"><div id="cmpYouTubeFrame"></div></div>' : ''}
    </div>
  `;

  root.appendChild(playerEl);

  const launcherBtn = document.getElementById('cmpLauncherBtn');
  const collapseBtn = document.getElementById('cmpCollapseBtn');
  const playBtn = document.getElementById('cmpPlayBtn');
  const muteBtn = document.getElementById('cmpMuteBtn');
  const volumeSlider = document.getElementById('cmpVolume');
  const titleEl = document.getElementById('cmpTitle');
  const statusEl = document.getElementById('cmpStatus');
  const ytHost = document.getElementById('cmpYtHost');
  const videoToggleBtn = document.getElementById('cmpVideoToggle');

  titleEl.textContent = MUSIC_CONFIG.title || 'Christmas Music';

  let isPlaying = false;
  let isMuted = false;
  let currentVolume = Math.max(0, Math.min(1, MUSIC_CONFIG.defaultVolume));
  let audioEl = null;
  let ytPlayer = null;
  let ytReady = false;
  let pendingPlay = false;
  let userPausedManually = false;
  let promptEl = null;

  function setStatus(text, isError = false) {
    statusEl.textContent = text;
    statusEl.classList.toggle('cmp-error', isError);
  }

  function updateButtons() {
    playBtn.textContent = isPlaying ? '⏸' : '▶';
    playBtn.setAttribute('aria-label', isPlaying ? 'Pause music' : 'Play music');
    playBtn.setAttribute('title', isPlaying ? 'Pause' : 'Play');
    launcherBtn.classList.toggle('cmp-is-playing', isPlaying);

    const showMuted = isMuted || currentVolume === 0;
    muteBtn.textContent = showMuted ? '🔇' : '🔊';
    muteBtn.setAttribute('aria-label', showMuted ? 'Unmute music' : 'Mute music');
  }

  function setCollapsed(collapsed) {
    playerEl.classList.toggle('cmp-collapsed', collapsed);
    launcherBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  }

  function setYouTubeVisible(visible) {
    if (!ytHost || !videoToggleBtn) return;
    ytHost.classList.toggle('cmp-yt-collapsed', !visible);
    videoToggleBtn.setAttribute('aria-expanded', visible ? 'true' : 'false');
  }

  // --- Permission Prompt UI ---
  function showPermissionPrompt() {
    if (promptEl || isPlaying || userPausedManually) return;
    promptEl = document.createElement('div');
    promptEl.className = 'cmp-permission-prompt';
    promptEl.innerHTML = `
      <span>🎵 Play music?</span>
      <button type="button" class="cmp-permission-btn" id="cmpAllowBtn">Allow</button>
      <button type="button" class="cmp-permission-close" id="cmpDismissBtn" aria-label="Dismiss">✕</button>
    `;
    playerEl.appendChild(promptEl);

    document.getElementById('cmpAllowBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      userPausedManually = false;
      hidePermissionPrompt();
      tryPlay();
    });

    document.getElementById('cmpDismissBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      userPausedManually = true;
      hidePermissionPrompt();
    });
  }

  function hidePermissionPrompt() {
    if (promptEl) {
      promptEl.remove();
      promptEl = null;
    }
  }

  // Stop clicks inside the player from triggering background actions
  ['click', 'pointerdown', 'touchstart'].forEach((evt) => {
    playerEl.addEventListener(evt, (e) => e.stopPropagation());
  });

  // --- Attempt Autoplay + First-Interaction Unlock ---
  function tryPlay() {
    if (userPausedManually || isPlaying) return;

    if (isYouTube) {
      if (!ytReady) {
        pendingPlay = true;
        return;
      }
      try {
        if (!isMuted) ytPlayer.unMute();
        ytPlayer.setVolume(Math.round(currentVolume * 100));
        ytPlayer.playVideo();
      } catch {
        showPermissionPrompt();
      }
      return;
    }

    if (!audioEl) return;
    const playPromise = audioEl.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        setStatus('Tap play');
        showPermissionPrompt();
      });
    }
  }

  function removeFirstInteractionListeners() {
    ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((evt) => {
      document.removeEventListener(evt, handleFirstInteraction, true);
    });
  }

  function handleFirstInteraction() {
    if (!MUSIC_CONFIG.attemptAutoplay || userPausedManually || isPlaying) {
      removeFirstInteractionListeners();
      return;
    }
    tryPlay();
    if (isPlaying) removeFirstInteractionListeners();
  }

  if (MUSIC_CONFIG.attemptAutoplay) {
    ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((evt) => {
      document.addEventListener(evt, handleFirstInteraction, { capture: true, passive: true });
    });
  }

  // --- Mode 1: Direct HTML5 Audio ---
  function initAudioMode() {
    if (!MUSIC_CONFIG.audioUrl) {
      setStatus('Missing audio file', true);
      playBtn.disabled = true;
      return;
    }

    audioEl = new Audio();
    audioEl.src = MUSIC_CONFIG.audioUrl;
    audioEl.loop = Boolean(MUSIC_CONFIG.loop);
    audioEl.preload = 'auto';
    audioEl.volume = currentVolume;

    audioEl.addEventListener('playing', () => {
      isPlaying = true;
      hidePermissionPrompt();
      removeFirstInteractionListeners();
      setStatus('Playing');
      updateButtons();
    });

    audioEl.addEventListener('pause', () => {
      isPlaying = false;
      if (!statusEl.classList.contains('cmp-error')) setStatus('Paused');
      updateButtons();
    });

    audioEl.addEventListener('error', () => {
      isPlaying = false;
      setStatus('Audio unavailable', true);
      updateButtons();
    });

    if (MUSIC_CONFIG.attemptAutoplay) {
      tryPlay();
    } else {
      setStatus('Tap play');
    }
  }

  // --- Mode 2: Official YouTube IFrame Player API ---
  function initYouTubeMode() {
    if (!MUSIC_CONFIG.youtubeVideoId) {
      setStatus('No YouTube ID', true);
      playBtn.disabled = true;
      return;
    }

    setStatus(MUSIC_CONFIG.attemptAutoplay ? 'Starting...' : 'Tap play');

    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousReady === 'function') previousReady();
      createYouTubePlayer();
    };

    if (window.YT && window.YT.Player) {
      createYouTubePlayer();
    } else if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => setStatus('YouTube blocked', true);
      document.head.appendChild(tag);
    }
  }

  function createYouTubePlayer() {
    if (ytPlayer) return;
    ytPlayer = new window.YT.Player('cmpYouTubeFrame', {
      height: '135',
      width: '240',
      videoId: MUSIC_CONFIG.youtubeVideoId,
      playerVars: {
        autoplay: MUSIC_CONFIG.attemptAutoplay ? 1 : 0,
        controls: 1,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
        loop: MUSIC_CONFIG.loop ? 1 : 0,
        playlist: MUSIC_CONFIG.loop ? MUSIC_CONFIG.youtubeVideoId : undefined
      },
      events: {
        onReady: () => {
          ytReady = true;
          ytPlayer.setVolume(Math.round(currentVolume * 100));
          if (isMuted) ytPlayer.mute();

          if (pendingPlay || MUSIC_CONFIG.attemptAutoplay) {
            pendingPlay = false;
            tryPlay();
            // If browser blocked autoplay, show the Allow prompt
            setTimeout(() => {
              if (!isPlaying && !userPausedManually) {
                setStatus('Tap play');
                showPermissionPrompt();
              }
            }, 1200);
          }
        },
        onStateChange: (event) => {
          const YTState = window.YT.PlayerState;
          if (event.data === YTState.PLAYING) {
            isPlaying = true;
            hidePermissionPrompt();
            removeFirstInteractionListeners();
            setStatus('Playing');
            updateButtons();
          } else if (event.data === YTState.PAUSED) {
            isPlaying = false;
            setStatus('Paused');
            updateButtons();
          } else if (event.data === YTState.BUFFERING) {
            setStatus('Loading...');
          } else if (event.data === YTState.ENDED && !MUSIC_CONFIG.loop) {
            isPlaying = false;
            setStatus('Ended');
            updateButtons();
          }
        },
        onError: () => {
          isPlaying = false;
          setStatus('Video unavailable', true);
          updateButtons();
        }
      }
    });
  }

  // --- Shared Controls ---
  function togglePlay() {
    hidePermissionPrompt();
    if (isYouTube) {
      if (!ytReady) {
        pendingPlay = true;
        setStatus('Loading...');
        return;
      }
      if (isPlaying) {
        userPausedManually = true;
        ytPlayer.pauseVideo();
      } else {
        userPausedManually = false;
        setStatus('Starting...');
        ytPlayer.playVideo();
      }
      return;
    }

    if (!audioEl) return;
    if (isPlaying) {
      userPausedManually = true;
      audioEl.pause();
    } else {
      userPausedManually = false;
      setStatus('Loading...');
      const playPromise = audioEl.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          isPlaying = false;
          setStatus('Tap play again', true);
          updateButtons();
        });
      }
    }
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (isYouTube && ytReady) {
      if (isMuted) ytPlayer.mute();
      else ytPlayer.unMute();
    } else if (audioEl) {
      audioEl.muted = isMuted;
    }
    updateButtons();
  }

  function handleVolumeChange(e) {
    currentVolume = Number(e.target.value) / 100;
    if (currentVolume > 0 && isMuted) isMuted = false;
    if (isYouTube && ytReady) {
      ytPlayer.setVolume(Math.round(currentVolume * 100));
      if (!isMuted) ytPlayer.unMute();
    } else if (audioEl) {
      audioEl.volume = currentVolume;
      audioEl.muted = isMuted;
    }
    updateButtons();
  }

  launcherBtn.addEventListener('click', () => {
    setCollapsed(false);
    hidePermissionPrompt();
    if (!isPlaying && !userPausedManually) tryPlay();
  });
  collapseBtn.addEventListener('click', () => setCollapsed(true));
  playBtn.addEventListener('click', togglePlay);
  muteBtn.addEventListener('click', toggleMute);
  volumeSlider.addEventListener('input', handleVolumeChange);

  if (videoToggleBtn) {
    videoToggleBtn.addEventListener('click', () => {
      const isHidden = ytHost.classList.contains('cmp-yt-collapsed');
      setYouTubeVisible(isHidden);
    });
  }

  if (isYouTube) initYouTubeMode();
  else initAudioMode();

  updateButtons();
})();