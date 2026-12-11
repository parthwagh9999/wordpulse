// WordPulse — Content Script Backfill Worker
async function backfillWordPulse() {
  try {
    const tabs = await chrome.tabs.query({ url: ["http://*/*", "https://*/*"] });
    for (const tab of tabs) {
      if (!tab.id) continue;
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content/selection_pill.js"]
      }).catch(() => {});
    }
  } catch {
    // Ignore restricted tab query errors
  }
}

chrome.runtime.onInstalled.addListener(() => {
  backfillWordPulse();
});

chrome.runtime.onStartup.addListener(() => {
  backfillWordPulse();
});
