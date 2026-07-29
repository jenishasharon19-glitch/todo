/**
 * TaskFlow Pro - SaaS Dashboard JavaScript Application
 * Includes Top Nav Tab Switching (Dashboard, Projects, Calendar)
 */

const STORAGE_KEY = 'taskflow_pro_dashboard_v4';

// DOM References
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const prioritySelect = document.getElementById('priority-select');
const searchInput = document.getElementById('search-input');
const errorMessage = document.getElementById('error-message');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const calendarAgendaList = document.getElementById('calendar-agenda-list');

// Header & Stats
const viewTitle = document.getElementById('view-title');
const currentDateEl = document.getElementById('current-date');
const counterText = document.getElementById('counter-text');
const totalCount = document.getElementById('total-count');
const completedCount = document.getElementById('completed-count');
const progressBarFill = document.getElementById('progress-bar-fill');
const progressText = document.getElementById('progress-text');
const clearAllBtn = document.getElementById('clear-all-btn');

// Sidebar counts
const sideAllCount = document.getElementById('side-all-count');
const sideTodayCount = document.getElementById('side-today-count');
const sideHighCount = document.getElementById('side-high-count');
const sideCompletedCount = document.getElementById('side-completed-count');

// Controls & Tabs
const filterBtns = document.querySelectorAll('.filter-btn');
const sidebarItems = document.querySelectorAll('.sidebar-item');
const navLinks = document.querySelectorAll('.nav-link');
const tabPanels = document.querySelectorAll('.tab-panel');

// App State
let tasks = [];
let currentView = 'all';
let currentStatusFilter = 'all';
let searchQuery = '';

/* Date Formatting */
function updateCurrentDate() {
  const options = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
  currentDateEl.textContent = new Date().toLocaleDateString('en-US', options);
}

/* LocalStorage */
function loadTasks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      tasks = JSON.parse(stored);
    } catch (e) {
      tasks = [];
    }
  } else {
    tasks = [
      { id: '1', text: 'Setup Docker container for application', priority: 'high', completed: true, isToday: true, time: '09:00 AM' },
      { id: '2', text: 'Review GitHub Actions CI/CD deployment pipeline', priority: 'medium', completed: false, isToday: true, time: '11:30 AM' },
      { id: '3', text: 'Host web application live on Render', priority: 'high', completed: false, isToday: true, time: '03:00 PM' }
    ];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/* Core Operations */
function addTask(text, priority) {
  const trimmed = text.trim();
  if (!trimmed) {
    showError('Task description cannot be empty!');
    return;
  }

  clearError();

  const newTask = {
    id: Date.now().toString(),
    text: trimmed,
    priority: priority || 'medium',
    completed: false,
    isToday: true,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    createdAt: new Date().toISOString()
  };

  tasks.unshift(newTask);
  saveTasks();
  render();

  taskInput.value = '';
  taskInput.focus();
}

function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function clearAllTasks() {
  if (tasks.length === 0) return;
  if (confirm('Are you sure you want to clear all tasks?')) {
    tasks = [];
    saveTasks();
    render();
  }
}

/* Filtering & Rendering */
function getFilteredTasks() {
  return tasks.filter(t => {
    let matchesView = true;
    if (currentView === 'today') matchesView = t.isToday;
    else if (currentView === 'important') matchesView = t.priority === 'high';
    else if (currentView === 'completed') matchesView = t.completed;

    let matchesStatus = true;
    if (currentStatusFilter === 'active') matchesStatus = !t.completed;
    else if (currentStatusFilter === 'completed') matchesStatus = t.completed;

    let matchesSearch = t.text.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesView && matchesStatus && matchesSearch;
  });
}

function render() {
  const filtered = getFilteredTasks();
  taskList.innerHTML = '';

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    
    li.innerHTML = `
      <div class="task-content" onclick="toggleTask('${task.id}')">
        <div class="custom-checkbox"></div>
        <span class="task-text">${escapeHTML(task.text)}</span>
        <span class="priority-badge ${task.priority}">${task.priority}</span>
      </div>
      <button class="delete-btn" title="Delete task" onclick="deleteTask('${task.id}')">
        &times;
      </button>
    `;

    taskList.appendChild(li);
  });

  // Empty State Toggle
  if (filtered.length === 0) {
    emptyState.classList.add('visible');
  } else {
    emptyState.classList.remove('visible');
  }

  updateSidebarAndHeaderStats();
  renderCalendarAgenda();
}

function renderCalendarAgenda() {
  if (!calendarAgendaList) return;
  calendarAgendaList.innerHTML = '';

  if (tasks.length === 0) {
    calendarAgendaList.innerHTML = `<li class="agenda-item"><span class="task-text">No scheduled tasks for today</span></li>`;
    return;
  }

  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = 'agenda-item';
    li.innerHTML = `
      <div class="task-content">
        <span class="agenda-time">${task.time || '10:00 AM'}</span>
        <span class="task-text ${task.completed ? 'completed' : ''}">${escapeHTML(task.text)}</span>
      </div>
      <span class="priority-badge ${task.priority}">${task.priority}</span>
    `;
    calendarAgendaList.appendChild(li);
  });
}

function updateSidebarAndHeaderStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  const active = total - done;

  totalCount.textContent = total;
  completedCount.textContent = done;
  counterText.textContent = `${active} tasks remaining`;

  sideAllCount.textContent = total;
  sideTodayCount.textContent = tasks.filter(t => t.isToday).length;
  sideHighCount.textContent = tasks.filter(t => t.priority === 'high').length;
  sideCompletedCount.textContent = done;

  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  progressBarFill.style.width = `${percent}%`;
  progressText.textContent = `${percent}% Completed`;
}

function showError(msg) {
  errorMessage.textContent = msg;
}

function clearError() {
  errorMessage.textContent = '';
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, tag => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[tag] || tag));
}

/* Event Listeners */
taskForm.addEventListener('submit', e => {
  e.preventDefault();
  addTask(taskInput.value, prioritySelect.value);
});

taskInput.addEventListener('input', () => {
  if (errorMessage.textContent) clearError();
});

searchInput.addEventListener('input', e => {
  searchQuery = e.target.value;
  render();
});

clearAllBtn.addEventListener('click', clearAllTasks);

// Top Navbar Tabs Switcher
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    const targetTab = link.dataset.tab;

    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');

    tabPanels.forEach(panel => {
      if (panel.id === `${targetTab}-tab`) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    });
  });
});

// Filter Tabs
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentStatusFilter = btn.dataset.filter;
    render();
  });
});

// Sidebar Items
sidebarItems.forEach(item => {
  item.addEventListener('click', () => {
    sidebarItems.forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    currentView = item.dataset.view;

    const viewNames = {
      all: 'All Tasks',
      today: 'My Day',
      important: 'High Priority',
      completed: 'Completed Tasks'
    };
    viewTitle.textContent = viewNames[currentView] || 'Tasks';

    render();
  });
});

document.addEventListener('DOMContentLoaded', () => {
  updateCurrentDate();
  loadTasks();
  render();
});
