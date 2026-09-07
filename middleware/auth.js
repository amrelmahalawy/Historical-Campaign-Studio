const { userHasPermission } = require("../lib/users");

function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Sign in required." });
  }
  next();
}

function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Sign in required." });
    }
    if (!userHasPermission(req.session.userId, permission)) {
      return res.status(403).json({ error: "You don't have permission to do that." });
    }
    next();
  };
}

module.exports = { requireLogin, requirePermission };
