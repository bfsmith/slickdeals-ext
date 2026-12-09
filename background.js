const BADGE_COLOR = "#FF9900";

if (typeof normalizeFilters !== "function" && typeof importScripts === "function") {
  importScripts("settings.js");
}

function isSlickdealsUrl(url) {
  if (!url) {
    return false;
  }

  try {
    const hostname = new URL(url).hostname;
    return hostname === "slickdeals.net" || hostname.endsWith(".slickdeals.net");
  } catch {
    return false;
  }
}

async function updateBadge(tabId, count, enabled) {
  if (!enabled || count <= 0) {
    await chrome.action.setBadgeText({ tabId, text: "" });
    return;
  }

  const text = count > 99 ? "99+" : String(count);
  await chrome.action.setBadgeText({ tabId, text });
  await chrome.action.setBadgeBackgroundColor({ tabId, color: BADGE_COLOR });
}

async function clearBadgeForTab(tabId) {
  await chrome.action.setBadgeText({ tabId, text: "" });
}

async function migrateFilters() {
  const stored = await chrome.storage.local.get(["filters", "enabled"]);
  const saved = stored.filters && typeof stored.filters === "object" ? stored.filters : {};
  const complete = typeof saved.amazon === "boolean" && typeof saved.aliexpress === "boolean";

  if (!complete) {
    await chrome.storage.local.set({ filters: normalizeFilters(stored) });
  }

  if (stored.enabled !== undefined) {
    await chrome.storage.local.remove("enabled");
  }
}

async function clearBadgesOnSlickdealsTabs() {
  const tabs = await chrome.tabs.query({
    url: ["https://slickdeals.net/*", "https://*.slickdeals.net/*"],
  });

  for (const tab of tabs) {
    if (tab.id !== undefined) {
      await clearBadgeForTab(tab.id);
    }
  }
}

migrateFilters();

chrome.runtime.onInstalled.addListener(() => {
  migrateFilters();
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message.type !== "hiddenCount" || !sender.tab?.id) {
    return;
  }

  updateBadge(sender.tab.id, message.count, message.enabled);
});

chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName !== "local" || !changes.filters) {
    return;
  }

  const filters = normalizeFilters({ filters: changes.filters.newValue });
  if (filtersActive(filters)) {
    return;
  }

  await clearBadgesOnSlickdealsTabs();
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete") {
    return;
  }

  if (!isSlickdealsUrl(tab.url)) {
    await clearBadgeForTab(tabId);
  }
});

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  const tab = await chrome.tabs.get(tabId);
  if (!isSlickdealsUrl(tab.url)) {
    await clearBadgeForTab(tabId);
  }
});
