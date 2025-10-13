# 🔐 Note Taker Browser Extension

A simple browser extension that allows users to **add and manage encrypted notes per domain**.  
All notes are stored locally and remain available even after restarting the browser.

---

## 📥 Installation Guide

1. Clone or download this repository:

    ```bash
    git clone https://github.com/IceMenethil/Note-Taker-Browser-Extension

    ```

2. Open Chrome and navigate to:
   chrome://extensions/

3. Enable Developer mode (top right corner).

4. Click “Load unpacked” and select the secure-note-extension folder.

5. The extension icon will appear in the browser toolbar.
   After loading, a floating ➕ button will appear on any website, allowing you to quickly add a note.

    Encryption Approach

---

This project uses Base64 encoding to obfuscate note content before saving it to chrome.storage.local.

    * Notes are encrypted before saving.

    * Decryption happens only when displaying notes to the user.

    * Each domain has its own key — notes are stored isolated per website.

---

Project Structure
```
/secure-note-extension
├── manifest.json # Extension configuration (Manifest V3)
├── background.js # Service worker handling events
├── content.js # Floating button logic on the page
├── content.css # Styles for the floating button
├── popup.html # Extension popup interface
├── popup.js # Popup logic for notes
├── popup.css # Popup styling
├── utils.js # Encryption / decryption helpers
└── README.md
```
