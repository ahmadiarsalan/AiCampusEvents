import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import db from '../src/config/database.js';

describe('Campus Events API', () => {
  let student;
  let studentCookie;

  beforeAll(async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Test Student',
      email: `test-${Date.now()}@campus.edu`,
      password: 'Test1234!'
    }).expect(201).then(r => { student = r.body.user });
  });

  it('reports health', async () => {
    const r = await request(app).get('/api/health');
    expect(r.status).toBe(200);
    expect(r.body.ok).toBe(true);
  });

  it('regenerates the session on login', async () => {
    const r = await request(app).post('/api/auth/login').send({
      email: student.email,
      password: 'Test1234!'
    }).expect(200);
    studentCookie = r.headers['set-cookie'];
    expect(studentCookie[0]).toContain('campus.sid');
  });

  it('lists events', async () => {
    const r = await request(app).get('/api/events');
    expect(r.status).toBe(200);
    expect(Array.isArray(r.body)).toBe(true);
  });

  it('prevents unauthenticated registration', async () => {
    const event = db.prepare('SELECT id FROM events LIMIT 1').get();
    const r = await request(app).post(`/api/events/${event.id}/register`);
    expect(r.status).toBe(401);
  });

  it('registers and prevents duplicate registration', async () => {
    const event = db.prepare('SELECT id FROM events LIMIT 1').get();
    await request(app).post(`/api/events/${event.id}/register`).set('Cookie', studentCookie).expect(201);
    const duplicate = await request(app).post(`/api/events/${event.id}/register`).set('Cookie', studentCookie);
    expect(duplicate.status).toBe(409);
  });
});
