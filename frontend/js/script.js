// Global Variables
let currentUser = null;
let authToken = null;
let selectedDate = new Date();
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

// API Base URL
const API_BASE = 'http://localhost:5000/api';

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
  // Check authentication
  const token = localStorage.getItem('authToken');
  if (!token) {
    // If no token and not on login/signup page, redirect to login
    const currentPath = window.location.pathname;
    if (!currentPath.includes('index.html') && !currentPath.includes('signup.html')) {
      window.location.href = '/index.html';
      return;
    }
  } else {
    // If token exists, verify it before redirecting
    verifyToken();
  }
  
  initializeApp();
  
  // Initialize edit modal if on task page
  if (window.location.pathname.includes('task.html')) {
    if (!document.getElementById('editTaskModal')) {
      addEditModalToPage();
      initializeEditFunctionality();
    }
  }
});

// Verify token validity
async function verifyToken() {
  try {
    // Make a test call to verify token
    await apiCall('/users/profile');
    return true;
  } catch (error) {
    if (error.status === 401) {
      // Only clear token and redirect if it's explicitly invalid
      localStorage.removeItem('authToken');
      localStorage.removeItem('currentUser');
      window.location.href = '/index.html';
    }
    return false;
  }
}

// Initialize Application
function initializeApp() {
  // Check if user is logged in
  authToken = localStorage.getItem('authToken');
  currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
  
  const currentPath = window.location.pathname;
  const currentPage = currentPath.split('/').pop() || 'index.html';
  
  // Only redirect if we're certain about the auth state
  if (!authToken && !['index.html', 'signup.html'].includes(currentPage)) {
    window.location.href = '/index.html';
    return;
  }
  
  if (authToken && ['index.html', 'signup.html'].includes(currentPage)) {
    window.location.href = '/frontend/task.html';
    return;
  }
  
  // Initialize page-specific functionality
  if (currentPage === 'index.html') {
    initializeLogin();
  } else if (currentPage === 'signup.html') {
    initializeSignup();
  } else if (currentPage === 'task.html') {
    initializeTaskPage();
  } else if (currentPage === 'calendar.html') {
    initializeCalendarPage();
  } else if (currentPage === 'profile.html') {
    initializeProfilePage();
  }
  
  // Initialize navigation if user is logged in
  if (authToken) {
    initializeNavigation();
  }
}

// API Helper Functions
async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  
  // Get the current auth token
  const currentToken = localStorage.getItem('authToken');
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': currentToken ? `Bearer ${currentToken}` : '',
      ...options.headers
    },
    ...options
  };
  
  try {
    console.log('Making API call to:', url);
    console.log('With config:', config);
    
    const response = await fetch(url, config);
    
    // Log the response status
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      const error = new Error('API call failed');
      error.status = response.status;
      
      try {
        const errorData = await response.json();
        error.message = errorData.message || `Request failed with status ${response.status}`;
        console.error('Error data:', errorData);
      } catch (e) {
        error.message = `Request failed with status ${response.status}`;
        console.error('Could not parse error response');
      }
      
      throw error;
    }
    
    // Handle empty responses
    const text = await response.text();
    console.log('Response text:', text);
    
    if (!text) return {};
    
    try {
      return JSON.parse(text);
    } catch (e) {
      console.error('Failed to parse JSON response:', e);
      throw new Error('Invalid response format from server');
    }
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
}

