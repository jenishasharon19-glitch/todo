/**
 * TaskFlow Pro — Complete Realtime To-Do App
 * Features: Add, Edit, Delete, Complete, Priority, Due Date,
 *           Search, Filter, View Switching, Projects Tab,
 *           Interactive Calendar Tab, LocalStorage Persistence.
 */

'use strict';

/* ============================================================
   CONSTANTS & STORAGE
   ============================================================ */
const STORAGE_KEY  = 'taskflow_pro_v5';
const PROJECT_KEY  = 'taskflow_projects_v5';

/* ============================================================
   STATE
   ============================================================ */
let tasks           = [];  // { id, text, priority, completed, isToday, dueDate, createdAt }
let projects        = [];  // { id, name, icon, description, tasks:[{id,text,completed}] }
let currentView     = 'all';
let currentFilter   = 'all';
let searchQuery     = '';
let editingTaskId   = null;
let calendarYear    = new Date().getFullYear();
let calendarMonth   = new Date().getMonth();
let selectedCalDate = toISODate(new Date()); // 'YYYY-MM-DD'
let activeProjectId = null;

/* ============================================================
   UTILITY
   ============================================================ */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function toISODate(d) {
  // Returns 'YYYY-MM-DD' for a Date object
  return d.toISOString().slice(0, 10);
}

function formatDisplayDate(isoStr) {
  if (!isoStr) return '';
  const [y, m, d] = isoStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getDueDateClass(isoStr) {
  if (!isoStr) return '';
  const today = toISODate(new Date());
  if (isoStr < today) return 'overdue';
  if (isoStr === today) return 'due-today';
  return '';
}

function getDueDateLabel(isoStr) {
  if (!isoStr) return '';
  const today = toISODate(new Date());
  if (isoStr === today) return '📅 Today';
  if (isoStr < today)  return `⚠️ Overdue · ${formatDisplayDate(isoStr)}`;
  return `📅 ${formatDisplayDate(isoStr)}`;
}

function escapeHTML(str) {
  return String(str).replace(/[&<>'"]/g, tag => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[tag]));
}

/* ============================================================
   PERSISTENCE
   ============================================================ */
function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  } catch { tasks = []; }

  try {
    const raw = localStorage.getItem(PROJECT_KEY);
    projects = raw ? JSON.parse(raw) : defaultProjects();
  } catch { projects = defaultProjects(); }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  localStorage.setItem(PROJECT_KEY, JSON.stringify(projects));
}

function defaultProjects() {
  return [
    { id: uid(), icon: '💼', name: 'Work & DevOps', description: 'Docker, Nginx config, CI/CD pipelines.', tasks: [] },
    { id: uid(), icon: '🎨', name: 'Web Design',    description: 'UI design system, responsive layouts.', tasks: [] },
    { id: uid(), icon: '🎓', name: 'Classroom Lab',  description: 'GitHub Actions, Docker Hub labs.', tasks: [] },
  ];
}

/* ============================================================
   DOM REFERENCES (grabbed lazily to avoid null on load)
   ============================================================ */
const el = id => document.getElementById(id);
const qs = s  => document.querySelector(s);
const qsAll = s => document.querySelectorAll(s);

/* ============================================================
   TASKS — CRUD
   ============================================================ */
function addTask(text, priority, dueDate) {
  const trimmed = text.trim();
  if (!trimmed) {
    showError('Please enter a task description.');
    return false;
  }
  clearError();

  tasks.unshift({
    id: uid(),
    text: trimmed,
    priority: priority || 'medium',
    completed: false,
    isToday: true,
    dueDate: dueDate || '',
    createdAt: new Date().toISOString()
  });

  saveData();
  renderDashboard();
  return true;
}

function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  saveData();
  renderDashboard();
  renderCalendar();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveData();
  renderDashboard();
  renderCalendar();
}

