# Hide Amazon & AliExpress on Slickdeals

Firefox and Chrome extension that hides Amazon and AliExpress deal cards on the Slickdeals front page. Each store has its own on/off toggle.

## What it does

- Hides deal cards whose store name starts with **Amazon** (case-insensitive), including Amazon Warehouse, Amazon Haul, Amazon Fresh, and similar variants
- Hides deal cards whose store name starts with **AliExpress** (case-insensitive), including "Ali Express"
- Works on the front page only: the deal grid and the recommendation carousel
- Uses `display: none` on the card wrapper so hidden deals collapse out of the grid
- Toolbar popup with a separate toggle for each store (default: both on)
- Shows a live count of hidden deals in the popup and on the toolbar badge

# Usage

1. Visit the [Slickdeals front page](https://slickdeals.net/)
2. Amazon and AliExpress deal cards are hidden automatically
3. Click the extension icon to toggle either store or view the hidden count

If you previously turned hiding off, both stores stay off until you turn one on. New installs hide both.

# Development

No build step. Edit the files and reload the extension in your browser.

## Files

- [`manifest.json`](manifest.json) — extension manifest (MV3)
- [`settings.js`](settings.js) — store matchers and per-store filter settings
- [`content.js`](content.js) — detects store names and hides cards
- [`content.css`](content.css) — hide rule (`.sda-hide-deal { display: none }`)
- [`background.js`](background.js) — toolbar badge updates
- [`popup.html`](popup.html) / [`popup.js`](popup.js) — toggles and count UI

## Install (Firefox)

1. Open `about:debugging` in Firefox
2. Click **This Firefox**
3. Click **Load Temporary Add-on…**
4. Select [`manifest.json`](manifest.json) from this folder

The add-on stays loaded until Firefox restarts.

## Install (Chrome)

Chrome MV3 requires a service worker background script. This repo keeps [`manifest.json`](manifest.json) on the Firefox `background.scripts` format, so use the Chrome manifest before loading:

```bash
cp manifest.chrome.json manifest.json
```

Then:

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this project folder

To switch back for Firefox:

```bash
cp manifest.firefox.json manifest.json
```

## Matching rules

- **Store name only** — deal titles mentioning Amazon or AliExpress from other stores are not hidden
- **Amazon-branded stores** — matches names starting with `Amazon` (regex: `/^amazon\b/i`)
- **AliExpress** — matches names starting with `AliExpress` or `Ali Express` (regex: `/^ali\s*express\b/i`)
- **Front page only** — search, category, and deal pages are left alone
- **No URL matching** — outbound links are not used for detection

# Publishing

Create the zip file with `npm run build`. Upload to the [Mozilla Add-ons](https://addons.mozilla.org/en-US/developers/addon/870fd038c7b74ce3a9e0/versions/submit/) site.

Download the .xpi file from the [versions page](https://addons.mozilla.org/en-US/developers/addon/870fd038c7b74ce3a9e0/versions).