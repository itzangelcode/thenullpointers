# ContextLens Chrome Extension

## Building the Extension

1. **Build the project:**
   ```bash
   npm run build
   ```

2. **Load in Chrome:**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (top right toggle)
   - Click "Load unpacked"
   - Select the `dist` folder from this project

## Features

- **Floating Button**: When you select text on any webpage, a floating ContextLens button appears
- **Context Menu**: Right-click selected text to access ContextLens features
- **Popup Interface**: Click the extension icon to open the full interface

## How It Works

1. **Select text** on any webpage
2. **Click the floating button** or use the right-click menu
3. **View the analysis** in the popup window

## Files Structure

- `public/manifest.json` - Chrome extension manifest
- `public/background.js` - Background service worker
- `public/content-script.js` - Content script for text selection
- `public/content-styles.css` - Styles for floating button
- `public/icons/` - Extension icons
