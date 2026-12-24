# merry-christmas-website

An interactive Midnight Christmas greeting website built with HTML5, CSS3, and Vanilla JavaScript, hosted on GitHub Pages.

- **Live Website:** https://keprie123.github.io/merry-christmas-website/
- **Repository:** https://github.com/keprie123/merry-christmas-website
- **Background Music (YouTube):** https://www.youtube.com/watch?v=KbwIVRqOylk

## Features
- **Shareable URL Personalization:** Personalize sender, recipient, greeting message, theme, animation style, and 3 individual gift messages via `URLSearchParams` — works on any device or browser without `localStorage` or a backend.
- **Direct Save & Share Redirect:** `customize.html` builds the personalized URL and redirects straight to it.
- **3 Surprise Gift Boxes:** Each gift box has its own animated lid-opening reveal, unique customizable message (`gift1`, `gift2`, `gift3`), and confetti burst.
- **7 Canvas Animation Styles & 4 Themes:** Classic Christmas Tree, Magical Snowfall, Santa's Arrival, Christmas Lights, Gift Reveal, Snow Globe, and Golden Christmas.
- **Automatic Sender Signature:** Always generated from the sender's name (`With love, [Sender]`).
- **Collapsible Floating Music Player (Bottom-Right):** Uses the official YouTube IFrame Player API (with optional HTML5 audio support).
- **Web Share API + Copy Link Fallback:** Easily share the personalized greeting URL from the main page.

## Example Personalized URL
```text
[https://keprie123.github.io/merry-christmas-website/index.html?from=Alex&to=John&message=Merry%20Christmas%20John!&style=magical-snowfall&gift1=Stay%20happy&gift2=Keep%20smiling&gift3=Best%20wishes](https://keprie123.github.io/merry-christmas-website/index.html?from=Alex&to=John&message=Merry%20Christmas%20John!&style=magical-snowfall&gift1=Stay%20happy&gift2=Keep%20smiling&gift3=Best%20wishes)