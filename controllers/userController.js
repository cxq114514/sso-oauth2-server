const User = require('../models/User');
const Session = require('../models/Session');

// GET /api/user/:id
const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: { user: user.toSafeObject() } });
  } catch (err) {
    next(err);
  }
};

// PUT /api/user/profile/update
const updateProfile = async (req, res, next) => {
  try {
    const allowed = ['username', 'firstName', 'lastName'];
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        req.user[field] = req.body[field];
      }
    }
    await req.user.save();
    res.json({ success: true, message: 'Profile updated', data: { user: req.user.toSafeObject() } });
  } catch (err) {
    next(err);
  }
};

// POST /api/user/password/change
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'currentPassword and newPassword are required' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters' });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    // Revoke every other session so stolen tokens stop working after a password change.
    await Session.updateMany(
      { user: user._id, sessionToken: { $ne: req.session ? req.session.sessionToken : null } },
      { isActive: false }
    );

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/user/account/delete
const deleteAccount = async (req, res, next) => {
  try {
    await Session.deleteMany({ user: req.user._id });
    await User.deleteOne({ _id: req.user._id });
    res.json({ success: true, message: 'Account deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getUser, updateProfile, changePassword, deleteAccount };
