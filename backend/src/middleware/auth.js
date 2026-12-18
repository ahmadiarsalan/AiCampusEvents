function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ message: 'Authentication required' });
  req.user = req.session.user;
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'administrator') {
    return res.status(403).json({ message: 'Administrator access required' });
  }
  req.user = req.session.user;
  next();
}

module.exports = { requireAuth, requireAdmin };
