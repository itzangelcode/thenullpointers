// Background service worker for ContextLens extension

// Store selected text from content scripts
let selectedText = "";

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "TEXT_SELECTED") {
    selectedText = message.text;
    sendResponse({ success: true });
  } else if (message.type === "GET_SELECTED_TEXT") {
    sendResponse({ text: selectedText });
    // Clear after retrieval
    selectedText = "";
  } else if (message.type === "CLEAR_SELECTED_TEXT") {
    selectedText = "";
    sendResponse({ success: true });
  }
  return true; // Keep message channel open for async response
});

// Create context menu items on installation
chrome.runtime.onInstalled.addListener(() => {
  // Create parent menu
  chrome.contextMenus.create({
    id: "contextlens",
    title: "ContextLens",
    contexts: ["selection"]
  });

  // Create sub-menu items
  chrome.contextMenus.create({
    id: "decode",
    parentId: "contextlens",
    title: "🔍 Decode Context",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: "simplify",
    parentId: "contextlens",
    title: "📝 Simplify Text",
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: "tone",
    parentId: "contextlens",
    title: "💬 Craft Response",
    contexts: ["selection"]
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.selectionText) {
    selectedText = info.selectionText;
    
    // Store the action type
    chrome.storage.local.set({
      pendingAction: {
        type: info.menuItemId,
        text: info.selectionText
      }
    });

    // Open the popup
    chrome.action.openPopup();
  }
});
