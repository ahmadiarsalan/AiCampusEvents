const db = require('../config/database');

function listEvents({ search = '', category = '', date = '' } = {}) {
  let sql = `SELECT e.*, (SELECT COUNT(*) FROM registrations r WHERE r.event_id=e.id AND r.status='confirmed') confirmed_count,
    (SELECT COUNT(*) FROM registrations r WHERE r.event_id=e.id AND r.status='waitlisted') waitlist_count
    FROM events e WHERE e.status='scheduled'`;
  const params = [];
  if (search) { sql += ' AND lower(e.title) LIKE ?'; params.push(`%${search.toLowerCase().trim()}%`); }
  if (category) { sql += ' AND e.category = ?'; params.push(category); }
  if (date) { sql += " AND substr(e.start_at,1,10) = ?"; params.push(date); }
  sql += ' ORDER BY e.start_at ASC';
  return db.prepare(sql).all(...params);
}

function getEvent(id, userId) {
  const event = db.prepare(`SELECT e.*, (SELECT COUNT(*) FROM registrations r WHERE r.event_id=e.id AND r.status='confirmed') confirmed_count,
    (SELECT COUNT(*) FROM registrations r WHERE r.event_id=e.id AND r.status='waitlisted') waitlist_count
    FROM events e WHERE e.id=?`).get(id);
  if (!event) throw Object.assign(new Error('Event not found'), { status: 404 });
  event.registration = userId ? db.prepare('SELECT * FROM registrations WHERE event_id=? AND user_id=?').get(id, userId) || null : null;
  return event;
}

function createEvent(data, userId) {
  if (!data.title || !data.start_at || data.capacity == null) {
    throw Object.assign(new Error('Title, date and capacity are required'), { status: 400 });
  }
  const result = db.prepare(`INSERT INTO events (title,description,category,location,image_url,start_at,end_at,capacity,created_by)
    VALUES (?,?,?,?,?,?,?,?,?)`).run(data.title, data.description || '', data.category || 'General', data.location || '',
    data.image_url || null, data.start_at, data.end_at || null, Number(data.capacity), userId);
  return getEvent(result.lastInsertRowid);
}

function updateEvent(id, data) {
  const event = db.prepare('SELECT * FROM events WHERE id=?').get(id);
  if (!event) throw Object.assign(new Error('Event not found'), { status: 404 });
  db.prepare(`UPDATE events SET title=?,description=?,category=?,location=?,image_url=?,start_at=?,end_at=?,capacity=?,updated_at=CURRENT_TIMESTAMP
    WHERE id=?`).run(data.title ?? event.title, data.description ?? event.description, data.category ?? event.category,
    data.location ?? event.location, data.image_url ?? event.image_url, data.start_at ?? event.start_at,
    data.end_at ?? event.end_at, data.capacity ?? event.capacity, id);
  return getEvent(id);
}

function deleteEvent(id) {
  return db.transaction(() => {
    const event = db.prepare('SELECT * FROM events WHERE id=?').get(id);
    if (!event) throw Object.assign(new Error('Event not found'), { status: 404 });
    db.prepare("UPDATE events SET status='cancelled',updated_at=CURRENT_TIMESTAMP WHERE id=?").run(id);
    const participants = db.prepare("SELECT DISTINCT user_id FROM registrations WHERE event_id=? AND status!='cancelled'").all(id);
    const notify = db.prepare('INSERT INTO notifications (user_id,type,message,event_id) VALUES (?,?,?,?)');
    participants.forEach(({ user_id }) => notify.run(user_id, 'event_cancelled', `The event "${event.title}" has been cancelled.`, id));
    return { message: 'Event cancelled' };
  })();
}

module.exports = { listEvents, getEvent, createEvent, updateEvent, deleteEvent };
