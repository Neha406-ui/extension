chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'UPDATE_BADGE') {
    const count = message.count;
    if (count > 0) {
      chrome.action.setBadgeText({ text: String(count), tabId: sender.tab?.id });
      chrome.action.setBadgeBackgroundColor({ color: '#FF7F50', tabId: sender.tab?.id });
    } else {
      chrome.action.setBadgeText({ text: '', tabId: sender.tab?.id });
    }
  }
  return false;
});
