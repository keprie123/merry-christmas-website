# merry-christmas-website

An interactive Midnight Christmas greeting website built with HTML5, CSS3, and Vanilla JavaScript, hosted on GitHub Pages.

- **Live Website:** https://keprie123.github.io/merry-christmas-website/
- **Background Music (YouTube):** https://www.youtube.com/watch?v=KbwIVRqOylk

## Features
- **3D Spiral Particle Christmas Tree:** Includes an intro shooting comet, twinkling stars, layered snowfall, glowing top star, and click-to-launch fireworks.
- **Three-Stage Interactive Experience:** **Welcome** → **Open Your Gift** → **Special Christmas Message** with line-by-line animated wishes and a Replay button.
- **Personalization Editor (Bottom-Left):** Compact floating pencil button that opens a glassmorphism customization popup where visitors can edit their name and Christmas message, preview changes, reset to default, and save locally in `localStorage`.
- **Collapsible Floating Music Player (Bottom-Right):** Uses the official YouTube IFrame Player API (with optional HTML5 audio support), play/pause, mute/unmute, volume slider, collapse/expand toggle, and graceful autoplay handling.
- **Sharing & Accessibility:** Copy Link and WhatsApp share controls, responsive mobile-friendly layout, keyboard navigation, and `prefers-reduced-motion` support.

## Customization
- **Default greeting, card message, signature & share text:** Edit `SITE_CONFIG` at the top of `js/script.js`.
- **Music source & YouTube video ID:** Edit `MUSIC_CONFIG` at the top of `js/music-player.js`.
- **Visitor personalization:** Click the floating ✏️ pencil icon in the bottom-left corner of the live website.

## Project Structure
```text
merry-christmas-website/
├── assets/
├── css/
│   ├── music-player.css
│   └── style.css
├── js/
│   ├── music-player.js
│   └── script.js
├── index.html
└── README.md