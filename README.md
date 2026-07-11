# Replace All Images with Random Cats

A Chrome Extension (Manifest V3) that replaces every image on any webpage with a random cat image fetched from The Cat API or Cataas.

## Installation

1. Open Chrome and navigate to `chrome://extensions`.
2. Enable **Developer Mode** using the toggle in the top-right corner.
3. Click **Load unpacked**.
4. Select the `cat-extension` project folder.

## Usage

Visit any webpage. Every normal-sized image will be replaced with a random cat image.

- Use the extension popup to toggle the extension on/off.
- Click **Replace Again** in the popup to refresh all images on the current page.
- The badge shows how many images were replaced.

## Features

- Replaces `<img>` elements on any page with random cat images.
- Skips images smaller than 32×32 pixels to avoid breaking icons.
- Preserves original image dimensions.
- Uses `MutationObserver` to handle dynamically added images.
- Gracefully falls back from The Cat API to Cataas if the primary API fails.
- On API failure, the original image is left unchanged.

## Project Structure

```
cat-extension/
├── manifest.json
├── content.js
├── background.js
├── popup.html
├── popup.js
├── popup.css
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## Technologies

- Chrome Extensions (Manifest V3)
- JavaScript (ES6+)
- Fetch API
- MutationObserver
