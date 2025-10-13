// content.js
(function() {
  // guard: не додавати кнопку в фрейми
  if (window.top !== window) return;

  // створюємо FAB
  const fab = document.createElement('div');
  fab.className = 'secure-note-fab';
  fab.title = 'Add note for this site';
  fab.innerText = '+';
  document.body.appendChild(fab);

  fab.addEventListener('click', async (e) => {
    e.stopPropagation();
    // повідомити service worker, щоб той відкрив popup
    // також передамо домен поточної сторінки щоб popup відразу показав правильні нотатки
    const domain = window.location.hostname;
    chrome.runtime.sendMessage({ action: 'open_popup_for_domain', domain });
  });

  // --- (локальна копія невеликого санітизатора/утиліти) ---
  // Якщо треба місцеве модальне додавання (альтернатива), можна відкривати свій UI тут.
})();
