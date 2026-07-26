const express = require('express');
const { getUser, updateProfile, changePassword, deleteAccount } = require('../controllers/userController');
const {
  listSessions,
  revokeSession,
  revokeAllSessions,
  updateActivity
} = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// Session management (registered before /:id so "sessions" is not treated as an id)
router.get('/sessions/list', listSessions);
router.post('/sessions/revoke/:sessionToken', revokeSession);
router.post('/sessions/revoke-all', revokeAllSessions);
router.post('/sessions/activity', updateActivity);

// Profile management
router.put('/profile/update', updateProfile);
router.post('/password/change', changePassword);
router.delete('/account/delete', deleteAccount);
router.get('/:id', getUser);

module.exports = router;
