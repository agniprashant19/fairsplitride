const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/UserModel');
const ReviewModel = require('../models/ReviewModel');
const { getDb } = require('../config/db');
const { authenticate, getJwtSecret } = require('../middleware/auth');

const router = express.Router();

function issueToken(user) {
  return jwt.sign({ userId: user.id, role: user.role }, getJwtSecret(), { expiresIn: '7d' });
}

router.post('/register', (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      gender,
      role = 'passenger',
      vehicleInfo = '',
      emergencyContactName = '',
      emergencyContactPhone = '',
    } = req.body;

    if (!name || !email || !password || !phone || !gender) {
      return res.status(400).json({ error: 'Name, email, password, phone, and gender are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }
    if (!['female', 'male', 'other'].includes(gender)) {
      return res.status(400).json({ error: 'Gender must be female, male, or other.' });
    }
    if (!['passenger', 'driver'].includes(role)) {
      return res.status(400).json({ error: 'Registration role must be passenger or driver.' });
    }
    if (role === 'driver' && !String(vehicleInfo).trim()) {
      return res.status(400).json({ error: 'Vehicle number and model are required for driver registration.' });
    }

    const existing = UserModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const created = UserModel.create({
      name,
      email,
      passwordHash,
      phone,
      gender,
      role,
      vehicleInfo,
      emergencyContactName,
      emergencyContactPhone,
    });

    const token = issueToken(created);
    return res.status(201).json({
      message: 'Registration successful.',
      token,
      user: UserModel.sanitizeUser(created, { includePrivate: true }),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to register user.' });
  }
});

router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = UserModel.findByEmail(email);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = issueToken(user);
    return res.json({
      message: 'Login successful.',
      token,
      user: UserModel.sanitizeUser(user, { includePrivate: true }),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to log in.' });
  }
});

router.get('/demo-accounts', (req, res) => {
  try {
    const db = getDb();
    const demoUsers = db
      .prepare('SELECT id, name, email, gender, role, verification_status, vehicle_info FROM users WHERE is_demo = 1 ORDER BY id ASC')
      .all();
    return res.json({ accounts: demoUsers });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load demo accounts.' });
  }
});

router.post('/demo-login', (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Demo account email is required.' });
    }
    const user = UserModel.findByEmail(email);
    if (!user || !user.is_demo) {
      return res.status(404).json({ error: 'Demo account not found.' });
    }
    const token = issueToken(user);
    return res.json({
      message: `Signed in as ${user.name}.`,
      token,
      user: UserModel.sanitizeUser(user, { includePrivate: true }),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Demo sign-in failed.' });
  }
});

router.get('/profile', authenticate, (req, res) => {
  const reviews = ReviewModel.findByUser(req.user.id);
  return res.json({
    user: UserModel.sanitizeUser(req.user, { includePrivate: true }),
    reviews,
  });
});

router.put('/profile', authenticate, (req, res) => {
  try {
    const {
      name,
      phone,
      emergencyContactName,
      emergencyContactPhone,
      hidePhoneFromCopassenger,
      vehicleInfo,
    } = req.body;

    if (name !== undefined && !String(name).trim()) {
      return res.status(400).json({ error: 'Name cannot be empty.' });
    }

    const updated = UserModel.updateProfile(req.user.id, {
      name,
      phone,
      emergencyContactName,
      emergencyContactPhone,
      hidePhoneFromCopassenger,
      vehicleInfo,
    });

    return res.json({
      message: 'Profile updated successfully.',
      user: UserModel.sanitizeUser(updated, { includePrivate: true }),
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update profile.' });
  }
});

module.exports = router;
