const ENABLED_KEY = 'catExtensionEnabled';
const toggle = document.getElementById('toggle');
const status = document.getElementById('status');
const replaceAgain = document.getElementById('replaceAgain');

async function loadState() {
  try {
    const result = await chrome.storage.sync.get(ENABLED_KEY);
    const enabled = result[ENABLED_KEY] !== false;
    toggle.checked = enabled;
    status.textContent = enabled ? 'Enabled' : 'Disabled';
  } catch (err) {
    console.error('Failed to load state:', err);
  }
}

toggle.addEventListener('change', async () => {
  const enabled = toggle.checked;
  try {
    await chrome.storage.sync.set({ [ENABLED_KEY]: enabled });
    status.textContent = enabled ? 'Enabled' : 'Disabled';

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE', enabled }).catch(() => {});
    }
  } catch (err) {
    console.error('Failed to save state:', err);
  }
});

replaceAgain.addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      chrome.tabs.sendMessage(tab.id, { type: 'REPLACE_AGAIN' }).catch(() => {});
      window.close();
    }
  } catch (err) {
    console.error('Failed to trigger replace:', err);
  }
});

loadState();
