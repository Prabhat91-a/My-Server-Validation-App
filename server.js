// server.js

// Import the express module, which is a web framework for Node.js
const express = require('express');
// Import the path module, which provides utilities for working with file and directory paths
const path = require('path');
// Create an instance of the express application
const app = express();
// Define the port number the server will listen on
const port = 3000;

// --- Temporary Server-Side Storage ---
// This array will hold our "registered users" in memory.
// IMPORTANT: Data stored here is temporary and will be lost every time the server restarts.
const registeredUsers = [];

// --- Middleware Setup ---

// Set the view engine to EJS (Embedded JavaScript templates)
// EJS will be used to render dynamic HTML on the server-side
app.set('view engine', 'ejs');
// Set the directory where EJS template files are located
// path.join(__dirname, 'views') creates an absolute path to the 'views' folder
app.set('views', path.join(__dirname, 'views'));

// Middleware to parse URL-encoded bodies (for form data submitted via GET and POST)
// extended: true allows for rich objects and arrays to be encoded into the URL-encoded format
app.use(express.urlencoded({ extended: true }));
// Middleware to parse JSON bodies (if you were sending JSON data, e.g., from an API client)
app.use(express.json());
// Serve static files (like your index.html, CSS, client-side JS) from the current directory
// This makes 'index.html' directly accessible at the root URL if it's in the same directory as server.js
app.use(express.static(__dirname));

// --- Routes ---

// Route for the home page
// When a GET request is made to the root URL ('/'), render the 'index.ejs' template
app.get('/', (req, res) => {
    // Render the 'index.ejs' file. No data is passed initially.
    res.render('index');
});

// Endpoint to handle GET form submissions
// This route will be hit when the form with method="GET" and action="/submit-get" is submitted
app.get('/submit-get', (req, res) => {
    // Extract the 'name' parameter from the query string (e.g., /submit-get?name=John)
    const userName = req.query.name || 'Guest'; // Default to 'Guest' if name is not provided

    console.log(`GET request received. Name: ${userName}`);

    // Render the 'get-response.ejs' template, passing the userName as data
    // This demonstrates server-side rendering: the server generates HTML with dynamic content
    res.render('get-response', { name: userName });
});

// Endpoint to handle POST form submissions
// This route will be hit when the form with method="POST" and action="/submit-post" is submitted
app.post('/submit-post', (req, res) => {
    // Extract the 'message' parameter from the request body
    // express.urlencoded() middleware parses the body and makes it available in req.body
    const userMessage = req.body.message || 'No message provided'; // Default if message is not provided

    console.log(`POST request received. Message: ${userMessage}`);

    // Render the 'post-response.ejs' template, passing the userMessage as data
    // This further demonstrates server-side rendering with POST data
    res.render('post-response', { message: userMessage });
});

// --- New Endpoint for User Registration with Server-Side Validation ---
app.post('/register', (req, res) => {
    const { username, email, password, confirmPassword, age } = req.body;
    const errors = {}; // Object to store validation errors

    // Server-side Validation Logic
    if (!username || username.trim() === '') {
        errors.username = 'Username is required.';
    } else if (username.length < 3) {
        errors.username = 'Username must be at least 3 characters.';
    }

    if (!email || email.trim() === '') {
        errors.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(email)) { // Basic email regex validation
        errors.email = 'Invalid email format.';
    }

    if (!password || password === '') {
        errors.password = 'Password is required.';
    } else if (password.length < 6) {
        errors.password = 'Password must be at least 6 characters.';
    }

    if (!confirmPassword || confirmPassword === '') {
        errors.confirmPassword = 'Confirm password is required.';
    } else if (password !== confirmPassword) {
        errors.confirmPassword = 'Passwords do not match.';
    }

    const ageNum = parseInt(age, 10); // Convert age to a number
    if (!age || isNaN(ageNum)) {
        errors.age = 'Age is required and must be a number.';
    } else if (ageNum < 18) {
        errors.age = 'You must be 18 or older to register.';
    }

    // Check if there are any validation errors
    if (Object.keys(errors).length > 0) {
        console.log('Server-side validation failed:', errors);
        // If validation fails, re-render a result page with errors
        res.render('registration-result', {
            success: false,
            errors: errors,
            formData: { username, email, age } // Optionally send back valid data to pre-fill form
        });
    } else {
        // If validation succeeds, store the user data in our temporary array
        const newUser = {
            id: registeredUsers.length + 1, // Simple ID generation (not robust for real apps)
            username: username,
            email: email,
            age: ageNum,
            registrationDate: new Date().toISOString() // Store registration timestamp
        };
        registeredUsers.push(newUser); // Add the new user to our in-memory list
        console.log('New user registered:', newUser);
        console.log('Current registered users:', registeredUsers);

        // Render a success page, passing the new user data
        res.render('registration-result', {
            success: true,
            user: newUser,
            errors: {} // No errors on success
        });
    }
});

// --- Server Start ---

// Start the server and listen for incoming requests on the defined port
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log('Open your browser and navigate to http://localhost:3000');
});
