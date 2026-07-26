const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key';
const JWT_EXPIRE = process.env.JWT_EXPIRE || '24h';
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'your_super_secret_refresh_token_key';
const REFRESH_TOKEN_EXPIRE = process.env.REFRESH_TOKEN_EXPIRE || '7d';
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signAccessToken = (user, sessionToken) =>
  jwt.sign({ sub: user._id.toString(), sid: sessionToken }, JWT_SECRET, { expiresIn: JWT_EXPIRE });

const signRefreshToken = (user, sessionToken) =>
  jwt.sign({ sub: user._id.toString(), sid: sessionToken }, REFRESH_TOKEN_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRE
  });

const createSession = async (user, req) => {
  const sessionToken = crypto.randomBytes(32).toString('hex');
  const refreshToken = signRefreshToken(user, sessionToken);

  const session = await Session.create({
    user: user._id,
    sessionToken,
    refreshToken,
    userAgent: req.get('user-agent') || 'unknown',
    ipAddress: req.ip || 'unknown',
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS)
  });

  return { session, refreshToken, accessToken: signAccessToken(user, sessionToken) };
};

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { username, email, password, passwordConfirm, firstName, lastName } = req.body || {};

    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: 'username, email and password are required' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    }
    if (passwordConfirm !== undefined && password !== passwordConfirm) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with that email or username already exists' });
    }

    const user = await User.create({ username, email, password, firstName, lastName });
    const { accessToken, refreshToken } = await createSession(user, req);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { user: user.toSafeObject(), accessToken, refreshToken }
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const { accessToken, refreshToken } = await createSession(user, req);

    res.json({
      success: true,
      message: 'Login successful',
      data: { user: user.toSafeObject(), accessToken, refreshToken }
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/refresh-token
const refreshToken = async (req, res, next) => {
  try {
    const token = (req.body || {}).refreshToken;
    if (!token) {
      return res.status(400).json({ success: false, message: 'refreshToken is required' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, REFRESH_TOKEN_SECRET);
    } catch (err) {
      return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
    }

    const session = await Session.findOne({ sessionToken: decoded.sid, isActive: true });
    if (!session || session.refreshToken !== token) {
      return res.status(401).json({ success: false, message: 'Session has been revoked' });
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User no longer exists' });
    }

    session.lastActivityAt = new Date();
    await session.save();

    res.json({
      success: true,
      message: 'Token refreshed',
      data: { accessToken: signAccessToken(user, session.sessionToken) }
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout
const logout = async (req, res, next) => {
  try {
    if (req.session) {
      req.session.isActive = false;
      await req.session.save();
    }
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
const me = async (req, res) => {
  res.json({ success: true, data: { user: req.user.toSafeObject() } });
};

module.exports = { register, login, refreshToken, logout, me, signAccessToken };
