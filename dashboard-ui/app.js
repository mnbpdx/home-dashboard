// Configuration
const API_BASE_URL = 'http://localhost:3000';

// DOM Elements
const screens = document.querySelectorAll('.screen');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const currentScreenEl = document.getElementById('current-screen');
const totalScreensEl = document.getElementById('total-screens');
const notificationsList = document.getElementById('notifications-list');
const notificationCount = document.getElementById('notification-count');
const emptyState = document.getElementById('empty-state');

// State
let currentScreenIndex = 0;
const totalScreens = screens.length;

// Initialize
function init() {
  totalScreensEl.textContent = totalScreens;
  updateScreenIndicator();
  setupNavigation();
  fetchNotifications();
}

// Navigation
function setupNavigation() {
  prevBtn.addEventListener('click', () => navigateTo(currentScreenIndex - 1));
  nextBtn.addEventListener('click', () => navigateTo(currentScreenIndex + 1));
  
  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') navigateTo(currentScreenIndex - 1);
    if (e.key === 'ArrowRight') navigateTo(currentScreenIndex + 1);
  });
}

function navigateTo(index) {
  // Wrap around
  if (index < 0) index = totalScreens - 1;
  if (index >= totalScreens) index = 0;
  
  if (index === currentScreenIndex) return;
  
  const previousScreen = screens[currentScreenIndex];
  const nextScreen = screens[index];
  
  // Determine direction
  const goingForward = index > currentScreenIndex || 
    (currentScreenIndex === totalScreens - 1 && index === 0);
  
  // Remove previous classes and add exit animation
  previousScreen.classList.remove('active');
  previousScreen.classList.add(goingForward ? 'exit-left' : '');
  
  // Show new screen
  nextScreen.classList.remove('exit-left');
  nextScreen.classList.add('active');
  
  // Clean up exit class after animation
  setTimeout(() => {
    previousScreen.classList.remove('exit-left');
  }, 400);
  
  currentScreenIndex = index;
  updateScreenIndicator();
}

function updateScreenIndicator() {
  currentScreenEl.textContent = currentScreenIndex + 1;
}

// Notifications
async function fetchNotifications() {
  try {
    const response = await fetch(`${API_BASE_URL}/notifications`);
    if (!response.ok) throw new Error('Failed to fetch notifications');
    
    const notifications = await response.json();
    renderNotifications(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    showEmptyState();
  }
}

function renderNotifications(notifications) {
  notificationsList.innerHTML = '';
  
  if (notifications.length === 0) {
    showEmptyState();
    return;
  }
  
  hideEmptyState();
  updateNotificationCount(notifications.length);
  
  notifications.forEach((notification, index) => {
    const card = createNotificationCard(notification, index);
    notificationsList.appendChild(card);
  });
}

function createNotificationCard(notification, index) {
  const card = document.createElement('article');
  card.className = `notification-card ${notification.severity}`;
  card.style.animationDelay = `${index * 0.05}s`;
  
  card.innerHTML = `
    <div class="title">
      ${escapeHtml(notification.title)}
      <span class="severity-badge">${notification.severity}</span>
    </div>
    <p class="message">${escapeHtml(notification.message)}</p>
    <time class="timestamp">${formatTimestamp(notification.created_at)}</time>
  `;
  
  return card;
}

function updateNotificationCount(count) {
  const label = count === 1 ? 'alert' : 'alerts';
  notificationCount.textContent = `${count} ${label}`;
}

function showEmptyState() {
  emptyState.classList.add('visible');
  notificationsList.style.display = 'none';
  notificationCount.textContent = '0 alerts';
}

function hideEmptyState() {
  emptyState.classList.remove('visible');
  notificationsList.style.display = 'flex';
}

// Utilities
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatTimestamp(isoString) {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffSeconds < 60) return 'just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Start the app
document.addEventListener('DOMContentLoaded', init);

