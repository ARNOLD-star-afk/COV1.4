/* Landing interactions: greeting, pills, demo board with DnD + counters + tilt */
(() => {
  const storageKey = "todo_demo_v3";
  const $ = (s, d=document) => d.querySelector(s);
  const $$ = (s, d=document) => [...d.querySelectorAll(s)];

  // Greeting
  try {
    const h = new Date().getHours();
    $("#greeting").textContent = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  } catch(e){}

  // Pill panels
  const pills = $$("#pillbar .pill");
  const panels = $$("#panels .panel");
  pills.forEach(btn=>{
    btn.addEventListener("click", () => {
      pills.forEach(b => b.classList.toggle("active", b===btn));
      panels.forEach(p => p.classList.toggle("show", p.id === btn.dataset.panel));
      pills.forEach(b => b.setAttribute("aria-selected", b===btn ? "true" : "false"));
    });
  });

  // Demo data
  const defaults = [
    {id:"t1", title:"Review pull requests", status:"today", priority:"high"},
    {id:"t2", title:"Write spec for onboarding", status:"today", priority:"medium"},
    {id:"t3", title:"Refactor auth service", status:"upcoming", priority:"low"},
    {id:"t4", title:"Prepare demo slides", status:"upcoming", priority:"medium"},
    {id:"t5", title:"Fix logout 405", status:"done", priority:"medium"},
  ];
  let tasks = load() || defaults.slice();

  function load(){
    try{
      const raw = localStorage.getItem(storageKey);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) && parsed.length ? parsed : null;
    }catch(e){ return null; }
  }
  function save(){ localStorage.setItem(storageKey, JSON.stringify(tasks)); }

  // Elements
  const mount = {
    today: $("#list-today"),
    upcoming: $("#list-upcoming"),
    done: $("#list-done")
  };
  const counts = {
    today: $('[data-for="today"]'),
    upcoming: $('[data-for="upcoming"]'),
    done: $('[data-for="done"]'),
  };

  // Render
  function render(){
    Object.values(mount).forEach(ul => ul.innerHTML = "");

    const tally = {today:0, upcoming:0, done:0};
    tasks.forEach(t => (tally[t.status]++, mount[t.status].appendChild(renderItem(t))));
    counts.today.textContent = tally.today;
    counts.upcoming.textContent = tally.upcoming;
    counts.done.textContent = tally.done;

    applyDnD();
  }
  function renderItem(task){
    const li = document.createElement("li");
    li.className = "item" + (task.status==="done" ? " done" : "");
    li.draggable = true;
    li.dataset.id = task.id;
    li.innerHTML = `
      <input type="checkbox" ${task.status==="done" ? "checked" : ""} aria-label="Mark done">
      <span>${escapeHtml(task.title)}</span>
      <small class="badge ${task.status==='done'?'done':task.priority}">${task.status==='done'?'Done':cap(task.priority)}</small>
    `;
    li.querySelector("input").addEventListener("change", e => {
      const done = e.target.checked;
      task.status = done ? "done" : "today";
      save(); render();
    });
    return li;
  }
  const cap = s => s[0].toUpperCase()+s.slice(1);
  function escapeHtml(s){ return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function id() {
    if (crypto?.randomUUID) return crypto.randomUUID();
    return "t-" + Math.random().toString(36).slice(2,10);
  }

  // Add / reset
  $("#quickAdd")?.addEventListener("submit", e => {
    e.preventDefault();
    const input = $("#newTitle");
    const title = (input.value||"").trim();
    if (!title) return;
    tasks.unshift({id:id(), title, status:"today", priority:"medium"});
    input.value=""; save(); render();
  });
  $("#resetDemo")?.addEventListener("click", () => { tasks = defaults.slice(); save(); render(); });
  document.addEventListener("keydown", (e) => { if (e.key.toLowerCase()==="r"){ tasks = defaults.slice(); save(); render(); } });

  // Drag & Drop
  function applyDnD(){
    $$(".item").forEach(item => {
      item.addEventListener("dragstart", () => item.classList.add("dragging"));
      item.addEventListener("dragend", () => item.classList.remove("dragging"));
    });
    $$(".col").forEach(col => {
      col.addEventListener("dragover", e => { e.preventDefault(); col.classList.add("dragover"); });
      col.addEventListener("dragleave", () => col.classList.remove("dragover"));
      col.addEventListener("drop", () => {
        col.classList.remove("dragover");
        const dragging = $(".item.dragging");
        if (!dragging) return;
        const t = tasks.find(x => x.id === dragging.dataset.id);
        if (!t) return;
        t.status = col.dataset.status;
        save(); render();
      });
    });
  }

  // Subtle 3D tilt on demo card
  (() => {
    const card = $(".tilt");
    if (!card) return;
    let rect;
    const calc = (x,y) => {
      const dx = (x - (rect.left + rect.width/2)) / (rect.width/2);
      const dy = (y - (rect.top + rect.height/2)) / (rect.height/2);
      const rx = (dy * -6).toFixed(2);
      const ry = (dx *  8).toFixed(2);
      return `rotateX(${rx}deg) rotateY(${ry}deg)`;
    };
    const onMove = (e) => { rect ||= card.getBoundingClientRect(); card.style.transform = calc(e.clientX, e.clientY); };
    const onLeave = () => { card.style.transform = "rotateX(0) rotateY(0)"; rect = null; };
    card.addEventListener("mousemove", onMove);
    card.addEventListener("mouseleave", onLeave);
  })();

  // First paint
  render();
})();
