const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { readDB } = require('../utils/jsonDb');

exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (global.dbMode === 'json') {
      const db = readDB();
      const user = db.users.find(u => u._id === decoded.id);
      // Trust cryptographically valid JWTs even across ephemeral serverless instances
      req.user = user
        ? { id: user._id, ...user }
        : {
            id: decoded.id,
            _id: decoded.id,
            email: decoded.email || 'user@netflix.local',
            profilePic: '/assets/default_avatar.svg'
          };
      return next();
    }

    req.user = await User.findById(decoded.id);
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
  }
};
