# Learning Adventure 🌈

An interactive learning app for 3rd-4th grade students with progress tracking and analytics.

## Features

- 📚 **Multiple Subjects**: Math and Reading
- 🎯 **Various Topics**: 12 different topics covering key skills
- 🖨️ **Print Support**: Print worksheets for offline practice
- 📊 **Progress Tracking**: Automatic saving of all attempts
- 📈 **Analytics Dashboard**: Visual progress reports and trends
- 🎨 **Fun Design**: Colorful, engaging interface

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the server:**
   ```bash
   npm start
   ```

3. **Open in browser:**
   - Main app: http://localhost:3000
   - Analytics: http://localhost:3000/analytics

## How It Works

### Database
- Uses SQLite to store all data locally
- Three tables:
  - `students`: Student information
  - `worksheets`: Generated worksheet content
  - `worksheet_attempts`: Student answers and scores

### Features
- **Auto-save**: Every worksheet and attempt is automatically saved
- **Progress tracking**: View scores, time spent, and improvement over time
- **Analytics**: See performance by subject, topic, and date
- **Print-friendly**: Clean print layout for paper worksheets

## API Endpoints

- `GET /api/student` - Get student info
- `PUT /api/student/:id` - Update student info
- `POST /api/worksheets` - Save new worksheet
- `POST /api/attempts` - Save worksheet attempt
- `GET /api/progress/:student_id` - Get progress by topic
- `GET /api/recent-attempts/:student_id` - Get recent attempts
- `GET /api/analytics/:student_id` - Get analytics summary

## Development

For development with auto-reload:
```bash
npm run dev
```

## Data Storage

All data is stored in `learning_data.db` in the project directory.
