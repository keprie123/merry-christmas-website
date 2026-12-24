# merry-christmas-website

An interactive Midnight Christmas greeting website built with HTML5, CSS3, and Vanilla JavaScript, hosted on GitHub Pages.

- **Live Website:** https://keprie123.github.io/merry-christmas-website/
- **Customization Editor:** https://keprie123.github.io/merry-christmas-website/customize.html
- **Repository:** https://github.com/keprie123/merry-christmas-website
- **Background Music (YouTube):** https://www.youtube.com/watch?v=KbwIVRqOylk

## Features
- **Modular Animation System:** 5 distinct Christmas animation styles powered by a shared canvas engine (`js/animations.js`) with live controls (`js/animation-settings.js`):
  1. **Magical Christmas Wonderland** *(default)*
  2. **Classic Winter Snowfall**
  3. **Twinkling Christmas Lights**
  4. **Christmas Sparkles & Magic**
  5. **Festive Christmas Celebration**
- **Two-Panel Customization Editor & Live Preview:** Desktop two-panel layout (stacked cleanly on mobile) with Theme & Animation Style first, preset cards, sliders, toggle switches, and color pickers updating the live preview immediately.
- **Shareable URL Personalization:** Personalize sender, recipient, greeting message, theme, animation style, and 3 individual gift messages via `URLSearchParams` — works on any device or browser without `localStorage` or a backend.
- **Direct Save & Share Redirect:** Clicking **Save & Share Christmas Greeting** on `customize.html` builds the personalized URL and redirects straight to it.
- **3 Surprise Gift Boxes:** Each gift box has its own animated lid-opening reveal, unique customizable message (`gift1`, `gift2`, `gift3`), and confetti burst.
- **Automatic Sender Signature:** Always generated from the sender's name (`With love, [Sender]`).
- **Floating Music Player:** Uses the official YouTube IFrame Player API (with optional HTML5 audio support).
- **Web Share API + Copy Link + WhatsApp:** Easily share the personalized greeting URL from the main page.
- **Clean Layout & Performance:** Tree positioning is synchronized with `.tree-space` so text never overlaps the tree on desktop or mobile. Respects `prefers-reduced-motion` and pauses automatically on hidden tabs.

## Project Structure
```text
merry-christmas-website/
├── assets/
├── css/
│   ├── style.css
│   ├── music-player.css
│   ├── animations.css
│   └── animation-controls.css
├── js/
│   ├── config.js
│   ├── animations.js
│   ├── animation-settings.js
│   ├── customize.js
│   ├── script.js
│   └── music-player.js
├── customize.html
├── index.html
└── README.md