// Authentication Functions
async function login(email, password) {
  try {
    const data = await apiCall('/users/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    
    authToken = data.token;
    currentUser = data.user;
    
    localStorage.setItem('authToken', authToken);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    return data;
  } catch (error) {
    throw error;
  }
}

async function register(name, email, password) {
  try {
    const data = await apiCall('/users/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    
    authToken = data.token;
    currentUser = data.user;
    
    localStorage.setItem('authToken', authToken);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    return data;
  } catch (error) {
    throw error;
  }
}

function logout() {
  authToken = null;
  currentUser = null;
  localStorage.removeItem('authToken');
  localStorage.removeItem('currentUser');
  window.location.href = '../index.html';
}

// Login Page Initialization
function initializeLogin() {
  const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;
  
  loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const submitBtn = document.getElementById('submitBtn');
    const errorDiv = document.getElementById('error');
    
    if (!email || !password) {
      showError('Please fill in all fields');
      return;
    }
    
    try {
      showLoading(submitBtn, 'Signing in...');
      hideError();
      
      await login(email, password);
      window.location.href = 'frontend/task.html';
    } catch (error) {
      showError(error.message || 'Login failed. Please try again.');
    } finally {
      hideLoading(submitBtn, 'Sign In');
    }
  });
}

// Signup Page Initialization
function initializeSignup() {
  const signupForm = document.getElementById('signupForm');
  if (!signupForm) return;
  
  signupForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const submitBtn = document.getElementById('submitBtn');
    
    if (!name || !email || !password || !confirmPassword) {
      showError('Please fill in all fields');
      return;
    }
    
    if (password !== confirmPassword) {
      showError('Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      showError('Password must be at least 6 characters long');
      return;
    }
    
    try {
      showLoading(submitBtn, 'Creating account...');
      hideError();
      
      await register(name, email, password);
      window.location.href = 'task.html';
    } catch (error) {
      showError(error.message || 'Registration failed. Please try again.');
    } finally {
      hideLoading(submitBtn, 'Create Account');
    }
  });
}

// Task Page Initialization
function initializeTaskPage() {
  initializeTaskForm();
  loadAndDisplayTodaysTasks();
  setActiveNavItem('tasks');
}

// Task Form Initialization
function initializeTaskForm() {
  const taskForm = document.getElementById('taskForm');
  if (!taskForm) return;
  
  // Set default date to today
  const dateInput = document.getElementById('taskDate');
  if (dateInput) {
    dateInput.value = formatDateForInput(new Date());
  }

  // Set default time to nearest 15 minutes
  const timeInput = document.getElementById('taskTime');
  if (timeInput) {
    const now = new Date();
    const minutes = Math.ceil(now.getMinutes() / 15) * 15;
    now.setMinutes(minutes);
    timeInput.value = now.toTimeString().slice(0, 5); // Get HH:MM format
  }
  
  taskForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const date = document.getElementById('taskDate').value;
    const time = document.getElementById('taskTime').value;
    const priority = document.getElementById('taskPriority').value;
    const submitBtn = document.getElementById('addTaskBtn');
    
    if (!title || !date || !time) {
      showError('Please fill in all required fields');
      return;
    }
    
    // Validate date
    const taskDate = new Date(date);
    if (isNaN(taskDate.getTime())) {
      showError('Please enter a valid date');
      return;
    }
    
    const taskData = {
      title,
      description,
      date,
      time,
      priority
    };
    
    console.log('Submitting task data:', taskData);
    
    try {
      showLoading(submitBtn, 'Adding task...');
      hideError();
      
      const response = await apiCall('/tasks', {
        method: 'POST',
        body: JSON.stringify(taskData)
      });
      
      console.log('Task creation response:', response);
      
      showSuccess('Task added successfully!');
      taskForm.reset();
      dateInput.value = formatDateForInput(new Date());
      
      // Reset time to nearest 15 minutes
      const now = new Date();
      const minutes = Math.ceil(now.getMinutes() / 15) * 15;
      now.setMinutes(minutes);
      timeInput.value = now.toTimeString().slice(0, 5);
      
      await loadAndDisplayTodaysTasks();
    } catch (error) {
      console.error('Task creation error:', error);
      showError(error.message || 'Failed to add task. Please try again.');
    } finally {
      hideLoading(submitBtn, 'Add Task');
    }
  });
}

