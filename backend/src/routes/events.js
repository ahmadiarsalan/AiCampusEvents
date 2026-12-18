const express = require('express');
const eventService = require('../services/eventService');
const registrationService = require('../services/registrationService');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', (req, res) => res.json(eventService.listEvents(req.query)));
router.get('/admin/all', requireAdmin, (req, res) => {
  const events = require('../config/database').prepare(`SELECT e.*, (SELECT COUNT(*) FROM registrations r WHERE r.event_id=e.id AND r.status='confirmed') confirmed_count,
    (SELECT COUNT(*) FROM registrations r WHERE r.event_id=e.id AND r.status='waitlisted') waitlist_count
    FROM events e ORDER BY e.start_at ASC`).all();
  res.json(events);
});
router.get('/admin/stats', requireAdmin, (req, res) => {
  const db = require('../config/database');
  res.json({
    totalEvents: db.prepare('SELECT COUNT(*) count FROM events').get().count,
    confirmed: db.prepare("SELECT COUNT(*) count FROM registrations WHERE status='confirmed'").get().count,
    waitlisted: db.prepare("SELECT COUNT(*) count FROM registrations WHERE status='waitlisted'").get().count,
    users: db.prepare("SELECT COUNT(*) count FROM users WHERE role='student'").get().count,
    fullEvents: db.prepare(`SELECT COUNT(*) count FROM events e WHERE e.status='scheduled' AND
      (SELECT COUNT(*) FROM registrations r WHERE r.event_id=e.id AND r.status='confirmed') >= e.capacity`).get().count
  });
});
router.get('/mine/registrations', requireAuth, (req, res) => res.json(registrationService.myRegistrations(req.user.id)));
router.post('/', requireAdmin, (req, res, next) => {
  try { res.status(201).json(eventService.createEvent(req.body, req.user.id)); } catch (e) { next(e); }
});
router.get('/:id', (req, res, next) => {
  try { res.json(eventService.getEvent(req.params.id, req.session.user?.id)); } catch (e) { next(e); }
});
router.put('/:id', requireAdmin, (req, res, next) => {
  try { res.json(eventService.updateEvent(req.params.id, req.body)); } catch (e) { next(e); }
});
router.delete('/:id', requireAdmin, (req, res, next) => {
  try { res.json(eventService.deleteEvent(req.params.id)); } catch (e) { next(e); }
});
router.post('/:id/register', requireAuth, (req, res, next) => {
  try { res.status(201).json(registrationService.register(req.user.id, Number(req.params.id))); } catch (e) { next(e); }
});
router.delete('/:id/register', requireAuth, (req, res, next) => {
  try { res.json(registrationService.cancel(req.user.id, Number(req.params.id))); } catch (e) { next(e); }
});
router.get('/:id/participants', requireAdmin, (req, res, next) => {
  try { res.json(registrationService.participants(Number(req.params.id))); } catch (e) { next(e); }
});
module.exports = router;
