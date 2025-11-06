// server.js
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./db_config'); // Our MySQL connection
const uuid = require('uuid'); // <<< NEW: Import uuid for session IDs

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true })); // for parsing application/x-www-form-urlencoded
app.use(bodyParser.json()); // for parsing application/json
app.use(express.static(path.join(__dirname, 'public'))); // Serve static files (HTML, CSS, JS)

// -------------------------------------------------------------------
// <<< NEW CODE: Admin Setup and Authentication Logic >>>
// -------------------------------------------------------------------

// --- SIMPLE HARDCODED ADMIN CREDENTIALS (for demonstration) ---
const ADMIN_USERNAME = 'admin-csaa'; 
const ADMIN_PASSWORD = 'csaa-2025-ALI'; 

// Simple in-memory session object
const sessions = {}; 

// Check Authentication Middleware
const checkAuth = (req, res, next) => {
    // Session ID is expected in the 'Authorization' header
    const sessionId = req.headers['authorization'];
    
    // Check if the session ID exists and is valid
    if (sessions[sessionId] && sessions[sessionId].username === ADMIN_USERNAME) {
        next(); // Proceed to the next middleware or route handler
    } else {
        // Send a 403 Forbidden status if not authenticated
        res.status(403).json({ error: 'Access Denied. Please log in.' });
    }
};

// 2. Admin Login (POST /login)
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    // Check credentials
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        // Successful login
        const sessionId = uuid.v4(); // Generate a unique session ID
        
        // Store session data
        sessions[sessionId] = { username: username, timestamp: Date.now() };

        // Send the session ID back to the client
        return res.json({ success: true, sessionId: sessionId });
    } else {
        // Failed login
        return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }
});


// -------------------------------------------------------------------
// <<< END NEW CODE >>>
// -------------------------------------------------------------------

// --- ROUTES ---

// 1. Employee Registration (POST /register)
app.post('/register', (req, res) => {
    const { fullName, country, salary, position } = req.body;

    // Basic server-side validation (You'd want more robust validation)
    if (!fullName || !country || !salary || !position) {
        return res.status(400).send('All fields are required.');
    }

    const sql = 'INSERT INTO employees (full_name, country, salary, position) VALUES (?, ?, ?, ?)';
    const values = [fullName, country, salary, position];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error('Error inserting data: ' + err.message);
            return res.status(500).send('Error registering employee.');
        }
        console.log(`Employee registered with ID: ${result.insertId}`);
        // Redirect to a success page or the form page
        res.redirect('/?success=true');
    });
});

// 2. PROTECTED Admin View - Fetch All Employees (GET /api/employees)
// We add the checkAuth middleware here to protect the route!
// This replaces your original unprotected app.get('/api/employees', ...)
app.get('/api/employees', checkAuth, (req, res) => { 
    
    const sql = 'SELECT id, full_name, country, salary, position, DATE_FORMAT(registration_date, "%Y-%m-%d %H:%i") as registration_date FROM employees ORDER BY registration_date DESC';
    
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching data: ' + err.message);
            return res.status(500).json({ error: 'Error fetching employee data' });
        }
        res.json(results); // Send employee data as JSON
    });
});


// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});