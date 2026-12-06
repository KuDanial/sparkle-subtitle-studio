# Kinetic Subtitle Studio v1.2.0

Real-time speech-to-text kinetic captions for OBS Studio and TikTok Live Studio.
Malay-first recognition (English optional), animated word-by-word captions, draggable
position, presets, and a clean transparent overlay for browser sources.

## Run

```
node server.js
```

- Dashboard: http://localhost:3000/ (use **Microsoft Edge** or **Google Chrome**, not Brave)
- OBS Browser Source: http://localhost:3000/?overlay=true (1920x1080, or 1080x1920 for vertical)

No dependencies or build step. Keep the server and the dashboard tab running while streaming.

## Notes

- Speech recognition uses the browser's online speech service.
- Input sources: Microphone, Website/PC (tab or system audio), Mix.
- Laughter / "uhhh" detection is audio-based and experimental (microphone source only).
- Slang corrections (e.g. `kau orang=korang`) are editable in the Input Deck.