function saveEditedTask(id, text, priority, dueDate) {
  const trimmed = text.trim();
  if (!trimmed) return false;
  tasks = tasks.map(t => t.id === id
    ? { ...t, text: trimmed, priority, dueDate: dueDate || '' }
    : t
  );
  saveData();
  renderDashboard();
  renderCalendar();
  return true;
}

function clearAllTasks() {
  if (tasks.length === 0) return;
  if (!confirm('Delete ALL tasks? This cannot be undone.')) return;
  tasks = [];
  saveData();
  renderDashboard();
}

function clearCompletedTasks() {
  const done = tasks.filter(t => t.completed).length;
  if (done === 0) return;
  if (!confirm(`Remove ${done} completed task${done > 1 ? 's' : ''}?`)) return;
  tasks = tasks.filter(t => !t.completed);
  saveData();
  renderDashboard();
}

/* ============================================================
   FILTERING
   ============================================================ */
function getFilteredTasks() {
  return tasks.filter(t => {
    // Sidebar view
    if (currentView === 'today')     return t.isToday;
    if (currentView === 'important') return t.priority === 'high';
    if (currentView === 'completed') return t.completed;
    // 'all' — fall through

    // Status filter
    if (currentFilter === 'active'   && t.completed)  return false;
    if (currentFilter === 'completed' && !t.completed) return false;

    // Search
    if (searchQuery && !t.text.toLowerCase().includes(searchQuery.toLowerCase())) return false;

    return true;
  }).filter(t => {
    // When view is not 'all' the status filter still applies
    if (currentView !== 'all') {
      if (currentFilter === 'active'    && t.completed)  return false;
      if (currentFilter === 'completed' && !t.completed) return false;
      if (searchQuery && !t.text.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    }
    return true;
  });
}

/* ============================================================
   RENDER — DASHBOARD
   ============================================================ */
function renderDashboard() {
  const filtered = getFilteredTasks();
  const list = el('task-list');
  const empty = el('empty-state');

  list.innerHTML = '';

  if (filtered.length === 0) {
    empty.classList.add('visible');
    empty.removeAttribute('aria-hidden');
    updateEmptyHint();
  } else {
    empty.classList.remove('visible');
    empty.setAttribute('aria-hidden', 'true');
  }

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item${task.completed ? ' completed' : ''}`;
    li.dataset.id = task.id;

    const dueCls   = getDueDateClass(task.dueDate);
    const dueLabel = getDueDateLabel(task.dueDate);

    li.innerHTML = `
      <div class="custom-checkbox" role="checkbox" aria-checked="${task.completed}" aria-label="Mark task as ${task.completed ? 'incomplete' : 'complete'}" tabindex="0" onclick="toggleTask('${task.id}')"></div>
      <div class="task-body">
        <div class="task-text">${escapeHTML(task.text)}</div>
        <div class="task-meta">
          <span class="priority-badge ${task.priority}">${task.priority}</span>
          ${task.dueDate ? `<span class="task-due ${dueCls}">${dueLabel}</span>` : ''}
        </div>
      </div>
      <div class="task-actions">
        <button class="icon-btn" onclick="openEditModal('${task.id}')" title="Edit task" aria-label="Edit task">✏️</button>
        <button class="icon-btn delete-btn" onclick="deleteTask('${task.id}')" title="Delete task" aria-label="Delete task">🗑</button>
      </div>
    `;
    list.appendChild(li);
  });

  updateStats();
}

function updateEmptyHint() {
  const hint = el('empty-hint');
  if (!hint) return;
  if (searchQuery) {
    hint.innerHTML = `No tasks match "<strong>${escapeHTML(searchQuery)}</strong>".`;
  } else if (currentFilter === 'active') {
    hint.textContent = 'No active tasks. Great work! 🎉';
  } else if (currentFilter === 'completed' || currentView === 'completed') {
    hint.textContent = 'No completed tasks yet.';
  } else {
    hint.innerHTML = 'Type a task above and press <strong>Add</strong> to get started.';
  }
}

function updateStats() {
  const total  = tasks.length;
  const done   = tasks.filter(t => t.completed).length;
  const active = total - done;
  const pct    = total === 0 ? 0 : Math.round((done / total) * 100);

  el('total-count').textContent      = total;
  el('completed-count').textContent  = done;
  el('remaining-count').textContent  = active;
  el('counter-text').textContent     = `${active} task${active !== 1 ? 's' : ''} remaining`;

  el('side-all-count').textContent       = total;
  el('side-today-count').textContent     = tasks.filter(t => t.isToday).length;
  el('side-high-count').textContent      = tasks.filter(t => t.priority === 'high').length;
  el('side-completed-count').textContent = done;

  const fill = el('progress-bar-fill');
  fill.style.width = `${pct}%`;
  el('progress-bar-container').setAttribute('aria-valuenow', pct);
  el('progress-text').textContent = `${pct}% Completed`;

  // View title
  const titles = { all: 'All Tasks', today: 'My Day', important: 'High Priority', completed: 'Completed' };
  el('view-title').textContent = titles[currentView] || 'Tasks';
}

/* ============================================================
   EDIT MODAL
   ============================================================ */
function openEditModal(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  editingTaskId = id;
  el('edit-text-input').value = task.text;
  el('edit-due-date').value   = task.dueDate || '';
  el('edit-priority').value   = task.priority || 'medium';

  const modal = el('edit-modal');
  modal.removeAttribute('hidden');
  el('edit-text-input').focus();
  el('edit-text-input').setSelectionRange(task.text.length, task.text.length);
}

function closeEditModal() {
  el('edit-modal').setAttribute('hidden', '');
  editingTaskId = null;
}

function saveModal() {
  if (!editingTaskId) return;
  const ok = saveEditedTask(
    editingTaskId,
    el('edit-text-input').value,
    el('edit-priority').value,
    el('edit-due-date').value
  );
  if (ok) closeEditModal();
}

/* ============================================================
   ERROR HELPERS
   ============================================================ */
function showError(msg) { el('error-message').textContent = msg; }
function clearError()   { el('error-message').textContent = ''; }

/* ============================================================
   PROJECTS TAB
   ============================================================ */
function renderProjectsGrid() {
  const grid = el('projects-grid');
  if (!grid) return;
  grid.innerHTML = '';

  projects.forEach(proj => {
    const done   = proj.tasks.filter(t => t.completed).length;
    const total  = proj.tasks.length;

    const card = document.createElement('div');
    card.className = 'project-card';
    card.innerHTML = `
      <div class="project-card-header">
        <span class="project-icon">${proj.icon}</span>
        <h3>${escapeHTML(proj.name)}</h3>
      </div>
      <p>${escapeHTML(proj.description)}</p>
      <div class="project-stats">
        <span><strong>${total}</strong> task${total !== 1 ? 's' : ''} · <strong>${done}</strong> done</span>
        <span class="badge-purple">${total === 0 ? 'Empty' : done === total && total > 0 ? '✅ Done' : 'In Progress'}</span>
      </div>
    `;
    card.addEventListener('click', () => openProject(proj.id));
    grid.appendChild(card);
  });
}

function openProject(id) {
  activeProjectId = id;
  const proj = projects.find(p => p.id === id);
  if (!proj) return;

  el('projects-grid').style.display  = 'none';
  el('project-detail').removeAttribute('hidden');
  el('project-detail-title').textContent = `${proj.icon} ${proj.name}`;
  el('project-detail-badge').textContent = `${proj.tasks.length} tasks`;
  el('project-task-input').value = '';
  renderProjectTasks();
}

function closeProject() {
  activeProjectId = null;
  el('project-detail').setAttribute('hidden', '');
  el('projects-grid').style.display = '';
  renderProjectsGrid();
}

function renderProjectTasks() {
  const proj  = projects.find(p => p.id === activeProjectId);
  const list  = el('project-task-list');
  const empty = el('project-empty-state');
  if (!proj || !list) return;

  list.innerHTML = '';

  if (proj.tasks.length === 0) {
    empty.classList.add('visible');
    empty.removeAttribute('aria-hidden');
  } else {
    empty.classList.remove('visible');
    empty.setAttribute('aria-hidden', 'true');
  }

  proj.tasks.forEach(t => {
    const li = document.createElement('li');
    li.className = `task-item${t.completed ? ' completed' : ''}`;

    li.innerHTML = `
      <div class="custom-checkbox" role="checkbox" aria-checked="${t.completed}" tabindex="0"
           onclick="toggleProjectTask('${t.id}')"></div>
      <div class="task-body">
        <div class="task-text">${escapeHTML(t.text)}</div>
      </div>
      <div class="task-actions" style="opacity:1;">
        <button class="icon-btn delete-btn" onclick="deleteProjectTask('${t.id}')" title="Delete" aria-label="Delete task">🗑</button>
      </div>
    `;
    list.appendChild(li);
  });

  el('project-detail-badge').textContent = `${proj.tasks.length} tasks`;
}

function addProjectTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  const proj = projects.find(p => p.id === activeProjectId);
  if (!proj) return;
  proj.tasks.unshift({ id: uid(), text: trimmed, completed: false });
  saveData();
  renderProjectTasks();
}

function toggleProjectTask(tid) {
  const proj = projects.find(p => p.id === activeProjectId);
  if (!proj) return;
  proj.tasks = proj.tasks.map(t => t.id === tid ? { ...t, completed: !t.completed } : t);
  saveData();
  renderProjectTasks();
}

function deleteProjectTask(tid) {
  const proj = projects.find(p => p.id === activeProjectId);
  if (!proj) return;
  proj.tasks = proj.tasks.filter(t => t.id !== tid);
  saveData();
  renderProjectTasks();
}

/* ============================================================
   CALENDAR TAB
   ============================================================ */
function renderCalendar() {
  renderCalGrid();
  renderAgenda(selectedCalDate);
}

function renderCalGrid() {
  const grid  = el('cal-grid');
  const label = el('cal-month-label');
  if (!grid) return;

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  label.textContent = `${monthNames[calendarMonth]} ${calendarYear}`;

  grid.innerHTML = '';

  const firstDay = new Date(calendarYear, calendarMonth, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const today = toISODate(new Date());

  // Blanks for days before month starts
  for (let i = 0; i < firstDay; i++) {
    const blank = document.createElement('div');
    blank.className = 'cal-day empty other-month';
    grid.appendChild(blank);
  }

  // Get set of dates that have tasks
  const taskDates = new Set(tasks.filter(t => t.dueDate).map(t => t.dueDate));

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const btn = document.createElement('button');
    btn.className = 'cal-day';
    btn.textContent = d;
    btn.setAttribute('aria-label', formatDisplayDate(dateStr));

    if (dateStr === today)              btn.classList.add('today');
    if (dateStr === selectedCalDate)    btn.classList.add('selected');
    if (taskDates.has(dateStr))         btn.classList.add('has-tasks');

    btn.addEventListener('click', () => {
      selectedCalDate = dateStr;
      renderCalGrid();
      renderAgenda(dateStr);
    });

    grid.appendChild(btn);
  }
}

function renderAgenda(dateStr) {
  const list  = el('agenda-list');
  const empty = el('agenda-empty');
  const hdr   = el('agenda-date-label');
  if (!list) return;

  const today = toISODate(new Date());
  hdr.textContent = dateStr === today
    ? 'Tasks Due Today'
    : `Tasks for ${formatDisplayDate(dateStr)}`;

  const due = tasks.filter(t => t.dueDate === dateStr);
  list.innerHTML = '';

  if (due.length === 0) {
    empty.classList.add('visible');
    empty.removeAttribute('aria-hidden');
  } else {
    empty.classList.remove('visible');
    empty.setAttribute('aria-hidden', 'true');
  }

  due.forEach(t => {
    const li = document.createElement('li');
    li.className = `agenda-item${t.completed ? ' completed' : ''}`;
    li.innerHTML = `
      <div class="agenda-item-body">
        <div class="agenda-item-text">${escapeHTML(t.text)}</div>
      </div>
      <span class="priority-badge ${t.priority}">${t.priority}</span>
    `;
    list.appendChild(li);
  });
}

/* ============================================================
   TAB SWITCHING
   ============================================================ */
function switchTab(tabName) {
  qsAll('.nav-link').forEach(l => {
    const isActive = l.dataset.tab === tabName;
    l.classList.toggle('active', isActive);
    l.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });

  qsAll('.tab-panel').forEach(p => {
    const isActive = p.id === `${tabName}-tab`;
    p.classList.toggle('active', isActive);
  });

  // Lazy render tabs on first switch
  if (tabName === 'projects')  renderProjectsGrid();
  if (tabName === 'calendar')  renderCalendar();
}

/* ============================================================
   DATE DISPLAY
   ============================================================ */
function updateCurrentDate() {
  const opts = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
  const el2 = el('current-date');
  if (el2) el2.textContent = new Date().toLocaleDateString('en-US', opts);
}

/* ============================================================
   EVENT LISTENERS
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  updateCurrentDate();
  renderDashboard();

  /* -- Task form submit -- */
  el('task-form').addEventListener('submit', e => {
    e.preventDefault();
    const ok = addTask(
      el('task-input').value,
      el('priority-select').value,
      el('due-date-input').value
    );
    if (ok) {
      el('task-input').value    = '';
      el('due-date-input').value = '';
      el('task-input').focus();
    }
  });

  /* -- Clear error on typing -- */
  el('task-input').addEventListener('input', () => {
    if (el('error-message').textContent) clearError();
  });

  /* -- Search -- */
  el('search-input').addEventListener('input', e => {
    searchQuery = e.target.value;
    renderDashboard();
  });

  /* -- Filter buttons -- */
  qsAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      qsAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderDashboard();
    });
  });

  /* -- Sidebar items -- */
  qsAll('.sidebar-item').forEach(item => {
    item.addEventListener('click',    () => activateSidebarItem(item));
    item.addEventListener('keydown',  e => { if (e.key === 'Enter' || e.key === ' ') activateSidebarItem(item); });
  });

  function activateSidebarItem(item) {
    qsAll('.sidebar-item').forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    currentView = item.dataset.view;
    // When using sidebar, reset status filter to show all states
    currentFilter = 'all';
    qsAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
    renderDashboard();
  }

  /* -- Navbar tabs -- */
  qsAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => switchTab(link.dataset.tab));
  });

  /* -- Clear buttons -- */
  el('clear-all-btn').addEventListener('click', clearAllTasks);
  el('clear-completed-btn').addEventListener('click', clearCompletedTasks);

  /* -- Edit modal -- */
  el('modal-close-btn').addEventListener('click',  closeEditModal);
  el('modal-cancel-btn').addEventListener('click', closeEditModal);
  el('modal-save-btn').addEventListener('click',   saveModal);

  // Close modal on backdrop click
  el('edit-modal').addEventListener('click', e => {
    if (e.target === el('edit-modal')) closeEditModal();
  });

  // Save modal on Enter (unless textarea focused)
  el('edit-modal').addEventListener('keydown', e => {
    if (e.key === 'Escape') closeEditModal();
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
      e.preventDefault();
      saveModal();
    }
  });

  /* -- Project tab: back button & form -- */
  el('back-to-projects').addEventListener('click', closeProject);
  el('project-task-form').addEventListener('submit', e => {
    e.preventDefault();
    addProjectTask(el('project-task-input').value);
    el('project-task-input').value = '';
  });

  /* -- Calendar navigation -- */
  el('cal-prev').addEventListener('click', () => {
    calendarMonth--;
    if (calendarMonth < 0) { calendarMonth = 11; calendarYear--; }
    renderCalGrid();
  });
  el('cal-next').addEventListener('click', () => {
    calendarMonth++;
    if (calendarMonth > 11) { calendarMonth = 0; calendarYear++; }
    renderCalGrid();
  });
});
