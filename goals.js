// Shared New Year notes: everyone holding the private link sees and edits the same list
const API = location.hostname === 'localhost' ? 'http://localhost:8791' : 'https://keeta-danil-notes.pages.dev';
const KEY_STORE = 'keeta-danil-new-year.key', DRAFT_STORE = 'keeta-danil-new-year.drafts';
const EARLIER_STORES = ['keeta-danil-new-year.note', 'keeta-danil-new-year.goals'];
const REFRESH_MS = 4000, TYPING_PAUSE_MS = 600, TIMEOUT_MS = 8000;
const byId = id => document.getElementById(id);
const sheet = byId('goals'), rows = byId('noteRows'), page = byId('noteText'), signature = byId('noteName'), status = byId('noteStatus');

function readStored(store) {
  try {
    return JSON.parse(localStorage.getItem(store)) ?? undefined;
  } catch {
    return undefined; // unreadable or blocked storage counts as nothing stored
  }
}
function keepStored(store, content) {
  try {
    localStorage.setItem(store, JSON.stringify(content));
  } catch {
    // private browsing may refuse storage; notes still reach the server while the page is open
  }
}
const linkKey = new URLSearchParams(location.hash.slice(1)).get('key');
if (linkKey) keepStored(KEY_STORE, linkKey);
const key = linkKey ?? readStored(KEY_STORE);

let notes = [], openId, pause, flushing = false;
const drafts = new Map(Object.entries(readStored(DRAFT_STORE) ?? {})); // edits the server has not confirmed yet
const deleted = new Set();
const keepDrafts = () => keepStored(DRAFT_STORE, Object.fromEntries(drafts));

// Goals written before the notes were shared become an ordinary note
function carryEarlierNotes() {
  for (const store of EARLIER_STORES) {
    const earlier = readStored(store);
    const text = Array.isArray(earlier) ? earlier.map(goal => goal?.text ?? '').join('\n') : earlier?.text ?? '';
    if (text.trim()) drafts.set(crypto.randomUUID(), {name: earlier.name ?? '', text});
    localStorage.removeItem(store);
  }
  keepDrafts();
}

function send(method, path, note) {
  return fetch(API + path, {
    method, keepalive: true, signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {Authorization: `Bearer ${key}`, ...(note && {'Content-Type': 'application/json'})},
    body: note && JSON.stringify(note),
  });
}
async function refresh() {
  if (!key || !sheet.open || document.hidden) return;
  try {
    const response = await send('GET', '/notes');
    if (!response.ok) throw new Error(`notes answered ${response.status}`);
    notes = (await response.json()).notes.filter(note => !deleted.has(note.id));
    byId('offline').hidden = true;
  } catch {
    byId('offline').hidden = false;
  }
  showRows();
}
async function flush() {
  if (!key || flushing || !drafts.size) return;
  flushing = true;
  try {
    for (const [id, draft] of [...drafts]) {
      const response = await send('PUT', `/notes/${id}`, draft);
      if (!response.ok) throw new Error(`save answered ${response.status}`);
      const saved = await response.json();
      if (drafts.get(id) === draft) drafts.delete(id);
      if (!deleted.has(id)) notes = [saved, ...notes.filter(note => note.id !== id)];
    }
    status.textContent = drafts.size ? 'กำลังบันทึก' : 'บันทึกแล้ว';
  } catch {
    status.textContent = 'ยังไม่ได้บันทึก กำลังลองใหม่';
  } finally {
    flushing = false;
    keepDrafts();
    showRows();
  }
}

const current = () => {
  const waiting = [...drafts].map(([id, draft]) => ({id, ...draft, updatedAt: Date.now()}));
  return [...waiting, ...notes.filter(note => !drafts.has(note.id))];
};
const when = new Intl.DateTimeFormat('th-TH', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
function showRows() {
  const shown = current();
  rows.replaceChildren(...shown.map(note => {
    const row = document.createElement('button'), title = document.createElement('b'), detail = document.createElement('span');
    const [first = '', ...rest] = note.text.split('\n').filter(line => line.trim());
    title.textContent = first || 'โน้ตใหม่';
    detail.textContent = [note.name, when.format(note.updatedAt), rest.join(' ')].filter(Boolean).join('  ');
    row.append(title, detail);
    row.onclick = () => openNote(note.id);
    return row;
  }));
  byId('noNotes').hidden = !key || shown.length > 0;
}
function openNote(id) {
  const note = current().find(candidate => candidate.id === id) ?? {text: '', name: ''};
  openId = id;
  page.value = note.text;
  signature.value = note.name;
  status.textContent = '';
  askDelete(false);
  byId('noteList').hidden = true;
  byId('noteEditor').hidden = false;
  if (!note.text) page.focus();
}
function closeNote() {
  if (!openId) return;
  if (!page.value.trim()) removeNote(openId);
  openId = undefined;
  clearTimeout(pause);
  flush();
  byId('noteEditor').hidden = true;
  byId('noteList').hidden = false;
  showRows();
}
function editNote() {
  drafts.set(openId, {name: signature.value.trim(), text: page.value});
  keepDrafts();
  status.textContent = 'กำลังบันทึก';
  clearTimeout(pause);
  pause = setTimeout(flush, TYPING_PAUSE_MS);
}
async function removeNote(id) {
  const known = notes.find(note => note.id === id);
  drafts.delete(id);
  keepDrafts();
  deleted.add(id);
  notes = notes.filter(note => note.id !== id);
  try {
    const response = await send('DELETE', `/notes/${id}`);
    if (!response.ok) throw new Error(`delete answered ${response.status}`);
  } catch {
    deleted.delete(id);
    if (known) notes = [known, ...notes];
    byId('offline').hidden = false;
    showRows();
  }
}
function askDelete(asking) {
  byId('deleteNote').textContent = asking ? 'ลบเลยไหม' : 'ลบ';
  byId('deleteNote').dataset.asking = asking;
}

page.oninput = editNote;
signature.oninput = editNote;
byId('newNote').onclick = () => openNote(crypto.randomUUID());
byId('backToNotes').onclick = closeNote;
byId('deleteNote').onclick = () => {
  if (byId('deleteNote').dataset.asking !== 'true') { askDelete(true); return; }
  page.value = '';
  closeNote();
};
byId('openGoals').onclick = () => { sheet.showModal(); showRows(); flush(); refresh(); };
byId('closeGoals').onclick = () => sheet.close();
sheet.onclose = closeNote;
sheet.onclick = event => { if (event.target === sheet) sheet.close(); };
addEventListener('pagehide', flush);
byId('newNote').hidden = !key;
byId('needLink').hidden = Boolean(key);
carryEarlierNotes();
setInterval(() => { flush(); refresh(); }, REFRESH_MS);
