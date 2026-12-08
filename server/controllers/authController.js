const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { readDB, writeDB } = require('../utils/jsonDb');

const sendTokenResponse = (user, statusCode, res) => {
  const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      email: user.email,
      profilePic: user.profilePic
    }
  });
};

exports.register = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (global.dbMode === 'json') {
      const db = readDB();
      if (db.users.find(u => u.email === email)) {
        return res.status(400).json({ success: false, error: 'User already exists' });
      }
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      const user = { _id: Date.now().toString(), email, password: hashedPassword, profilePic: '/assets/default_avatar.png' };
      db.users.push(user);
      writeDB(db);
      return sendTokenResponse(user, 201, res);
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, error: 'User already exists' });
    }

    const user = await User.create({ email, password });
    sendTokenResponse(user, 201, res);
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Please provide email and password' });
    }

    if (global.dbMode === 'json') {
      const db = readDB();
      const user = db.users.find(u => u.email === email);
      if (!user) {
        return res.status(401).json({ success: false, error: 'Invalid credentials' });
      }
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, error: 'Invalid credentials' });
      }
      return sendTokenResponse(user, 200, res);
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};
