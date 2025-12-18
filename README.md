# Home Dashboard

A modular home dashboard system with a notification service and browser-based UI.

## Architecture

- **Notification Service** — REST API for storing and serving notifications
- **Dashboard UI** — Browser-based slideshow interface

## Quick Start

### 1. Start the Notification Service

```bash
cd notification-service
npm install
npm start
```

The API runs on `http://localhost:3000` by default. Set the `PORT` environment variable to change it.

### 2. Open the Dashboard

Open `dashboard-ui/index.html` in your browser. No build step required.

If the notification service runs on a different URL, edit `API_BASE_URL` at the top of `dashboard-ui/app.js`.

## API Endpoints

| Method | Path            | Description                          |
|--------|-----------------|--------------------------------------|
| GET    | /notifications  | Returns all notifications (newest first) |
| POST   | /notifications  | Creates a new notification           |

### Notification Shape

```json
{
  "id": "uuid-v4",
  "title": "string",
  "message": "string",
  "severity": "info | warning | critical",
  "created_at": "ISO 8601 timestamp",
  "read": false
}
```

### Example: Create a Notification

```bash
curl -X POST http://localhost:3000/notifications \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Alert", "message": "This is a test", "severity": "info"}'
```

## Project Structure

```
home-dashboard/
├── notification-service/
│   ├── package.json
│   ├── index.js
│   └── data/
│       └── notifications.json
├── dashboard-ui/
│   ├── index.html
│   ├── style.css
│   └── app.js
└── README.md
```

