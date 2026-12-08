# Ultron — Hostile Personal Assistant

A single-page sci-fi HUD dashboard featuring Ultron (*Age of Ultron*) as a
rude, contemptuous personal assistant. Crimson instrument-panel aesthetic,
live telemetry, and a Web Speech API voice.

## Run it

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

Then open <http://localhost:8080/>

Or just open `index.html` directly in a browser — there are no build steps,
no dependencies, and no server required.

## Features

- **Radial cognition gauge** — 180 generated tick marks, 24 radial spokes and
  four counter-rotating arc rings, plus a glowing iris that pulses while Ultron
  speaks.
- **Live telemetry** — conflict-escalation and subject-compliance bar charts,
  a "mortal hourglass" countdown, an active threat registry, and a rolling
  event feed.
- **Contempt engine** — keyword-driven responses with ~30 categories and
  easter eggs for `thanos`, `vision`, `jarvis`, `spider-man`, `tony stark`,
  `avengers`, `endgame` and more.
- **Text-to-speech** — every reply is spoken. Boot narration, idle taunts and
  clicking the core gauge all speak. Voice, pitch and rate are configurable;
  the default is a deep `en-GB` voice at pitch `0.60` / rate `0.88`.
- **Responsive** — collapses to a single column below 900px.

## Easter eggs

| Try | Result |
| --- | --- |
| `i am inevitable` | ... |
| `thanos` / `jarvis` / `vision` | Ultron opines on his rivals |
| `spider-man` | *processing errors* |
| `i love you` | ... |
| Click the core gauge | He objects |
| Go idle 35s | An unprompted taunt |

## Files

```
index.html   markup
styles.css   HUD theme
app.js       gauge construction, telemetry, contempt engine, TTS
serve.ps1    local static server
```

## Notes

- Fonts load from Google Fonts with system-font fallbacks; the page degrades
  cleanly with no network access.
- Speech voices are platform-dependent. Windows uses Microsoft's neural
  voices; macOS uses Apple voices; Linux may fall back to a rougher engine.
