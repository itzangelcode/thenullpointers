/// <reference types="chrome" />

// Type declarations for Chrome extension APIs
declare namespace chrome {
  namespace storage {
    interface StorageArea {
      get(keys: string | string[] | null): Promise<{ [key: string]: any }>;
      set(items: { [key: string]: any }): Promise<void>;
      remove(keys: string | string[]): Promise<void>;
    }
    const local: StorageArea;
  }
  
  namespace runtime {
    function sendMessage(message: any): Promise<any>;
    const onMessage: {
      addListener(callback: (message: any, sender: any, sendResponse: (response: any) => void) => boolean | void): void;
    };
  }
  
  namespace action {
    function openPopup(): Promise<void>;
  }
  
  namespace contextMenus {
    interface CreateProperties {
      id: string;
      parentId?: string;
      title: string;
      contexts: string[];
    }
    function create(properties: CreateProperties): void;
    const onClicked: {
      addListener(callback: (info: { menuItemId: string; selectionText?: string }, tab: any) => void): void;
    };
  }
}
