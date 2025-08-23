// static/js/demo.js
// Minimal interactive demo: DnD between columns, quick add, filters, reset.
// Data lives in localStorage under 'todo_demo_v1'.

const STORAGE_KEY = 'todo_demo_v1';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const state = {
  tasks: [],
  filter: 'all'
};

const seed = [
  { id: 1, text: 'Review pull requests', col: 'today', priority: 'High',   done: false },
  { id: 2, text: 'Write spec for onboarding', col: 'today', priority: 'Medium', done: false },
  { id: 3, text: 'Refactor auth service', col: 'upcoming', priority: 'Low', done: false },
  { id: 4, text: 'Prepare demo slides', col: 'upcoming', priority: '', done: false },
  { id: 5, text: 'Fix logout 405', col: 'done', priority: 'Done', done: true },
];

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    state.tasks = raw ? JSON.parse(raw) : seed;
  } catch {
    state.tasks = seed;
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}

function uid() {
  return Math.max(0, ...state.tasks.map(t => t.id)) + 1;
}

function render() {
  const cols = {
    today:   $('#col-today'),
    upcoming:$('#col-upcoming'),
    done:    $('#col-done')
  };
  Object.values(cols).forEach(ul => ul.innerHTML = '');

  const visible = state.tasks.filter(t => {
    return state.filter === 'all' ? true : t.col === state.filter;
  });

  visible.forEach(t => {
    const li = document.createElement('li');
    li.className = 'item' + (t.done ? ' done' : '');
    li.setAttribute('data-id', t.id);
    li.setAttribute('draggable', 'true');
    li.innerHTML = `
      <input type="checkbox" ${t.done ? 'checked' : ''}>
      <span>${t.text}</span>
      <small class="tag ${t.col==='upcoming'?'neutral':(t.col==='done'?'success':'')}">${t.priority || (t.done?'Done':'—')}</small>
    `;
    cols[t.col].appendChild(li);
  });

  // Wire DnD + checkbox after re-render
  wireDnD();
  wireCheckboxes();
}

function wireCheckboxes() {
  $$('.item input[type=checkbox]').forEach(cb => {
    cb.onchange = (e) => {
      const li = e.target.closest('.item');
      const id = Number(li.dataset.id);
      const t = state.tasks.find(x => x.id === id);
      if (!t) return;
      t.done = e.target.checked;
      t.col  = t.done ? 'done' : 'today';
      save(); render();
    };
  });
}

function wireDnD() {
  $$('.item').forEach(el => {
    el.addEventListener('dragstart', () => el.classList.add('dragging'), false);
    el.addEventListener('dragend', () => el.classList.remove('dragging'), false);
  });

  $$('.col').forEach(col => {
    col.addEventListener('dragover', (e) => {
      e.preventDefault();
      col.setAttribute('aria-dropeffect','move');
    }, false);
    col.addEventListener('dragleave', () => col.setAttribute('aria-dropeffect','none'), false);
    col.addEventListener('drop', (e) => {
      e.preventDefault();
      col.setAttribute('aria-dropeffect','none');
      const dragging = $('.item.dragging');
      if (!dragging) return;
      const id = Number(dragging.dataset.id);
      const t = state.tasks.find(x => x.id === id);
      if (!t) return;
      t.col = col.dataset.col;
      t.done = (t.col === 'done');
      save(); render();
    }, false);
  });
}

function addTask(text) {
  const v = String(text || '').trim();
  if (!v) return;
  state.tasks.unshift({ id: uid(), text: v, col: 'today', priority: '', done: false });
  save(); render();
}

function resetDemo() {
  state.tasks = seed.map(t => ({...t}));
  save(); render();
}

function wireUI() {
  const inp = $('#qaInput');
  const btn = $('#qaBtn');
  btn.onclick = () => addTask(inp.value);
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') { addTask(inp.value); e.preventDefault(); }
  });

  // Filters
  $$('.filters .chip').forEach(ch => {
    ch.onclick = () => {
      $$('.filters .chip').forEach(c => c.setAttribute('aria-pressed','false'));
      ch.setAttribute('aria-pressed','true');
      state.filter = ch.dataset.filter;
      render();
    };
  });

  // Reset
  $('#resetDemo').onclick = resetDemo;

  // Keyboard reset
  window.addEventListener('keydown', e => {
    if (e.key.toLowerCase() === 'r') resetDemo();
  });
}

// Boot
load();
document.addEventListener('DOMContentLoaded', () => { wireUI(); render(); });
