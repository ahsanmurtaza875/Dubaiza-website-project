require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());
app.use(express.static('public'));   // serves your website files

// 1. Connect to the database
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Database connected'))
  .catch(err => console.log('Database error:', err.message));

// 2. Describe what a user looks like in the database
const User = mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
}));

// 3. Sign up
app.post('/api/signup', async (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    const email = (req.body.email || '').toLowerCase().trim();
    const password = req.body.password || '';
    if (!name || !email || password.length < 6)
      return res.status(400).json({ error: 'invalid' });
    if (await User.findOne({ email }))
      return res.status(409).json({ error: 'exists' });
    const hashed = await bcrypt.hash(password, 10);   // scramble the password
    await User.create({ name, email, password: hashed });
    res.status(201).json({ ok: true });
  } catch (e) { res.status(500).json({ error: 'server' }); }
});

// 4. Log in
app.post('/api/login', async (req, res) => {
  try {
    const email = (req.body.email || '').toLowerCase().trim();
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(req.body.password || '', user.password)))
      return res.status(401).json({ error: 'wrong' });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, name: user.name });
  } catch (e) { res.status(500).json({ error: 'server' }); }
});

app.listen(3000, () => console.log('Open http://localhost:3000'));

app.listen(3000, () => console.log('Open http://localhost:3000'));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Running on port ' + PORT));
