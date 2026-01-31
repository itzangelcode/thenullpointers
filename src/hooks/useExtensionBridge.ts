// Hook to interface with Chrome extension APIs
import { useState, useEffect, useCallback } from "react";

interface PendingAction {
  type: "decode" | "simplify" | "tone";
  text: string;
}

export function useExtensionBridge() {
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [isExtension, setIsExtension] = useState(false);

  useEffect(() => {
    // Check if running as Chrome extension
    const isInExtension = typeof chrome !== "undefined" && chrome.storage !== undefined;
    setIsExtension(isInExtension);

    if (!isInExtension) return;

    // Check for pending action from content script or context menu
    const checkPendingAction = async () => {
      try {
        const result = await chrome.storage.local.get("pendingAction");
        if (result.pendingAction) {
          setPendingAction(result.pendingAction as PendingAction);
          // Clear the pending action
          await chrome.storage.local.remove("pendingAction");
        }
      } catch (error) {
        console.error("Error reading pending action:", error);
      }
    };

    checkPendingAction();

    // Also try to get selected text from background script
    const getSelectedText = async () => {
      try {
        const response = await chrome.runtime.sendMessage({ type: "GET_SELECTED_TEXT" });
        if (response?.text) {
          setPendingAction({
            type: "decode",
            text: response.text
          });
        }
      } catch (error) {
        // Background script might not be ready yet
        console.log("Could not get selected text from background");
      }
    };

    getSelectedText();
  }, []);

  const clearPendingAction = useCallback(() => {
    setPendingAction(null);
    if (isExtension) {
      chrome.storage.local.remove("pendingAction");
      chrome.runtime.sendMessage({ type: "CLEAR_SELECTED_TEXT" });
    }
  }, [isExtension]);

  return {
    pendingAction,
    clearPendingAction,
    isExtension
  };
}
