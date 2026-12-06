<h1 align="center">Sparkle Subtitle Studio — Live Caption Overlay 🎙️</h1>

<p align="center">
  <img src="assets/logo.svg" alt="Sparkle Subtitle Studio logo" width="220">
</p>

<p align="center">
  <img src="assets/wordmark.svg" alt="Sparkle Subtitle Studio" width="640">
</p>

> **Sparkle Subtitle Studio** turns your speech into animated, word-by-word captions in real time, with a clean transparent overlay for **OBS Studio**. It is Malay-first, built for creators who talk in Bahasa Melayu and slang, with zero dependencies and no build step.

<p align="center">
  <img src="https://img.shields.io/badge/Version-1.3.0-22d3ee?style=flat-square" alt="Version 1.3.0">
  <img src="https://img.shields.io/badge/Node.js-%E2%89%A516-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 16+">
  <img src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="Vanilla JavaScript">
  <img src="https://img.shields.io/badge/Web%20Speech-API-4285F4?style=flat-square&logo=googlechrome&logoColor=white" alt="Web Speech API">
  <img src="https://img.shields.io/badge/OBS-Browser%20Source-302E31?style=flat-square&logo=obsstudio&logoColor=white" alt="OBS Browser Source">
  <img src="https://img.shields.io/badge/Language-Bahasa%20Melayu-a78bfa?style=flat-square" alt="Bahasa Melayu">
</p>

---

## ✨ Features

- **Seven entry animations with motion blur** — *Elastic Jelly*, *Elastic Bounce*, *Pop Scale*, *Slide Up*, *Whip Pan*, *Cinematic Push-in* and *3D Flip*. A Motion-blur slider adds directional blur that fades as each word settles.
- **Six 3D display styles** — *Chiseled Bevel 3D*, *Perspective Prism*, *Glossy Balloon Pop*, *3D Keycap Block*, *3D Cinematic Depth* and *Viral Depth Pop* (plus the four classic styles).
- **Dual subtitle** — Malay as the big main line, a live English (or Indonesian) translation underneath.
- **Malay-first recognition** — Bahasa Melayu by default, English on demand, so Malay is not mis-heard as English.
- **Slang & correction dictionary** — fix what the recogniser gets wrong, e.g. `kau orang=korang`, `taip taip=tap tap`.
- **Fillers & laughter** — shows `uhhh` / `eee`, and detects laughter as `HAHAHA` from the audio itself *(experimental, microphone only)*.
- **Three audio sources** — Microphone, **Website/PC** (YouTube, Discord, Google Meet) and **Mix**.
- **Draggable preview** — click or drag the caption anywhere, with centre snap guides and live `X / Y` readout.
- **Presets** — built-in styles, three quick slots and saved custom presets.
- **Clean overlay** — transparent background, synced live to the dashboard.
- **Extras** — optional Malay → English/Indonesian auto-translate, `.srt` recording, Low-RAM mode and a Safe-OBS mode.

## 🚀 Quick Start

Double-click **`start.bat`** (starts the server and opens the dashboard in Edge/Chrome). Or run `node server.js` yourself.

| What | URL |
| --- | --- |
| Dashboard | `http://localhost:3000/` |
| OBS overlay | `http://localhost:3000/overlay` |

1. Open the dashboard in **Microsoft Edge** or **Google Chrome** (not Brave — it blocks the speech service).
2. Press **START MIC** and allow the microphone.
3. Speak. Style the captions and drag them into position.

No `npm install` is needed. Keep the server and the dashboard tab running while you stream.

## 📺 OBS Setup

1. In OBS add a **Browser** source and paste the overlay link.
2. Set the size to **1920×1080** (or **1080×1920** for vertical streams). The background is transparent automatically.
3. Leave the dashboard open — it sends captions to the overlay through the local server, so it works even though OBS runs in a separate process.

## 🎧 Audio Sources

| Source | What it captions |
| --- | --- |
| **Microphone** | Your voice. Supports laughter / `uhhh` detection. |
| **Website/PC** | A browser tab or your whole PC's sound. In the share picker choose a tab or screen and tick **Also share audio**. |
| **Mix** | Microphone and desktop sound together. Use headphones to avoid the mic re-hearing the desktop. |

## 🛠️ Tech Stack

- HTML5 · CSS3 · vanilla JavaScript
- Browser **Web Speech API** for recognition
- **BroadcastChannel** + **Server-Sent Events** for live dashboard ↔ overlay sync
- A zero-dependency **Node.js** server

## 🧯 Troubleshooting

- **"Speech service unreachable"** — use Edge or Chrome. Brave disables the speech service.
- **Words appear late** — recognition happens in the browser's online service, so delay depends on your connection and the service, not your PC.
- **Rojak (Malay + English)** — the browser recogniser loads one language per session. Extend the correction dictionary for common English words, or switch the language button.

## 📁 Project Structure

```
├── index.html     # dashboard + overlay page
├── styles.css     # UI and caption styles
├── app.js         # recognition, captions, controls, sync
├── server.js      # static server + event relay (SSE)
├── start.bat      # one-click launcher (Windows)
├── icon.svg       # app / favicon
└── assets/        # README logo and wordmark
```
