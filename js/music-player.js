(() => {
  'use strict';

  /**
   * ============================================================
   * MUSIC PLAYER CONFIGURATION — EDIT ONLY THIS SECTION
   * ============================================================
   * type: 'audio'   -> Direct MP3, OGG, or WAV URL (or local file like 'assets/audio/bells.mp3')
   * type: 'youtube' -> YouTube video ID (the part after v= in a YouTube URL)
   */
const MUSIC_CONFIG = {
    type: 'youtube', // Switched to YouTube IFrame API
    title: 'Christmas Music', // Change this to your song's exact title if you'd like
    audioUrl: 'assets/audio/bells.mp3', // Ignored in 'youtube' mode
    youtubeVideoId: 'KbwIVRqOylk', // Your video ID from ?v=KbwIVRqOylk
    loop: true,
    defaultVolume: 0.5 // 0.0 to 1.0
  };

  const root = document.getElementById('music-player-root');
  if (!root) return;

  // Build isolated UI
  const playerEl = document.createElement('div');
  playerEl.id = 'christmas-music-player';
  playerEl.setAttribute('role', 'region');
  playerEl.setAttribute('aria-label', 'Background Christmas music player');

  playerEl.innerHTML = `
    <button type="button" class="cmp-btn" id="cmpPlayBtn" aria-label="Play music" title="Play">▶</button>
    <div class="cmp-track-info">
      <span class="cmp-title" id="cmpTitle"></span>
      <span class="cmp-status" id="cmpStatus">Tap play for music</span>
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
        aria-label="Volume"
      />
    </div>
    <div class="cmp-yt-host" aria-hidden="true">
      <div id="cmpYouTubeFrame"></div>
    </div>
  `;

  root.appendChild(playerEl);

  const playBtn = document.getElementById('cmpPlayBtn');
  const muteBtn = document.getElementById('cmpMuteBtn');
  const volumeSlider = document.getElementById('cmpVolume');
  const titleEl = document.getElementById('cmpTitle');
  const statusEl = document.getElementById('cmpStatus');

  titleEl.textContent = MUSIC_CONFIG.title || 'Christmas Music';

  let isPlaying = false;
  let isMuted = false;
  let currentVolume = Math.max(0, Math.min(1, MUSIC_CONFIG.defaultVolume));
  let audioEl = null;
  let ytPlayer = null;
  let ytReady = false;
  let pendingPlay = false;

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

  // Prevent clicks inside player from launching fireworks on the canvas
  ['click', 'pointerdown', 'touchstart'].forEach((evt) => {
    playerEl.addEventListener(evt, (e) => e.stopPropagation());
  });

  // --- Mode 1: Direct HTML5 Audio (MP3 / OGG / WAV) ---
  function initAudioMode() {
    if (!MUSIC_CONFIG.audioUrl) {
      setStatus('No audio URL set', true);
      playBtn.disabled = true;
      return;
    }

    audioEl = new Audio();
    audioEl.src = MUSIC_CONFIG.audioUrl;
    audioEl.loop = Boolean(MUSIC_CONFIG.loop);
    audioEl.preload = 'none'; // Do not download or autoplay before user interaction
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
  function initYouTubeMode() {
    if (!MUSIC_CONFIG.youtubeVideoId) {
      setStatus('No YouTube ID set', true);
      playBtn.disabled = true;
      return;
    }

    setStatus('Tap play to load');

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
      tag.onerror = () => setStatus('YouTube API blocked', true);
      document.head.appendChild(tag);
    }
  }

  function createYouTubePlayer() {
    ytPlayer = new window.YT.Player('cmpYouTubeFrame', {
      height: '1',
      width: '1',
      videoId: MUSIC_CONFIG.youtubeVideoId,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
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
          if (pendingPlay) {
            pendingPlay = false;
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
          } else if (event.data === YTState.ENDED && !MUSIC_CONFIG.loop) {
            isPlaying = false;
            setStatus('Ended');
            updateButtons();
          }
        },
        onError: (event) => {
          isPlaying = false;
          const code = event && event.data;
          const msg =
            code === 101 || code === 150
              ? 'Video embedding disabled'
              : 'YouTube playback error';
          setStatus(msg, true);
          updateButtons();
        }
      }
    });
  }

  // --- Shared Controls ---
  function togglePlay() {
    if (MUSIC_CONFIG.type === 'youtube') {
      if (!ytReady) {
        pendingPlay = true;
        setStatus('Loading YouTube...');
        return;
      }
      if (isPlaying) {
        ytPlayer.pauseVideo();
      } else {
        setStatus('Starting...');
        ytPlayer.playVideo();
      }
      return;
    }

    // Audio mode
    if (!audioEl) return;
    if (isPlaying) {
      audioEl.pause();
    } else {
      setStatus('Loading...');
      audioEl.play().catch(() => {
        isPlaying = false;
        setStatus('Playback failed — check file', true);
        updateButtons();
      });
    }
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (MUSIC_CONFIG.type === 'youtube' && ytReady) {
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
    if (MUSIC_CONFIG.type === 'youtube' && ytReady) {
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

  if (MUSIC_CONFIG.type === 'youtube') {
    initYouTubeMode();
  } else {
    initAudioMode();
  }

  updateButtons();
})();