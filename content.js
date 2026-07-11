const ENABLED_KEY = 'catExtensionEnabled';
const PROCESSED_ATTR = 'data-cat-replaced';
const API_URL = 'https://api.thecatapi.com/v1/images/search';
const FALLBACK_API_URL = 'https://cataas.com/cat';
const MIN_SIZE = 32;

let enabled = true;
let replaceCount = 0;

async function fetchRandomCat() {
  const url = new URL(API_URL);
  url.searchParams.set('mime_types', 'jpg,png');
  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`TheCatAPI responded with ${response.status}`);
  }
  const data = await response.json();
  if (!Array.isArray(data) || !data[0]?.url) {
    throw new Error('Unexpected API response shape');
  }
  return data[0].url;
}

async function fetchFallbackCat() {
  const response = await fetch(`${FALLBACK_API_URL}?${Date.now()}`);
  if (!response.ok) {
    throw new Error(`Cataas responded with ${response.status}`);
  }
  return response.url;
}

async function getCatImageUrl() {
  try {
    return await fetchRandomCat();
  } catch (err) {
    console.warn('Primary cat API failed, falling back to cataas:', err);
    return await fetchFallbackCat();
  }
}

function shouldSkip(img) {
  if (img.hasAttribute(PROCESSED_ATTR)) return true;
  if (img.naturalWidth < MIN_SIZE || img.naturalHeight < MIN_SIZE) return true;
  if (img.width < MIN_SIZE || img.height < MIN_SIZE) return true;
  return false;
}

async function replaceImage(img) {
  if (!enabled) return;
  if (shouldSkip(img)) return;

  const originalSrc = img.currentSrc || img.src;
  const originalWidth = img.width;
  const originalHeight = img.height;
  const originalObjectFit = img.style.objectFit;

  try {
    const catUrl = await getCatImageUrl();
    img.setAttribute(PROCESSED_ATTR, 'true');
    img.src = catUrl;

    if (originalWidth > 0) img.width = originalWidth;
    if (originalHeight > 0) img.height = originalHeight;
    if (originalObjectFit) img.style.objectFit = originalObjectFit;

    replaceCount++;
    updateBadge();
    console.log('Replaced image with cat:', catUrl);
  } catch (err) {
    console.error('Failed to replace image, keeping original:', err);
  }
}

function replaceAllImages() {
  replaceCount = 0;
  const images = Array.from(document.querySelectorAll('img'));
  images.forEach(replaceImage);
}

function updateBadge() {
  if (chrome.runtime?.id) {
    chrome.runtime.sendMessage({
      type: 'UPDATE_BADGE',
      count: replaceCount
    }).catch(() => {});
  }
}

function observeNewImages() {
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeName === 'IMG') {
            replaceImage(node);
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            const images = node.querySelectorAll('img');
            images.forEach(replaceImage);
          }
        });
      } else if (mutation.type === 'attributes' && mutation.target.nodeName === 'IMG') {
        replaceImage(mutation.target);
      }
    }
  });

  observer.observe(document.documentElement || document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['src']
  });
}

async function loadEnabledState() {
  try {
    if (chrome?.storage?.sync) {
      const result = await chrome.storage.sync.get(ENABLED_KEY);
      enabled = result[ENABLED_KEY] !== false;
    }
  } catch (err) {
    console.warn('Could not load enabled state, defaulting to enabled:', err);
  }
}

async function init() {
  await loadEnabledState();
  if (!enabled) return;
  replaceAllImages();
  observeNewImages();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'TOGGLE') {
    enabled = message.enabled;
    if (enabled) {
      replaceAllImages();
    }
  } else if (message.type === 'REPLACE_AGAIN') {
    enabled = true;
    replaceAllImages();
  }
});
