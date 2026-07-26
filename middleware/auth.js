const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key';

// Verifies the Bearer access token and attaches req.user / req.session.
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Not authenticated: missing Bearer token' });
    }

    const token = header.slice(7);

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      const message = err.name === 'TokenExpiredError' ? 'Access token expired' : 'Invalid access token';
      return res.status(401).json({ success: false, message });
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User no longer exists' });
    }

    if (decoded.sid) {
      const session = await Session.findOne({ sessionToken: decoded.sid, isActive: true });
      if (!session) {
        return res.status(401).json({ success: false, message: 'Session has been revoked' });
      }
      req.session = session;
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protect };
