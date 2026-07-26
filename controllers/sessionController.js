const Session = require('../models/Session');

// GET /api/user/sessions/list
const listSessions = async (req, res, next) => {
  try {
    const sessions = await Session.find({ user: req.user._id, isActive: true }).sort({ lastActivityAt: -1 });
    const current = req.session ? req.session.sessionToken : null;
    res.json({
      success: true,
      data: {
        sessions: sessions.map((s) => ({ ...s.toSafeObject(), isCurrent: s.sessionToken === current }))
      }
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/user/sessions/revoke/:sessionToken
const revokeSession = async (req, res, next) => {
  try {
    const session = await Session.findOne({ sessionToken: req.params.sessionToken, user: req.user._id });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }
    session.isActive = false;
    await session.save();
    res.json({ success: true, message: 'Session revoked' });
  } catch (err) {
    next(err);
  }
};

// POST /api/user/sessions/revoke-all
const revokeAllSessions = async (req, res, next) => {
  try {
    const result = await Session.updateMany({ user: req.user._id, isActive: true }, { isActive: false });
    res.json({ success: true, message: 'All sessions revoked', data: { revoked: result.modifiedCount } });
  } catch (err) {
    next(err);
  }
};

// POST /api/user/sessions/activity
const updateActivity = async (req, res, next) => {
  try {
    if (req.session) {
      req.session.lastActivityAt = new Date();
      await req.session.save();
    }
    res.json({ success: true, message: 'Activity updated' });
  } catch (err) {
    next(err);
  }
};

module.exports = { listSessions, revokeSession, revokeAllSessions, updateActivity };
