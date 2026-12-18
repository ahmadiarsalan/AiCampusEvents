const express = require('express');
const db = require('../config/database');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const notifications = db.prepare('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 100').all(req.user.id);
  res.json(notifications);
});
router.get('/unread-count', requireAuth, (req, res) => {
  const count = db.prepare('SELECT COUNT(*) count FROM notifications WHERE user_id=? AND is_read=0').get(req.user.id).count;
  res.json({ count });
});
router.post('/:id/read', requireAuth, (req, res) => {
  const result = db.prepare('UPDATE notifications SET is_read=1 WHERE id=? AND user_id=?').run(req.params.id, req.user.id);
  if (!result.changes) return res.status(404).json({ message: 'Notification not found' });
  res.json({ message: 'Marked as read' });
});
router.post('/read-all', requireAuth, (req, res) => {
  db.prepare('UPDATE notifications SET is_read=1 WHERE user_id=?').run(req.user.id);
  res.json({ message: 'All notifications marked as read' });
});
module.exports = router;
