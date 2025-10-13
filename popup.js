// popup.js
// Попередньо підключили utils.js так що encryptText / decryptText / domainKey доступні глобально
const domainEl = document.getElementById('domain');
const notesListEl = document.getElementById('notesList');
const addNoteBtn = document.getElementById('addNoteBtn');
const noteEditor = document.getElementById('noteEditor');
const noteText = document.getElementById('noteText');
const saveNote = document.getElementById('saveNote');
const cancelNote = document.getElementById('cancelNote');

let currentDomain = null;
let notes = []; // у вигляді [{id, ts, cipher}] where cipher = encryptText(text)

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}

async function init() {
  // Отримаємо домен — по черзі: 1) lastDomain у storage (якщо натиснули FAB) 2) або поточний активний таб
  const bgDomain = (await chrome.storage.local.get('lastDomain')).lastDomain;
  if (bgDomain) {
    currentDomain = bgDomain;
  } else {
    // fallback: зчитати з поточної вкладки
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    if (tab && tab.url) {
      try {
        const u = new URL(tab.url);
        currentDomain = u.hostname;
      } catch (e) {
        currentDomain = 'unknown';
      }
    }
  }
  domainEl.innerText = currentDomain || '—';
  await loadNotes();
  renderNotes();
}

async function loadNotes() {
  const key = domainKey(currentDomain || 'global');
  try {
    const result = await chrome.storage.local.get(key);
    const arr = result?.[key] || [];
    notes = arr; // [{id, ts, cipher}]
  } catch (e) {
    console.error('loadNotes', e);
    notes = [];
  }
}

function saveNotesToStorage() {
  const key = domainKey(currentDomain || 'global');
  const payload = {};
  payload[key] = notes;
  return chrome.storage.local.set(payload);
}

function renderNotes() {
  notesListEl.innerHTML = '';
  if (!notes.length) {
    notesListEl.innerHTML = '<div style="color:#6b7280; font-size:13px;">Немає нотаток для цього домену</div>';
    return;
  }
  for (const n of notes.slice().reverse()) {
    const card = document.createElement('div');
    card.className = 'note-card';

    const left = document.createElement('div');
    left.style.flex = '1';

    const meta = document.createElement('div');
    meta.className = 'note-meta';
    meta.innerText = new Date(n.ts).toLocaleString();

    const preview = document.createElement('div');
    preview.className = 'note-preview';
    const plain = decryptText(n.cipher) || '';
    preview.innerHTML = sanitizeForDisplay(formatPreview(plain, 160));

    left.appendChild(meta);
    left.appendChild(preview);

    const actions = document.createElement('div');
    actions.className = 'note-actions';

    const delBtn = document.createElement('button');
    delBtn.className = 'btn';
    delBtn.title = 'Видалити';
    delBtn.innerText = '🗑';
    delBtn.addEventListener('click', async () => {
      if (!confirm('Ви дійсно хочете видалити нотатку?')) return;
      notes = notes.filter(x => x.id !== n.id);
      await saveNotesToStorage();
      renderNotes();
    });

    // (опціонально) кнопка "Редагувати": дешифруємо, відкриваємо редактор, замінюємо нотатку при збереженні
    const editBtn = document.createElement('button');
    editBtn.className = 'btn';
    editBtn.title = 'Редагувати';
    editBtn.innerText = '✏️';
    editBtn.addEventListener('click', () => {
      noteEditor.classList.remove('hidden');
      noteText.value = decryptText(n.cipher) || '';
      saveNote.dataset.editId = n.id;
    });

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    card.appendChild(left);
    card.appendChild(actions);

    notesListEl.appendChild(card);
  }
}

// show editor
addNoteBtn.addEventListener('click', () => {
  noteEditor.classList.toggle('hidden');
  noteText.value = '';
  delete saveNote.dataset.editId;
});

// cancel
cancelNote.addEventListener('click', () => {
  noteEditor.classList.add('hidden');
  noteText.value = '';
  delete saveNote.dataset.editId;
});

// save new / edit existing
saveNote.addEventListener('click', async () => {
  const text = noteText.value.trim();
  if (!text) {
    alert('Нотатка порожня');
    return;
  }
  const cipher = encryptText(text);
  const ts = nowISO();
  const editId = saveNote.dataset.editId;
  if (editId) {
    const idx = notes.findIndex(n => n.id === editId);
    if (idx >= 0) {
      notes[idx].cipher = cipher;
      notes[idx].ts = ts;
    }
  } else {
    notes.push({ id: uid(), ts, cipher });
  }
  await saveNotesToStorage();
  noteEditor.classList.add('hidden');
  noteText.value = '';
  renderNotes();
});

// Ініціалізація
init();
