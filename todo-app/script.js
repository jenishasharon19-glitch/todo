
const STORAGE_KEY = 'taskflow_tasks_v1';

// DOM Element References
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const errorMessage = document.getElementById('error-message');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const counterText = document.getElementById('counter-text');
const totalCount = document.getElementById('total-count');
const completedCount = document.getElementById('completed-count');
const clearAllBtn = document.getElementById('clear-all-btn');
const filterBtns = document.querySelectorAll('.filter-btn');

// Application State
let tasks = [];
let currentFilter = 'all'; // 'all' | 'active' | 'completed'

function loadTasks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      tasks = JSON.parse(stored);
    } catch (err) {
      console.error('Failed to parse tasks from localStorage:', err);
      tasks = [];
    }
  } else {
    tasks = [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function addTask(text) {
  const trimmed = text.trim();

  // Prevent adding empty tasks
  if (!trimmed) {
    showError('Task description cannot be empty!');
    return;
  }

  // Clear any existing error message
  clearError();

  // Create new task object
  const newTask = {
    id: Date.now().toString(),
    text: trimmed,
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.unshift(newTask); // Add to beginning of list
  saveTasks();
  render();

  // Reset input field and focus
  taskInput.value = '';
  taskInput.focus();
}

/**
 * Toggle the completion status of a task
 * @param {string} id - Task ID
 */
function toggleTask(id) {
  tasks = tasks.map(task => {
    if (task.id === id) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });
  saveTasks();
  render();
}

/**
 * Delete a specific task by ID
 * @param {string} id - Task ID
 */
function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  render();
}

/**
 * Remove all tasks from list
 */
function clearAllTasks() {
  if (tasks.length === 0) return;

  if (confirm('Are you sure you want to clear all tasks?')) {
    tasks = [];
    saveTasks();
    render();
  }
}

function getFilteredTasks() {
  switch (currentFilter) {
    case 'active':
      return tasks.filter(t => !t.completed);
    case 'completed':
      return tasks.filter(t => t.completed);
    case 'all':
    default:
      return tasks;
  }
}

/**
 * Render the task list, counters, and empty state
 */
function render() {
  const filtered = getFilteredTasks();

  // Clear existing list elements
  taskList.innerHTML = '';

  // Render individual task items
  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.dataset.id = task.id;

    li.innerHTML = `
      <div class="task-content" onclick="toggleTask('${task.id}')">
        <div class="custom-checkbox"></div>
        <span class="task-text">${escapeHTML(task.text)}</span>
      </div>
      <button class="delete-btn" title="Delete task" aria-label="Delete task" onclick="deleteTask('${task.id}')">
        &times;
      </button>
    `;

    taskList.appendChild(li);
  });

  // Toggle Empty State Visibility
  if (filtered.length === 0) {
    emptyState.classList.add('visible');
  } else {
    emptyState.classList.remove('visible');
  }

  // Update Counters
  updateCounters();
}

/**
 * Update task counters in the interface
 */
function updateCounters() {
  const activeCount = tasks.filter(t => !t.completed).length;
  const doneCount = tasks.filter(t => t.completed).length;

  counterText.textContent = `${activeCount} task${activeCount === 1 ? '' : 's'} remaining`;
  totalCount.textContent = tasks.length;
  completedCount.textContent = doneCount;
}

function showError(msg) {
  errorMessage.textContent = msg;
}

function clearError() {
  errorMessage.textContent = '';
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// Handle Form Submission
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  addTask(taskInput.value);
});

// Clear error on input change
taskInput.addEventListener('input', () => {
  if (errorMessage.textContent) {
    clearError();
  }
});

// Handle Clear All Button
clearAllBtn.addEventListener('click', clearAllTasks);

// Handle Filter Tab Clicks
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });

    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    currentFilter = btn.dataset.filter;

    render();
  });
});

document.addEventListener('DOMContentLoaded', () => {
  loadTasks();
  render();
});
