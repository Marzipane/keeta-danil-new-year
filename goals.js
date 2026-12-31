// New Year goals, kept in this browser's localStorage
const STORAGE_KEY = 'keeta-danil-new-year.goals';
const AUTHORS = ['Keeta', 'Danil'];
const MAX_LENGTH = 140, MAX_GOALS = 50;
const NOTES = {
  saved: 'บันทึกแล้ว',
  failed: 'บันทึกไม่ได้ เบราว์เซอร์นี้ไม่ให้เก็บข้อมูล',
  full: 'เป้าหมายเต็มแล้ว ลบบางข้อก่อนนะ',
};
const sheet = document.getElementById('goals'), form = document.getElementById('goalForm');
const list = document.getElementById('goalList'), note = document.getElementById('goalNote');

const isGoal = goal => AUTHORS.includes(goal?.author) && typeof goal.text === 'string' && goal.text.length <= MAX_LENGTH;
function loadGoals() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter(isGoal) : [];
  } catch {
    return []; // unreadable or blocked storage reads as an empty list; saving reports the failure
  }
}
function saveGoals(goals) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
    note.textContent = NOTES.saved;
  } catch {
    note.textContent = NOTES.failed;
  }
  showGoals();
}
function showGoals() {
  const goals = loadGoals();
  list.replaceChildren(...goals.map((goal, index) => {
    const row = document.createElement('li'), author = document.createElement('b'), text = document.createElement('span');
    const remove = document.createElement('button');
    author.textContent = goal.author;
    author.className = goal.author.toLowerCase();
    text.textContent = goal.text;
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `ลบเป้าหมาย ${goal.text}`);
    remove.onclick = () => saveGoals(loadGoals().filter((_, i) => i !== index));
    row.append(author, text, remove);
    return row;
  }));
  document.getElementById('noGoals').hidden = goals.length > 0;
}
form.onsubmit = event => {
  event.preventDefault();
  const text = form.elements.goal.value.trim().slice(0, MAX_LENGTH), goals = loadGoals();
  if (!text) return;
  if (goals.length >= MAX_GOALS) { note.textContent = NOTES.full; return; }
  saveGoals([...goals, {author: form.elements.author.value, text}]);
  if (note.textContent === NOTES.saved) form.elements.goal.value = '';
  list.lastElementChild?.scrollIntoView({block: 'nearest'});
};
document.getElementById('openGoals').onclick = () => { note.textContent = ''; showGoals(); sheet.showModal(); };
sheet.querySelector('.shut').onclick = () => sheet.close();
sheet.onclick = event => { if (event.target === sheet) sheet.close(); };
addEventListener('storage', event => { if (event.key === STORAGE_KEY) showGoals(); });