// Load today's tasks
async function loadTodaysTasks() {
  try {
    console.log('Fetching today\'s tasks...');
    const response = await apiCall('/tasks/today');
    console.log('Today\'s tasks response:', response);
    return response.tasks || [];
  } catch (error) {
    console.error('Failed to load today\'s tasks:', error);
    throw error;
  }
}

// Update loadAndDisplayTodaysTasks to include more logging
async function loadAndDisplayTodaysTasks() {
  try {
    const tasks = await loadTodaysTasks();
    console.log('Raw tasks data:', tasks);
    
    const container = document.getElementById('todayTasks');
    if (!container) return;
    
    if (!Array.isArray(tasks) || tasks.length === 0) {
      container.innerHTML = '<div class="no-tasks">No tasks scheduled for today</div>';
      return;
    }
    
    // Validate tasks before displaying
    const validTasks = tasks.filter(task => {
      const isValid = task && task._id && typeof task._id === 'string';
      if (!isValid) {
        console.warn('Invalid task found:', task);
      }
      return isValid;
    });
    
    console.log('Valid tasks:', validTasks);
    
    if (validTasks.length === 0) {
      container.innerHTML = '<div class="no-tasks">No valid tasks found</div>';
      return;
    }
    
    // Sort tasks by time
    validTasks.sort((a, b) => {
      const timeA = convertTimeToMinutes(a.time);
      const timeB = convertTimeToMinutes(b.time);
      
      if (timeA !== timeB) return timeA - timeB;
      
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
    
    container.innerHTML = validTasks.map(task => createTaskHTML(task)).join('');
    
    // Add event listeners for task actions
    validTasks.forEach(task => {
      console.log('Setting up listeners for task:', task._id);
      const taskElement = document.getElementById(`task-${task._id}`);
      if (!taskElement) {
        console.warn('Task element not found for ID:', task._id);
        return;
      }
      
      // Checkbox listener
      const checkbox = taskElement.querySelector('input[type="checkbox"]');
      if (checkbox) {
        checkbox.addEventListener('change', async () => {
          await toggleTaskCompletion(task._id);
          await loadAndDisplayTodaysTasks();
        });
      }
      
      // Delete button listener
      const deleteBtn = taskElement.querySelector('.delete-task');
      if (deleteBtn) {
        deleteBtn.addEventListener('click', async (e) => {
          const taskId = e.target.dataset.taskId;
          if (taskId && confirm('Are you sure you want to delete this task?')) {
            await deleteTask(taskId);
            await loadAndDisplayTodaysTasks();
          }
        });
      }
    });
  } catch (error) {
    console.error('Failed to load today\'s tasks:', error);
    showError('Failed to load tasks. Please try again.');
  }
}

// Task Loading Functions
async function loadTasksForDate(date) {
  try {
    // Convert date to YYYY-MM-DD format
    const formattedDate = typeof date === 'string' ? date : formatDateForAPI(new Date(date));
    
    const response = await apiCall(`/tasks?date=${formattedDate}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    return response.tasks || [];
  } catch (error) {
    console.error('Failed to load tasks:', error);
    throw error;
  }
}

// Format Helpers
function formatDateForInput(date) {
  return date.toISOString().split('T')[0];
}

function formatDateForDisplay(date) {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

// Task Toggle Function
async function toggleTaskCompletion(taskId) {
  try {
    await apiCall(`/tasks/${taskId}/toggle`, {
      method: 'PATCH'
    });
  } catch (error) {
    console.error('Failed to toggle task:', error);
    throw error;
  }
}

function displayTasks(tasks, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  if (tasks.length === 0) {
    container.innerHTML = '<div class="no-tasks">No tasks for this day</div>';
    return;
  }
  
  container.innerHTML = tasks.map(task => createTaskHTML(task)).join('');
  
  // Add event listeners for task actions
  tasks.forEach(task => {
    const taskElement = document.getElementById(`task-${task._id}`);
    if (taskElement) {
      // Toggle completion
      const toggleBtn = taskElement.querySelector('.toggle-task');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => toggleTaskCompletion(task._id));
      }
      
      // Delete task
      const deleteBtn = taskElement.querySelector('.delete-task');
      if (deleteBtn) {
        deleteBtn.addEventListener('click', () => deleteTask(task._id));
      }
    }
  });
}

// Helper function to convert time string to minutes for sorting
function convertTimeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(num => parseInt(num) || 0);
  return hours * 60 + minutes;
}

// Format time for display
function formatTimeForDisplay(time24) {
  if (!time24) return '';
  return time24; // Keep 24-hour format for display
}

// Create task HTML
function createTaskHTML(task) {
  if (!task._id) {
    console.error('Task is missing ID:', task);
    return '';
  }

  const completedClass = task.completed ? 'completed' : '';
  const priorityClass = `priority-${task.priority}`;
  
  return `
    <div class="task-item ${completedClass}" id="task-${task._id}">
      <div class="task-content">
        <div class="task-header">
          <h3 class="task-title">${escapeHtml(task.title)}</h3>
          <div class="task-meta">
            <span class="task-time">${task.time}</span>
            <span class="task-priority ${priorityClass}">${task.priority}</span>
          </div>
        </div>
        ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
      </div>
      <div class="task-actions">
        <label class="task-checkbox">
          <input type="checkbox" ${task.completed ? 'checked' : ''}>
          <span class="checkmark"></span>
        </label>
      </div>
      <button type="button" class="btn btn-small btn-danger delete-task" title="Delete task" data-task-id="${task._id}">
        ×
      </button>
    </div>
  `;
}

async function deleteTask(taskId) {
  if (!confirm('Are you sure you want to delete this task?')) {
    return;
  }
  
  try {
    await apiCall(`/tasks/${taskId}`, {
      method: 'DELETE'
    });
    
    // Reload tasks
    if (window.location.pathname.includes('task.html')) {
      loadTodaysTasks();
    } else if (window.location.pathname.includes('calendar.html')) {
      loadTasksForSelectedDate();
      renderCalendar();
    }
    
    showSuccess('Task deleted successfully!');
  } catch (error) {
    showError('Failed to delete task');
  }
}

// Calendar Page Initialization
function initializeCalendarPage() {
  selectedDate = new Date();
  renderCalendar();
  loadTasksForSelectedDate();
  setActiveNavItem('calendar');
}

async function renderCalendar() {
  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);
  const today = new Date();

  document.getElementById('currentMonth').textContent = 
      `${monthNames[currentMonth]} ${currentYear}`;

  const calendar = document.getElementById('calendar');
  calendar.innerHTML = '';

  // Add empty cells for days before the first day of the month
  for (let i = 0; i < firstDay.getDay(); i++) {
      const emptyDay = document.createElement('div');
      emptyDay.className = 'calendar-day other-month';
      calendar.appendChild(emptyDay);
  }

  try {
      // Get tasks for the current month
      const monthTasks = await getTasksForMonth(currentYear, currentMonth + 1);

      // Add days of the month
      for (let day = 1; day <= lastDay.getDate(); day++) {
          const currentDate = new Date(currentYear, currentMonth, day);
          const dayElement = document.createElement('div');
          dayElement.className = 'calendar-day';

          if (isToday(currentDate)) {
              dayElement.classList.add('today');
          }

          if (isSameDate(currentDate, selectedDate)) {
              dayElement.classList.add('selected');
          }

          const dayContent = document.createElement('div');
          dayContent.className = 'day-content';
          dayContent.innerHTML = `<span class="day-number">${day}</span>`;

          // Add task indicators
          const dayTasks = monthTasks.filter(task => 
              isSameDate(new Date(task.date), currentDate)
          );

          if (dayTasks.length > 0) {
              dayElement.classList.add('has-tasks');
              const tasksList = document.createElement('div');
              tasksList.className = 'day-tasks';
              dayTasks.slice(0, 3).forEach(task => {
                  const taskDot = document.createElement('div');
                  taskDot.className = `task-dot ${task.priority}`;
                  tasksList.appendChild(taskDot);
              });
              if (dayTasks.length > 3) {
                  const more = document.createElement('span');
                  more.className = 'more-tasks';
                  more.textContent = `+${dayTasks.length - 3}`;
                  tasksList.appendChild(more);
              }
              dayContent.appendChild(tasksList);
          }

          dayElement.appendChild(dayContent);

          dayElement.addEventListener('click', async () => {
              document.querySelectorAll('.calendar-day').forEach(el => 
                  el.classList.remove('selected'));
              dayElement.classList.add('selected');
              selectedDate = currentDate;
              document.getElementById('dateSearch').value = formatDateForInput(selectedDate);
              await loadTasksForSelectedDate();
          });

          calendar.appendChild(dayElement);
      }
  } catch (error) {
      console.error('Failed to load month tasks:', error);
      showError('Failed to load calendar data');
  }
}

async function getTasksForMonth(year, month) {
  try {
      const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
      const endDate = new Date(year, month, 0);
      const endDateStr = formatDateForAPI(endDate);
      const response = await apiCall(`/tasks?date=${startDate}&endDate=${endDateStr}`);
      return response.tasks || [];
  } catch (error) {
      console.error('Failed to fetch month tasks:', error);
      return [];
  }
}

async function loadTasksForSelectedDate() {
  const tasksList = document.getElementById('selectedDateTasks');
  
  try {
      // Update date display first
      const dateDisplay = formatDateDisplay(selectedDate);
      document.getElementById('selectedDateDisplay').textContent = dateDisplay;

      // Fetch tasks for the selected date
      const response = await apiCall(`/tasks?date=${formatDateForAPI(selectedDate)}`);
      const tasks = response.tasks || [];
      
      // Update task count
      const totalTasks = tasks.length;
      document.getElementById('tasksCount').textContent = 
          `${totalTasks} ${totalTasks === 1 ? 'Task' : 'Tasks'}`;

      if (tasks.length === 0) {
          // Show no tasks message
          tasksList.innerHTML = `
              <div class="no-tasks-message">
                  <p>No tasks scheduled for ${dateDisplay}</p>
              </div>
          `;
      } else {
          // Sort tasks by priority and time
          tasks.sort((a, b) => {
              const priorityOrder = { high: 0, medium: 1, low: 2 };
              if (a.priority !== b.priority) {
                  return priorityOrder[a.priority] - priorityOrder[b.priority];
              }
              return a.time.localeCompare(b.time);
          });

          // Display tasks
          tasksList.innerHTML = tasks.map((task, index) => createCalendarTaskHTML(task, index)).join('');

          // Add event listeners for checkboxes
          tasksList.querySelectorAll('.task-checkbox input').forEach((checkbox, index) => {
              checkbox.addEventListener('change', async (e) => {
                  try {
                      await apiCall(`/tasks/${tasks[index]._id}/toggle`, { method: 'PUT' });
                      const taskItem = checkbox.closest('.task-item');
                      taskItem.classList.toggle('completed', e.target.checked);
                      await loadTasksForSelectedDate();
                      await renderCalendar();
                  } catch (error) {
                      console.error('Failed to update task:', error);
                      e.target.checked = !e.target.checked;
                      showError('Failed to update task');
                  }
              });
          });
      }
  } catch (error) {
      console.error('Failed to load tasks:', error);
      showError('Failed to load tasks');
      tasksList.innerHTML = '<div class="error-message">Failed to load tasks</div>';
  }
}

function createCalendarTaskHTML(task, index) {
  return `
      <div class="task-item${task.completed ? ' completed' : ''}">
          <div class="task-content">
              <div class="task-title">${escapeHtml(task.title)}</div>
              <div class="task-details">
                  <span class="task-time">${task.time}</span>
                  <span class="task-priority ${task.priority}">${task.priority}</span>
                  <span class="task-status">${task.completed ? 'Completed' : 'Pending'}</span>
              </div>
          </div>
          <div class="task-actions">
              <label class="task-checkbox">
                  <input type="checkbox" ${task.completed ? 'checked' : ''}>
                  <span class="checkmark"></span>
              </label>
              <span class="task-number">${index + 1}</span>
          </div>
      </div>
  `;
}

// Calendar navigation
function previousMonth() {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  renderCalendar();
}

function nextMonth() {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  renderCalendar();
}

// Profile Page Initialization
function initializeProfilePage() {
  loadProfile();
  initializeProfileForm();
  initializePasswordForm();
  setActiveNavItem('profile');
}

async function loadProfile() {
  try {
    const data = await apiCall('/users/profile');
    displayProfile(data.user, data.stats);
  } catch (error) {
    console.error('Failed to load profile:', error);
    showError('Failed to load profile data');
  }
}

function displayProfile(user, stats) {
  // Update user info
  const nameEl = document.getElementById('profileName');
  const emailEl = document.getElementById('profileEmail');
  const avatarEl = document.getElementById('userAvatar');
  const phoneEl = document.getElementById('profilePhone');
  const locationEl = document.getElementById('profileLocation');
  const timezoneEl = document.getElementById('profileTimezone');
  
  if (nameEl) nameEl.value = user.name;
  if (emailEl) emailEl.value = user.email;
  if (avatarEl) avatarEl.textContent = user.name.charAt(0).toUpperCase();
  if (phoneEl) phoneEl.value = user.phone || '';
  if (locationEl) locationEl.value = user.location || '';
  if (timezoneEl) timezoneEl.value = user.timezone || '';
  
  // Update stats
  const totalTasksEl = document.getElementById('totalTasks');
  const completedTasksEl = document.getElementById('completedTasks');
  const upcomingTasksEl = document.getElementById('upcomingTasks');
  
  if (totalTasksEl) totalTasksEl.textContent = stats.totalTasks;
  if (completedTasksEl) completedTasksEl.textContent = stats.completedTasks;
  if (upcomingTasksEl) upcomingTasksEl.textContent = stats.upcomingTasks;
}

function initializeProfileForm() {
  const profileForm = document.getElementById('profileForm');
  if (!profileForm) return;
  
  profileForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const name = document.getElementById('profileName').value.trim();
    const email = document.getElementById('profileEmail').value.trim();
    const phone = document.getElementById('profilePhone').value.trim();
    const location = document.getElementById('profileLocation').value.trim();
    const timezone = document.getElementById('profileTimezone').value;
    const submitBtn = document.getElementById('updateProfileBtn');
    
    if (!name || !email) {
      showError('Please fill in all required fields');
      return;
    }
    
    try {
      showLoading(submitBtn, 'Updating...');
      hideError();
      
      const data = await apiCall('/users/profile', {
        method: 'PUT',
        body: JSON.stringify({ 
          name, 
          email,
          phone,
          location,
          timezone
        })
      });
      
      // Update local user data
      currentUser = data.user;
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      
      showSuccess('Profile updated successfully!');
      
      // Update navigation if needed
      updateNavigation();
    } catch (error) {
      showError(error.message);
    } finally {
      hideLoading(submitBtn, 'Update Profile');
    }
  });
}

function initializePasswordForm() {
  const passwordForm = document.getElementById('passwordForm');
  if (!passwordForm) return;

  passwordForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const submitBtn = document.getElementById('changePasswordBtn');

    // Validate passwords
    if (!currentPassword || !newPassword || !confirmPassword) {
      showError('Please fill in all password fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      showError('New passwords do not match');
      return;
    }

    // Validate password requirements
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      showError('New password does not meet the requirements');
      return;
    }

    try {
      showLoading(submitBtn, 'Changing password...');
      hideError();

      await apiCall('/users/change-password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      // Clear form
      passwordForm.reset();
      showSuccess('Password changed successfully');
    } catch (error) {
      showError(error.message || 'Failed to change password. Please try again.');
    } finally {
      hideLoading(submitBtn, 'Change Password');
    }
  });
}

// Navigation Functions
function initializeNavigation() {
  // Update user display
  updateNavigation();
  
  // Add logout functionality
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }
  
  // Add calendar navigation if on calendar page
  const prevBtn = document.getElementById('prevMonth');
  const nextBtn = document.getElementById('nextMonth');
  
  if (prevBtn) prevBtn.addEventListener('click', previousMonth);
  if (nextBtn) nextBtn.addEventListener('click', nextMonth);
}

function updateNavigation() {
  const userNameEl = document.getElementById('userName');
  const userAvatarEl = document.getElementById('userAvatar');
  
  if (currentUser) {
    if (userNameEl) userNameEl.textContent = currentUser.name;
    if (userAvatarEl) userAvatarEl.textContent = currentUser.name.charAt(0).toUpperCase();
  }
}

function setActiveNavItem(page) {
  // Remove active class from all nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
  });
  
  // Add active class to current page link
  const activeLink = document.querySelector(`.nav-link[href*="${page}"]`);
  if (activeLink) {
    activeLink.classList.add('active');
  }
}

// Utility Functions
function formatDateForInput(date) {
  return date.toISOString().split('T')[0];
}

function formatDateForAPI(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateDisplay(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function isToday(date) {
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

function isSameDate(date1, date2) {
  return date1.toDateString() === date2.toDateString();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// UI Helper Functions
function showError(message) {
  const errorEl = document.getElementById('error');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
    errorEl.classList.add('alert', 'alert-danger');
  }
}

function hideError() {
  const errorEl = document.getElementById('error');
  if (errorEl) {
    errorEl.classList.add('hidden');
  }
}

function showSuccess(message) {
  const successEl = document.getElementById('success');
  if (successEl) {
    successEl.textContent = message;
    successEl.classList.remove('hidden');
    successEl.classList.add('alert', 'alert-success');
    
    // Auto hide after 3 seconds
    setTimeout(() => {
      successEl.classList.add('hidden');
    }, 3000);
  }
}

function showLoading(button, text) {
  if (button) {
    button.disabled = true;
    button.innerHTML = `<span class="loading"><span class="spinner"></span>${text}</span>`;
  }
}

function hideLoading(button, originalText) {
  if (button) {
    button.disabled = false;
    button.innerHTML = originalText;
  }
}

// Export functions for global access
window.logout = logout;
window.previousMonth = previousMonth;
window.nextMonth = nextMonth;

// Add these functions to handle task actions globally
window.toggleTaskCompletion = async function(taskId) {
  try {
    await apiCall(`/tasks/${taskId}/toggle`, {
      method: 'PATCH'
    });
    
    // Refresh the calendar and tasks display
    await renderCalendar();
    await loadTasksForSelectedDate();
    
    showSuccess('Task status updated successfully');
  } catch (error) {
    console.error('Failed to toggle task:', error);
    showError('Failed to update task status');
  }
};

window.deleteTask = async function(taskId) {
  if (!confirm('Are you sure you want to delete this task?')) {
    return;
  }
  
  try {
    await apiCall(`/tasks/${taskId}`, {
      method: 'DELETE'
    });
    
    // Refresh the calendar and tasks display
    await renderCalendar();
    await loadTasksForSelectedDate();
    
    showSuccess('Task deleted successfully');
  } catch (error) {
    console.error('Failed to delete task:', error);
    showError('Failed to delete task');
  }
};

// Add Edit Modal Functions
function addEditModalToPage() {
  const modalHtml = `
    <div id="editTaskModal" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Edit Task</h2>
          <button type="button" class="modal-close" id="closeEditModal">&times;</button>
        </div>
        <form id="editTaskForm">
          <div class="form-group">
            <label for="editTaskTitle">Task Title</label>
            <input type="text" id="editTaskTitle" class="form-control" required>
          </div>
          <div class="form-group">
            <label for="editTaskDescription">Description</label>
            <textarea id="editTaskDescription" class="form-control" rows="3"></textarea>
          </div>
          <div class="form-group">
            <label for="editTaskDate">Date</label>
            <input type="date" id="editTaskDate" class="form-control" required>
          </div>
          <div class="form-group">
            <label for="editTaskTime">Time</label>
            <div class="time-input-group">
              <select id="editTaskHour" class="form-control" required>
                ${Array.from({length: 12}, (_, i) => i + 1)
                  .map(h => `<option value="${h}">${h.toString().padStart(2, '0')}</option>`)
                  .join('')}
              </select>
              <select id="editTaskMinute" class="form-control" required>
                ${Array.from({length: 60}, (_, i) => i)
                  .map(m => `<option value="${m.toString().padStart(2, '0')}">${m.toString().padStart(2, '0')}</option>`)
                  .join('')}
              </select>
              <select id="editTaskPeriod" class="form-control" required>
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label for="editTaskPriority">Priority</label>
            <select id="editTaskPriority" class="form-control" required>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">Save Changes</button>
            <button type="button" class="btn btn-secondary" id="cancelEditTask">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function initializeEditFunctionality() {
  const modal = document.getElementById('editTaskModal');
  const closeBtn = document.getElementById('closeEditModal');
  const cancelBtn = document.getElementById('cancelEditTask');
  const editForm = document.getElementById('editTaskForm');

  let currentTaskId = null;

  // Close modal functions
  function closeModal() {
    modal.style.display = 'none';
    editForm.reset();
    currentTaskId = null;
  }

  closeBtn.onclick = closeModal;
  cancelBtn.onclick = closeModal;
  
  window.onclick = function(event) {
    if (event.target === modal) {
      closeModal();
    }
  };

  // Edit form submission
  editForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    if (!currentTaskId) return;

    const title = document.getElementById('editTaskTitle').value;
    const description = document.getElementById('editTaskDescription').value;
    const date = document.getElementById('editTaskDate').value;
    const hour = document.getElementById('editTaskHour').value;
    const minute = document.getElementById('editTaskMinute').value;
    const period = document.getElementById('editTaskPeriod').value;
    const priority = document.getElementById('editTaskPriority').value;

    const time = `${hour}:${minute} ${period}`;

    try {
      await apiCall(`/tasks/${currentTaskId}`, {
        method: 'PUT',
        body: JSON.stringify({
          title,
          description,
          date,
          time,
          priority
        })
      });

      closeModal();
      showSuccess('Task updated successfully');
      
      // Refresh tasks display
      if (window.location.pathname.includes('task.html')) {
        await loadAndDisplayTodaysTasks();
      } else if (window.location.pathname.includes('calendar.html')) {
        await loadTasksForSelectedDate();
        await renderCalendar();
      }
    } catch (error) {
      showError(error.message || 'Failed to update task');
    }
  });

  // Add edit functionality to task items
  window.editTask = async function(taskId) {
    try {
      const task = await apiCall(`/tasks/${taskId}`);
      if (!task) throw new Error('Task not found');

      currentTaskId = taskId;
      
      // Parse time
      const [time, period] = task.time.split(' ');
      const [hour, minute] = time.split(':');

      // Fill form
      document.getElementById('editTaskTitle').value = task.title;
      document.getElementById('editTaskDescription').value = task.description || '';
      document.getElementById('editTaskDate').value = task.date;
      document.getElementById('editTaskHour').value = parseInt(hour);
      document.getElementById('editTaskMinute').value = minute;
      document.getElementById('editTaskPeriod').value = period;
      document.getElementById('editTaskPriority').value = task.priority;

      // Show modal
      modal.style.display = 'block';
    } catch (error) {
      showError('Failed to load task details');
    }
  };
}
