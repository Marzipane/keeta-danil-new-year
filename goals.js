// New Year goals: one free-text note with an optional name, saved in this browser as you type
const NOTE_KEY = 'keeta-danil-new-year.note';
const LIST_KEY = 'keeta-danil-new-year.goals'; // the first version kept a list; its goals are carried into the note
const STATUS = {saved: 'บันทึกแล้ว', failed: 'บันทึกไม่ได้ เบราว์เซอร์นี้ไม่ให้เก็บข้อมูล'};
const sheet = document.getElementById('goals'), page = document.getElementById('goalText');
const signature = document.getElementById('goalName'), status = document.getElementById('goalStatus');

function readStored(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    return {}; // unreadable or blocked storage opens as an empty note; saving reports the failure
  }
}
const asText = value => typeof value === 'string' ? value : '';
function showNote() {
  const note = readStored(NOTE_KEY), earlier = readStored(LIST_KEY);
  const earlierGoals = Array.isArray(earlier) ? earlier.map(goal => asText(goal?.text)).filter(Boolean).join('\n') : '';
  page.value = asText(note.text ?? earlierGoals).slice(0, page.maxLength);
  signature.value = asText(note.name).slice(0, signature.maxLength);
}
function saveNote() {
  try {
    localStorage.setItem(NOTE_KEY, JSON.stringify({text: page.value, name: signature.value.trim()}));
    status.textContent = STATUS.saved;
  } catch {
    status.textContent = STATUS.failed;
  }
}
page.oninput = saveNote;
signature.oninput = saveNote;
document.getElementById('openGoals').onclick = () => {
  status.textContent = '';
  showNote();
  sheet.showModal();
  page.focus();
};
sheet.querySelector('.shut').onclick = () => sheet.close();
sheet.onclick = event => { if (event.target === sheet) sheet.close(); };
addEventListener('storage', event => { if (event.key === NOTE_KEY) showNote(); });
