const amazonToggle = document.getElementById("amazon-toggle");
const aliexpressToggle = document.getElementById("aliexpress-toggle");
const countMessage = document.getElementById("count-message");
const statusMessage = document.getElementById("status-message");

const TOGGLES = [
  { id: "amazon", input: amazonToggle },
  { id: "aliexpress", input: aliexpressToggle },
];

function formatCount(count) {
  if (count === 1) {
    return "1 deal hidden on this page";
  }

  return `${count} deals hidden on this page`;
}

function renderCount(count, enabled) {
  if (!enabled) {
    countMessage.textContent = "Deal hiding is off";
    return;
  }

  if (count === 0) {
    countMessage.textContent = "No deals hidden on this page";
    return;
  }

  countMessage.textContent = formatCount(count);
}

function renderToggles(filters) {
  for (const toggle of TOGGLES) {
    toggle.input.checked = filters[toggle.id];
  }
}

async function readFilters() {
  const stored = await chrome.storage.local.get({ filters: null, enabled: null });
  return normalizeFilters(stored);
}

async function refreshCount() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    statusMessage.textContent = "No active tab found.";
    countMessage.textContent = "";
    return;
  }

  try {
    const response = await chrome.tabs.sendMessage(tab.id, { type: "getCount" });
    renderCount(response.count, response.enabled);
    statusMessage.textContent = "";
  } catch {
    countMessage.textContent = "";
    statusMessage.textContent = "Open the Slickdeals front page to see the hidden count.";
  }
}

async function init() {
  renderToggles(await readFilters());
  await refreshCount();
}

for (const toggle of TOGGLES) {
  toggle.input.addEventListener("change", async () => {
    const filters = await readFilters();
    filters[toggle.id] = toggle.input.checked;
    await chrome.storage.local.set({ filters });
    await chrome.storage.local.remove("enabled");
    await refreshCount();
  });
}

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local" || !changes.filters) {
    return;
  }

  renderToggles(normalizeFilters({ filters: changes.filters.newValue }));
  refreshCount();
});

init();
