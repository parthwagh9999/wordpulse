# WordPulse — Live Selection Word, Limit & Read-Time Counter

> Highlight any text—or click the icon—for instant word count, character count, reading/speaking time, top keywords, and social limits.

**Manifest V3 (`v1.1.0`)** · Local-First · Zero Login · Zero Tracking

![WordPulse Preview](docs/preview.png)

## What It Can Do (Screenshots)

| 1. Selection & Page Counter | 2. Platform Limit Pills |
| :---: | :---: |
| ![1. Selection & Page Counter](docs/01-overview.png)<br>_Instant word, character, sentence, paragraph, and reading-time count._ | ![2. Platform Limit Pills](docs/02-action.png)<br>_Real-time X, LinkedIn, SEO Meta, and Title character budget indicators._ |

| 3. Top Keywords & Density | 4. Scratchpad & Reset All |
| :---: | :---: |
| ![3. Top Keywords & Density](docs/03-controls.png)<br>_Analyzes readability grade and repeated keyword frequencies._ | ![4. Scratchpad & Reset All](docs/04-result.png)<br>_Clear draft metrics cleanly or re-scan active page selection._ |

## Overview
Instant word count, readability grade, platform character progress bars, reading/speaking time, and Unicode keyword density. Built using `Toolbar Action Popup, Content Script Page Integration, Background Service Worker` with `chrome.storage.local` persistence and zero external dependencies.

## Features
- Floating Shadow DOM selection pill (words, chars, configurable WPM read time, works inside `<input>` & `<textarea>` with keyboard or mouse selections)
- Full-page article analyzer & locally persisted live scratchpad counter
- Readability grade, sentence/paragraph/unique-word metrics, and no-space character count
- Platform character-limit progress bars (X 280, LinkedIn 210, Bluesky 300, Threads 500)
- Unicode-safe Keyword Density Radar via native `Intl.Segmenter` & `\p{L}` matching

## Reset & Data Controls
Dedicated recovery and reset actions are built into the UI so you can clear state cleanly at any point:

- `Clear`
- `Reset Settings & Clear Scratchpad`

## Permissions & Privacy
**Permissions declared in `manifest.json`:** `activeTab, scripting, storage, tabs`

- **`activeTab`**: Grants temporary access to the currently active tab solely upon explicit toolbar or shortcut invocation.
- **`scripting`**: Injects local styles or reader/helper scripts into pages when requested.
- **`storage`**: Persists user preferences, rules, and local data inside `chrome.storage` without external servers.
- **`tabs`**: Reads/manages open browser tabs, URLs, or titles only when performing user-initiated tab actions.

- **Host access (`<all_urls>`)**: Used solely for local DOM integration without sending page data off-device.

All data stays inside your browser profile. See [PRIVACY.md](PRIVACY.md).

## Install Locally (Developer Mode)
1. Clone or download this repository:
   ```bash
   git clone https://github.com/parthwagh9999/wordpulse.git
   ```
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the cloned `wordpulse` folder.

## Project Structure
```text
wordpulse/
.gitignore
LICENSE.md
PRIVACY.md
README.md
background.js
manifest.json
content/
  selection_pill.js
docs/
  preview.png
  01-overview.png
  02-action.png
  03-controls.png
  04-result.png
icons/
  icon128.png
  icon16.png
  icon48.png
popup/
  popup.css
  popup.html
  popup.js
```

## License
Source-Available for **Personal, Non-Commercial Use Only**. See [LICENSE.md](LICENSE.md).
