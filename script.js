/**
 * TaskFlow Pro - Enhanced JavaScript Application
 * Features: Priority tags, Task search, Progress bar, LocalStorage sync
 */

const STORAGE_KEY = 'taskflow_pro_tasks_v2';

// DOM Elements
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const prioritySelect = document.getElementById('priority-select');
const searchInput = document.getElementById('search-input');
const errorMessage = document.getElementById('error-message');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const counterText = document.getElementById('counter-text');
const totalCount = document.getElementById('total-count');
const completedCount = document.getElementById('completed-count');
const progressBarFill = document.getElementById('progress-bar-fill');
const progressPercent = document.getElementById('progress-percent');
const clearAllBtn = document.getElementById('clear-all-btn');
const filterBtns = document.querySelectorAll('.filter-btn');

// App State
let tasks = [];
let currentFilter = 'all';
let searchQuery = '';

/* LocalStorage Handlers */
function loadTasks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      tasks = JSON.parse(stored);
    } catch (e) {
      tasks = [];
    }
  } else {
    // Demo initial tasks for new users
    tasks = [
      { id: '1', text: 'Welcome to TaskFlow Pro!', priority: 'high', completed: false },
      { id: '2', text: 'Try filtering tasks by priority or status', priority: 'medium', completed: false }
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
    showError('Please enter a valid task description!');
    return;
  }

  clearError();

  const newTask = {
    id: Date.now().toString(),
    text: trimmed,
    priority: priority || 'medium',
    completed: false,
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

/* UI Rendering */
function getFilteredTasks() {
  return tasks.filter(t => {
    // Filter status
    const matchesStatus = 
      currentFilter === 'all' ? true :
      currentFilter === 'active' ? !t.completed :
      currentFilter === 'completed' ? t.completed : true;

    // Search query
    const matchesSearch = t.text.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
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
        <div class="task-details">
          <span class="task-text">${escapeHTML(task.text)}</span>
          <span class="priority-badge ${task.priority}">${task.priority} priority</span>
        </div>
      </div>
      <button class="delete-btn" title="Delete task" aria-label="Delete task" onclick="deleteTask('${task.id}')">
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

  updateStats();
}

function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  const active = total - done;

  counterText.textContent = `${active} task${active === 1 ? '' : 's'} remaining`;
  totalCount.textContent = total;
  completedCount.textContent = done;

  // Progress Bar Calculation
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  progressBarFill.style.width = `${percent}%`;
  progressPercent.textContent = `${percent}%`;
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

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

document.addEventListener('DOMContentLoaded', () => {
  loadTasks();
  render();
});
