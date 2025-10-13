importScripts('utils.js');

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg && msg.action === 'open_popup_for_domain') {
    // зберігаємо останній домен у storage або вому context для popup
    chrome.storage.local.set({ lastDomain: msg.domain }).then?.catch?.(()=>{});
    // Спробуємо відкрити popup (працює в MV3 service worker)
    if (chrome.action && chrome.action.openPopup) {
      chrome.action.openPopup().catch(err => {
        // відкриття popup може не дозволятися в деяких контекстах — тоді просто збережемо домен і popup при відкритті зчитає
        console.warn('openPopup failed', err);
      });
    }
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === 'getDomainFromBg') {
    chrome.storage.local.get('lastDomain').then(data => {
      sendResponse({ domain: data?.lastDomain || null });
    }).catch(()=>sendResponse({ domain: null }));
    return true;
  }
});
