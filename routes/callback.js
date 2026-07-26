const crypto = require('crypto');
const express = require('express');
const OAuthClient = require('../models/OAuthClient');
const { protect } = require('../middleware/auth');
const { signAccessToken } = require('../controllers/authController');

const router = express.Router();

// Short-lived authorization codes (10 minutes). In production these should
// live in a shared store such as Redis so multiple instances can validate them.
const CODE_TTL_MS = 10 * 60 * 1000;
const authorizationCodes = new Map();

const pruneExpiredCodes = () => {
  const now = Date.now();
  for (const [code, entry] of authorizationCodes) {
    if (entry.expiresAt <= now) authorizationCodes.delete(code);
  }
};

// POST /callback/authorize
// Called by the authorize page once the logged-in user approves the client.
router.post('/authorize', protect, async (req, res, next) => {
  try {
    const { client_id: clientId, redirect_uri: redirectUri, state } = req.body || {};

    if (!clientId || !redirectUri) {
      return res.status(400).json({ success: false, message: 'client_id and redirect_uri are required' });
    }

    const client = await OAuthClient.findOne({ clientId, isActive: true });
    if (!client) {
      return res.status(400).json({ success: false, message: 'Unknown OAuth client' });
    }
    if (!client.isValidRedirectUri(redirectUri)) {
      return res.status(400).json({ success: false, message: 'redirect_uri is not registered for this client' });
    }

    pruneExpiredCodes();
    const code = crypto.randomBytes(24).toString('hex');
    authorizationCodes.set(code, {
      userId: req.user._id.toString(),
      sessionToken: req.session ? req.session.sessionToken : null,
      clientId,
      redirectUri,
      expiresAt: Date.now() + CODE_TTL_MS
    });

    const url = new URL(redirectUri);
    url.searchParams.set('code', code);
    if (state) url.searchParams.set('state', state);

    res.json({ success: true, data: { code, redirectUrl: url.toString() } });
  } catch (err) {
    next(err);
  }
});

// GET /callback
// OAuth callback endpoint: exchanges the authorization code for an access token.
router.get('/', async (req, res, next) => {
  try {
    const { code, error, state } = req.query;

    if (error) {
      return res.status(400).json({ success: false, message: `Authorization failed: ${error}` });
    }
    if (!code) {
      return res.status(400).json({ success: false, message: 'Missing authorization code' });
    }

    pruneExpiredCodes();
    const entry = authorizationCodes.get(code);
    if (!entry) {
      return res.status(400).json({ success: false, message: 'Invalid or expired authorization code' });
    }
    authorizationCodes.delete(code);

    const User = require('../models/User');
    const user = await User.findById(entry.userId);
    if (!user) {
      return res.status(400).json({ success: false, message: 'User no longer exists' });
    }

    const accessToken = signAccessToken(user, entry.sessionToken);

    res.json({
      success: true,
      message: 'Authorization successful',
      data: { accessToken, tokenType: 'Bearer', state: state || null, user: user.toSafeObject() }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
