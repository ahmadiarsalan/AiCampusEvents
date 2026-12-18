const db = require('../config/database');

const notify = db.prepare(`INSERT INTO notifications (user_id,type,message,event_id) VALUES (?,?,?,?)`);

function register(userId, eventId) {
  return db.transaction(() => {
    const event = db.prepare('SELECT * FROM events WHERE id=?').get(eventId);
    if (!event || event.status !== 'scheduled') throw Object.assign(new Error('Event unavailable'), { status: 404 });
    const existing = db.prepare('SELECT * FROM registrations WHERE user_id=? AND event_id=?').get(userId, eventId);
    if (existing && existing.status !== 'cancelled') throw Object.assign(new Error('Already registered'), { status: 409 });

    const confirmed = db.prepare("SELECT COUNT(*) count FROM registrations WHERE event_id=? AND status='confirmed'").get(eventId).count;
    const status = confirmed < event.capacity ? 'confirmed' : 'waitlisted';
    const position = status === 'waitlisted'
      ? (db.prepare("SELECT COALESCE(MAX(waitlist_position),0) position FROM registrations WHERE event_id=? AND status='waitlisted'").get(eventId).position + 1)
      : null;

    if (existing) {
      db.prepare(`UPDATE registrations SET status=?,waitlist_position=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`)
        .run(status, position, existing.id);
    } else {
      db.prepare(`INSERT INTO registrations (user_id,event_id,status,waitlist_position) VALUES (?,?,?,?)`)
        .run(userId, eventId, status, position);
    }
    notify.run(userId, status === 'confirmed' ? 'registration_confirmed' : 'waitlist_joined',
      status === 'confirmed' ? `You are confirmed for ${event.title}.` : `You joined the waitlist for ${event.title}.`, eventId);
    return db.prepare('SELECT * FROM registrations WHERE user_id=? AND event_id=?').get(userId, eventId);
  })();
}

function cancel(userId, eventId) {
  return db.transaction(() => {
    const registration = db.prepare("SELECT * FROM registrations WHERE user_id=? AND event_id=? AND status!='cancelled'")
      .get(userId, eventId);
    if (!registration) throw Object.assign(new Error('Registration not found'), { status: 404 });
    const event = db.prepare('SELECT * FROM events WHERE id=?').get(eventId);
    const wasConfirmed = registration.status === 'confirmed';
    db.prepare("UPDATE registrations SET status='cancelled',waitlist_position=NULL,updated_at=CURRENT_TIMESTAMP WHERE id=?")
      .run(registration.id);
    notify.run(userId, 'registration_cancelled', `You cancelled your registration for ${event.title}.`, eventId);

    if (wasConfirmed) {
      const next = db.prepare(`SELECT * FROM registrations WHERE event_id=? AND status='waitlisted'
        ORDER BY waitlist_position ASC, id ASC LIMIT 1`).get(eventId);
      if (next) {
        db.prepare("UPDATE registrations SET status='confirmed',waitlist_position=NULL,updated_at=CURRENT_TIMESTAMP WHERE id=?").run(next.id);
        db.prepare("UPDATE registrations SET waitlist_position=waitlist_position-1 WHERE event_id=? AND status='waitlisted'").run(eventId);
        notify.run(next.user_id, 'waitlist_promoted', `You were promoted and are confirmed for ${event.title}.`, eventId);
      }
    }
    return { message: 'Registration cancelled' };
  })();
}

function participants(eventId) {
  return db.prepare(`SELECT r.*, u.name,u.email FROM registrations r JOIN users u ON u.id=r.user_id
    WHERE r.event_id=? AND r.status!='cancelled' ORDER BY r.status='confirmed' DESC,r.waitlist_position ASC,r.created_at ASC`).all(eventId);
}

function myRegistrations(userId) {
  return db.prepare(`SELECT r.*,e.title,e.category,e.location,e.start_at,e.image_url FROM registrations r
    JOIN events e ON e.id=r.event_id WHERE r.user_id=? ORDER BY r.created_at DESC`).all(userId);
}

module.exports = { register, cancel, participants, myRegistrations };
