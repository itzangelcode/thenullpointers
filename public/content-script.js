// Content script for ContextLens - detects text selection

(function() {
  let floatingButton = null;
  let hideTimeout = null;

  // Create the floating button element
  function createFloatingButton() {
    const button = document.createElement("div");
    button.id = "contextlens-floating-btn";
    button.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
        <circle cx="12" cy="12" r="10"/>
        <circle cx="12" cy="12" r="4"/>
        <line x1="12" y1="2" x2="12" y2="6"/>
        <line x1="12" y1="18" x2="12" y2="22"/>
        <line x1="2" y1="12" x2="6" y2="12"/>
        <line x1="18" y1="12" x2="22" y2="12"/>
      </svg>
    `;
    button.title = "Analyze with ContextLens";
    document.body.appendChild(button);
    return button;
  }

  // Show the floating button near the selection
  function showFloatingButton(x, y, selectedText) {
    if (!floatingButton) {
      floatingButton = createFloatingButton();
    }

    // Clear any pending hide timeout
    if (hideTimeout) {
      clearTimeout(hideTimeout);
      hideTimeout = null;
    }

    // Position the button near the selection
    const buttonSize = 36;
    const padding = 8;
    
    // Keep button within viewport
    let left = Math.min(x + padding, window.innerWidth - buttonSize - padding);
    let top = Math.max(y - buttonSize - padding, padding);
    
    floatingButton.style.left = `${left}px`;
    floatingButton.style.top = `${top}px`;
    floatingButton.style.display = "flex";

    // Store the selected text
    floatingButton.dataset.selectedText = selectedText;
  }

  // Hide the floating button
  function hideFloatingButton() {
    if (floatingButton) {
      floatingButton.style.display = "none";
    }
  }

  // Handle text selection
  function handleSelectionChange() {
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();

    if (selectedText.length > 3) {
      // Get the position of the selection
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      
      showFloatingButton(
        rect.right + window.scrollX,
        rect.top + window.scrollY,
        selectedText
      );
    } else {
      // Delay hiding to allow clicking the button
      hideTimeout = setTimeout(() => {
        hideFloatingButton();
      }, 200);
    }
  }

  // Handle click on the floating button
  function handleFloatingButtonClick(e) {
    if (e.target.closest("#contextlens-floating-btn")) {
      e.preventDefault();
      e.stopPropagation();

      const selectedText = floatingButton.dataset.selectedText;
      
      if (selectedText) {
        // Send the selected text to the background script
        chrome.runtime.sendMessage({
          type: "TEXT_SELECTED",
          text: selectedText
        });

        // Store in local storage for the popup to read
        chrome.storage.local.set({
          pendingAction: {
            type: "decode",
            text: selectedText
          }
        });

        // Hide the button
        hideFloatingButton();
      }
    }
  }

  // Initialize
  document.addEventListener("mouseup", () => {
    // Small delay to ensure selection is complete
    setTimeout(handleSelectionChange, 10);
  });

  document.addEventListener("click", handleFloatingButtonClick, true);

  // Hide button when clicking elsewhere
  document.addEventListener("mousedown", (e) => {
    if (!e.target.closest("#contextlens-floating-btn")) {
      hideTimeout = setTimeout(() => {
        hideFloatingButton();
      }, 100);
    }
  });

  // Hide on scroll
  window.addEventListener("scroll", () => {
    hideFloatingButton();
  }, { passive: true });
})();
