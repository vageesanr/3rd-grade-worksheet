const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3005;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.'));

// Initialize database
const db = new sqlite3.Database('./learning_data.db', (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('Connected to SQLite database');
        initDatabase();
    }
});

// Create tables
function initDatabase() {
    db.run(`CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        grade TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS worksheets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER,
        subject TEXT NOT NULL,
        topic TEXT NOT NULL,
        questions TEXT NOT NULL,
        answers TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES students(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS worksheet_attempts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        worksheet_id INTEGER,
        student_id INTEGER,
        user_answers TEXT NOT NULL,
        score INTEGER,
        total_questions INTEGER,
        time_spent INTEGER,
        completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (worksheet_id) REFERENCES worksheets(id),
        FOREIGN KEY (student_id) REFERENCES students(id)
    )`);

    // Insert default student if none exists
    db.get('SELECT COUNT(*) as count FROM students', (err, row) => {
        if (!err && row.count === 0) {
            db.run(`INSERT INTO students (name, grade) VALUES (?, ?)`, 
                ['Student', '4th Grade']);
        }
    });
}

// API Routes

// Get or create student
app.get('/api/student', (req, res) => {
    db.get('SELECT * FROM students ORDER BY id DESC LIMIT 1', (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(row || { id: 1, name: 'Student', grade: '4th Grade' });
        }
    });
});

// Update student info
app.put('/api/student/:id', (req, res) => {
    const { name, grade } = req.body;
    db.run('UPDATE students SET name = ?, grade = ? WHERE id = ?',
        [name, grade, req.params.id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json({ success: true, changes: this.changes });
            }
        }
    );
});

// Save worksheet
app.post('/api/worksheets', (req, res) => {
    const { student_id, subject, topic, questions, answers } = req.body;
    
    db.run(`INSERT INTO worksheets (student_id, subject, topic, questions, answers) 
            VALUES (?, ?, ?, ?, ?)`,
        [student_id, subject, topic, JSON.stringify(questions), JSON.stringify(answers)],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json({ 
                    success: true, 
                    worksheet_id: this.lastID 
                });
            }
        }
    );
});

// Save worksheet attempt
app.post('/api/attempts', (req, res) => {
    const { worksheet_id, student_id, user_answers, score, total_questions, time_spent } = req.body;
    
    db.run(`INSERT INTO worksheet_attempts 
            (worksheet_id, student_id, user_answers, score, total_questions, time_spent) 
            VALUES (?, ?, ?, ?, ?, ?)`,
        [worksheet_id, student_id, JSON.stringify(user_answers), score, total_questions, time_spent],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json({ 
                    success: true, 
                    attempt_id: this.lastID 
                });
            }
        }
    );
});

// Get student progress
app.get('/api/progress/:student_id', (req, res) => {
    const studentId = req.params.student_id;
    
    db.all(`SELECT 
                w.subject,
                w.topic,
                COUNT(a.id) as attempts,
                AVG(a.score) as avg_score,
                MAX(a.score) as best_score,
                SUM(a.time_spent) as total_time
            FROM worksheet_attempts a
            JOIN worksheets w ON a.worksheet_id = w.id
            WHERE a.student_id = ?
            GROUP BY w.subject, w.topic
            ORDER BY w.subject, w.topic`,
        [studentId],
        (err, rows) => {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json(rows);
            }
        }
    );
});

// Get recent attempts
app.get('/api/recent-attempts/:student_id', (req, res) => {
    const studentId = req.params.student_id;
    const limit = req.query.limit || 10;
    
    db.all(`SELECT 
                a.*,
                w.subject,
                w.topic
            FROM worksheet_attempts a
            JOIN worksheets w ON a.worksheet_id = w.id
            WHERE a.student_id = ?
            ORDER BY a.completed_at DESC
            LIMIT ?`,
        [studentId, limit],
        (err, rows) => {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json(rows);
            }
        }
    );
});

// Get analytics summary
app.get('/api/analytics/:student_id', (req, res) => {
    const studentId = req.params.student_id;
    
    const queries = {
        totalAttempts: `SELECT COUNT(*) as count FROM worksheet_attempts WHERE student_id = ?`,
        avgScore: `SELECT AVG(score * 100.0 / total_questions) as avg FROM worksheet_attempts WHERE student_id = ?`,
        totalTime: `SELECT SUM(time_spent) as total FROM worksheet_attempts WHERE student_id = ?`,
        bySubject: `SELECT 
                        w.subject,
                        COUNT(a.id) as attempts,
                        AVG(a.score * 100.0 / a.total_questions) as avg_score
                    FROM worksheet_attempts a
                    JOIN worksheets w ON a.worksheet_id = w.id
                    WHERE a.student_id = ?
                    GROUP BY w.subject`,
        recentTrend: `SELECT 
                        DATE(completed_at) as date,
                        AVG(score * 100.0 / total_questions) as avg_score,
                        COUNT(*) as attempts
                    FROM worksheet_attempts
                    WHERE student_id = ?
                    GROUP BY DATE(completed_at)
                    ORDER BY date DESC
                    LIMIT 7`
    };
    
    const results = {};
    let completed = 0;
    const total = Object.keys(queries).length;
    
    Object.entries(queries).forEach(([key, query]) => {
        db.all(query, [studentId], (err, rows) => {
            if (!err) {
                results[key] = key === 'totalAttempts' || key === 'avgScore' || key === 'totalTime' 
                    ? rows[0] 
                    : rows;
            }
            completed++;
            if (completed === total) {
                res.json(results);
            }
        });
    });
});

// Serve analytics page
app.get('/analytics', (req, res) => {
    res.sendFile(path.join(__dirname, 'analytics.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📊 Analytics available at http://localhost:${PORT}/analytics`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('Database connection closed');
        process.exit(0);
    });
});
