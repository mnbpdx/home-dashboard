const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'notifications.json');

// Middleware
app.use(cors());
app.use(express.json());

// Ensure data directory and file exist
function ensureDataFile() {
  const dataDir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]', 'utf8');
  }
}

// Read notifications from file
function readNotifications() {
  ensureDataFile();
  const data = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(data);
}

// Write notifications to file
function writeNotifications(notifications) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(notifications, null, 2), 'utf8');
}

// GET /notifications - Returns all notifications (newest first)
app.get('/notifications', (req, res) => {
  try {
    const notifications = readNotifications();
    // Sort by created_at descending (newest first)
    notifications.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(notifications);
  } catch (error) {
    console.error('Error reading notifications:', error);
    res.status(500).json({ error: 'Failed to read notifications' });
  }
});

// POST /notifications - Creates a new notification
app.post('/notifications', (req, res) => {
  try {
    const { title, message, severity = 'info' } = req.body;

    // Validate required fields
    if (!title || !message) {
      return res.status(400).json({ error: 'Title and message are required' });
    }

    // Validate severity
    const validSeverities = ['info', 'warning', 'critical'];
    if (!validSeverities.includes(severity)) {
      return res.status(400).json({ 
        error: `Invalid severity. Must be one of: ${validSeverities.join(', ')}` 
      });
    }

    const notification = {
      id: uuidv4(),
      title,
      message,
      severity,
      created_at: new Date().toISOString(),
      read: false
    };

    const notifications = readNotifications();
    notifications.push(notification);
    writeNotifications(notifications);

    res.status(201).json(notification);
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({ error: 'Failed to create notification' });
  }
});

app.listen(PORT, () => {
  console.log(`Notification service running on http://localhost:${PORT}`);
});

