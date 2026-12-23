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
    audioUrl: 'assets/audio/bells.mp3', // Used only in 'audio' mode
    youtubeVideoId: 'KbwIVRqOylk', // Your YouTube video ID
    loop: true,
    defaultVolume: 0.5 // 0.0 to 1.0
  };

  const root = document.getElementById('music-player-root');
  if (!root || document.getElementById('christmas-music-player')) return;

  const playerEl = document.createElement('div');
  playerEl.id = 'christmas-music-player';
  playerEl.setAttribute('role', 'region');
  playerEl.setAttribute('aria-label', 'Background Christmas music player');

  const isYouTube = MUSIC_CONFIG.type === 'youtube';

  playerEl.innerHTML = `
    <div class="cmp-bar">
      <button type="button" class="cmp-btn" id="cmpPlayBtn" aria-label="Play music" title="Play">▶</button>
      <div class="cmp-track-info">
        <span class="cmp-title" id="cmpTitle"></span>
        <span class="cmp-status" id="cmpStatus" role="status" aria-live="polite">Tap play for music</span>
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
        ${isYouTube ? '<button type="button" class="cmp-btn cmp-yt-toggle" id="cmpVideoToggle" aria-expanded="false" aria-label="Show YouTube player" title="Toggle YouTube player">📺</button>' : ''}
      </div>
    </div>
    ${isYouTube ? '<div class="cmp-yt-host cmp-yt-collapsed" id="cmpYtHost"><div id="cmpYouTubeFrame"></div></div>' : ''}
  `;

  root.appendChild(playerEl);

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
  let ytLoadTimer = null;

  function setStatus(text, isError = false) {
    statusEl.textContent = text;
    statusEl.classList.toggle('cmp-error', isError);
  }

  function updateButtons() {
    playBtn.textContent = isPlaying ? '⏸' : '▶';
    playBtn.setAttribute('aria-label', isPlaying ? 'Pause music' : 'Play music');
    playBtn.setAttribute('title', isPlaying ? 'Pause' : 'Play');

    const showMuted = isMuted || currentVolume === 0;
    muteBtn.textContent = showMuted ? '🔇' : '🔊';
    muteBtn.setAttribute('aria-label', showMuted ? 'Unmute music' : 'Mute music');
    muteBtn.setAttribute('title', showMuted ? 'Unmute' : 'Mute');
  }

  function setYouTubeVisible(visible) {
    if (!ytHost || !videoToggleBtn) return;
    ytHost.classList.toggle('cmp-yt-collapsed', !visible);
    videoToggleBtn.setAttribute('aria-expanded', visible ? 'true' : 'false');
    videoToggleBtn.setAttribute('aria-label', visible ? 'Hide YouTube player' : 'Show YouTube player');
  }

  // Prevent player clicks from bubbling to canvas fireworks
  ['click', 'pointerdown', 'touchstart'].forEach((evt) => {
    playerEl.addEventListener(evt, (e) => e.stopPropagation());
  });

  // --- Mode 1: Direct HTML5 Audio ---
  function initAudioMode() {
    if (!MUSIC_CONFIG.audioUrl) {
      setStatus('No audio URL set', true);
      playBtn.disabled = true;
      return;
    }

    audioEl = new Audio();
    audioEl.src = MUSIC_CONFIG.audioUrl;
    audioEl.loop = Boolean(MUSIC_CONFIG.loop);
    audioEl.preload = 'none';
    audioEl.volume = currentVolume;

    audioEl.addEventListener('playing', () => {
      isPlaying = true;
      setStatus('Playing');
      updateButtons();
    });

    audioEl.addEventListener('pause', () => {
      isPlaying = false;
      if (!statusEl.classList.contains('cmp-error')) {
        setStatus('Paused');
      }
      updateButtons();
    });

    audioEl.addEventListener('error', () => {
      isPlaying = false;
      setStatus('Audio failed to load', true);
      updateButtons();
    });
  }

  // --- Mode 2: Official YouTube IFrame Player API ---
  function getYouTubeErrorMessage(code) {
    switch (code) {
      case 2:
        return 'Invalid video ID';
      case 5:
        return 'HTML5 player error';
      case 100:
        return 'Video unavailable or private';
      case 101:
      case 150:
        return 'Embedding disabled on video';
      default:
        return 'YouTube playback error';
    }
  }

  function initYouTubeMode() {
    if (!MUSIC_CONFIG.youtubeVideoId) {
      setStatus('No YouTube ID set', true);
      playBtn.disabled = true;
      return;
    }

    setStatus('Tap play for music');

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
      tag.onerror = () => {
        clearTimeout(ytLoadTimer);
        setStatus('YouTube API blocked', true);
      };
      document.head.appendChild(tag);

      ytLoadTimer = setTimeout(() => {
        if (!ytReady) {
          setStatus('YouTube took too long', true);
        }
      }, 12000);
    }
  }

  function createYouTubePlayer() {
    if (ytPlayer) return;
    ytPlayer = new window.YT.Player('cmpYouTubeFrame', {
      height: '135',
      width: '240',
      videoId: MUSIC_CONFIG.youtubeVideoId,
      playerVars: {
        autoplay: 0,
        controls: 1,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
        loop: MUSIC_CONFIG.loop ? 1 : 0,
        playlist: MUSIC_CONFIG.loop ? MUSIC_CONFIG.youtubeVideoId : undefined
      },
      events: {
        onReady: () => {
          clearTimeout(ytLoadTimer);
          ytReady = true;
          ytPlayer.setVolume(Math.round(currentVolume * 100));
          if (isMuted) ytPlayer.mute();
          if (pendingPlay) {
            pendingPlay = false;
            setYouTubeVisible(true);
            ytPlayer.playVideo();
          }
        },
        onStateChange: (event) => {
          const YTState = window.YT.PlayerState;
          if (event.data === YTState.PLAYING) {
            isPlaying = true;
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
        onError: (event) => {
          isPlaying = false;
          setStatus(getYouTubeErrorMessage(event && event.data), true);
          updateButtons();
        }
      }
    });
  }

  // --- Shared Controls ---
  function togglePlay() {
    if (isYouTube) {
      if (!ytReady) {
        pendingPlay = true;
        setStatus('Loading YouTube...');
        return;
      }
      if (isPlaying) {
        ytPlayer.pauseVideo();
      } else {
        setStatus('Starting...');
        setYouTubeVisible(true);
        ytPlayer.playVideo();
      }
      return;
    }

    if (!audioEl) return;
    if (isPlaying) {
      audioEl.pause();
    } else {
      setStatus('Loading...');
      audioEl.play().catch(() => {
        isPlaying = false;
        setStatus('Playback blocked or missing', true);
        updateButtons();
      });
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
    if (currentVolume > 0 && isMuted) {
      isMuted = false;
    }
    if (isYouTube && ytReady) {
      ytPlayer.setVolume(Math.round(currentVolume * 100));
      if (!isMuted) ytPlayer.unMute();
    } else if (audioEl) {
      audioEl.volume = currentVolume;
      audioEl.muted = isMuted;
    }
    updateButtons();
  }

  playBtn.addEventListener('click', togglePlay);
  muteBtn.addEventListener('click', toggleMute);
  volumeSlider.addEventListener('input', handleVolumeChange);

  if (videoToggleBtn) {
    videoToggleBtn.addEventListener('click', () => {
      const isHidden = ytHost.classList.contains('cmp-yt-collapsed');
      setYouTubeVisible(isHidden);
    });
  }

  if (isYouTube) {
    initYouTubeMode();
  } else {
    initAudioMode();
  }

  updateButtons();
})();