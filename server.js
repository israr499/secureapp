// server.js
const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory user store
const users = new Map();

// Register API
app.post('/api/register', (req, res) => {
  const { username, email, password } = req.body;

  if (!username || username.trim().length < 3)
    return res.json({ success: false, message: 'Username must be at least 3 characters.' });
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.json({ success: false, message: 'Invalid email address.' });
  if (!password || password.length < 8)
    return res.json({ success: false, message: 'Password must be at least 8 characters.' });
  if (users.has(email))
    return res.json({ success: false, message: 'User with this email already exists.' });

  users.set(email, { username: username.trim(), email, password });
  res.json({ success: true, message: 'Account created successfully!' });
});

// Login API
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.json({ success: false, message: 'Email and password are required.' });

  const user = users.get(email);
  if (!user)
    return res.json({ success: false, message: 'No user found with this email.' });
  if (user.password !== password)
    return res.json({ success: false, message: 'Incorrect password.' });

  res.json({ success: true, message: `Welcome back, ${user.username}!` });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ SecureApp running at http://localhost:${PORT}`));

module.exports = app;
