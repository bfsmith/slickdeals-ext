const HIDE_CLASS = "sda-hide-deal";

const CARD_SELECTORS = [
  "li.frontpageGrid__feedItem",
  "div.frontpageRecommendationCarousel__feedItem",
].join(", ");

const STORE_SELECTORS = [".dealCardGridV2__store", ".bigDealTileGrid__store"];

let filters = normalizeFilters();
let hiddenCount = 0;
let scanScheduled = false;

function getStoreName(card) {
  for (const selector of STORE_SELECTORS) {
    const storeEl = card.querySelector(selector);
    if (!storeEl) {
      continue;
    }

    const contentAttr = storeEl.getAttribute("content");
    const name = (contentAttr || storeEl.textContent || "").trim();
    if (name) {
      return name;
    }
  }

  return null;
}

function applyFilter() {
  hiddenCount = 0;

  for (const card of document.querySelectorAll(CARD_SELECTORS)) {
    const storeId = matchingStoreId(getStoreName(card));
    const shouldHide = Boolean(storeId && filters[storeId]);

    card.classList.toggle(HIDE_CLASS, shouldHide);
    if (shouldHide) {
      hiddenCount += 1;
    }
  }

  chrome.runtime.sendMessage({
    type: "hiddenCount",
    count: hiddenCount,
    enabled: filtersActive(filters),
  });
}

function scheduleScan() {
  if (scanScheduled) {
    return;
  }

  scanScheduled = true;
  requestAnimationFrame(() => {
    scanScheduled = false;
    applyFilter();
  });
}

function startObserver() {
  const observer = new MutationObserver(() => {
    scheduleScan();
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}

function loadFilters(stored) {
  filters = normalizeFilters(stored);
  applyFilter();
}

chrome.storage.local.get({ filters: null, enabled: null }, (stored) => {
  loadFilters(stored);
  startObserver();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local" || !changes.filters) {
    return;
  }

  loadFilters({ filters: changes.filters.newValue });
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type !== "getCount") {
    return false;
  }

  chrome.storage.local.get({ filters: null, enabled: null }, (stored) => {
    loadFilters(stored);
    sendResponse({
      count: hiddenCount,
      enabled: filtersActive(filters),
    });
  });

  return true;
});
