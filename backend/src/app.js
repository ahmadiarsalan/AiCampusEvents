require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { createClient } = require('redis');
const db = require('./config/database');
const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const notificationRoutes = require('./routes/notifications');
const bcrypt = require('bcryptjs');

const existingAdmin = db.prepare('SELECT id FROM users WHERE email=?').get('admin@campus.edu');
if (!existingAdmin) {
  db.prepare('INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)')
    .run('Campus Administrator', 'admin@campus.edu', bcrypt.hashSync('Admin123!', 12), 'administrator');
}

const eventCount = db.prepare('SELECT COUNT(*) count FROM events').get().count;
if (eventCount === 0) {
  const insert = db.prepare(`INSERT INTO events (title,description,category,location,start_at,end_at,capacity,created_by)
    VALUES (?,?,?,?,?,?,?,?)`);
  const adminId = db.prepare("SELECT id FROM users WHERE email='admin@campus.edu'").get().id;
  insert.run('AI & Emerging Technology Summit','Explore practical AI, robotics and the future of intelligent systems.','Academic','Innovation Hall','2027-01-18T10:00','2027-01-18T16:00',120,adminId);
  insert.run('Winter Sports Championship','Cheer on campus teams in an action-packed championship afternoon.','Sports','University Arena','2027-01-22T13:00','2027-01-22T17:00',300,adminId);
  insert.run('International Student Social','Meet students from around the world and share campus stories.','Social','Student Commons','2027-01-25T18:00','2027-01-25T21:00',80,adminId);
  insert.run('Career Design Workshop','Build a stronger portfolio and prepare for competitive internships.','Career','Career Center','2027-02-02T14:00','2027-02-02T16:30',50,adminId);
  insert.run('Campus Film & Arts Night','A curated evening of student film, music and visual arts.','Arts','Main Auditorium','2027-02-08T19:00','2027-02-08T22:00',200,adminId);
  insert.run('Startup Pitch Day','Discover ambitious student ventures and meet founders and mentors.','Career','Enterprise Lab','2027-02-12T11:00','2027-02-12T15:00',100,adminId);
}

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));

let redisClient;
let store;
if (process.env.REDIS_URL) {
  redisClient = createClient({ url: process.env.REDIS_URL });
  redisClient.connect().catch(() => undefined);
  const RedisStore = require('connect-redis').RedisStore;
  store = new RedisStore({ client: redisClient, prefix: 'campus-events:' });
}

app.use(session({
  store,
  name: 'campus.sid',
  secret: process.env.SESSION_SECRET || 'development-only-secret',
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: Number(process.env.SESSION_MAX_AGE || 86400000)
  }
}));

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('/api/health', (req, res) => {
  res.json({ ok: true, database: !!db.open });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

module.exports = app;
