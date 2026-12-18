const express = require('express');
const auth = require('../services/authService');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const user = await auth.register(req.body);
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.user = user;
      req.session.save(() => res.status(201).json({ user }));
    });
  } catch (error) { next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const user = await auth.login(req.body);
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.user = user;
      req.session.save(() => res.json({ user }));
    });
  } catch (error) { next(error); }
});

router.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('campus.sid');
    res.json({ message: 'Logged out' });
  });
});

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));
module.exports = router;
