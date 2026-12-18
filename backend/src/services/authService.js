const bcrypt = require('bcryptjs');
const db = require('../config/database');

const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email, role: user.role });

async function register({ name, email, password }) {
  if (!name || !email || !password || password.length < 8) {
    throw Object.assign(new Error('Name and an 8-character password are required'), { status: 400 });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail)) {
    throw Object.assign(new Error('An account with that email already exists'), { status: 409 });
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const result = db.prepare('INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)')
    .run(String(name).trim(), normalizedEmail, passwordHash, 'student');
  return publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid));
}

async function login({ email, password }) {
  const user = db.prepare('SELECT * FROM users WHERE email = ?')
    .get(String(email || '').trim().toLowerCase());
  if (!user || !(await bcrypt.compare(password || '', user.password_hash))) {
    throw Object.assign(new Error('Invalid email or password'), { status: 401 });
  }
  return publicUser(user);
}

module.exports = { register, login };
