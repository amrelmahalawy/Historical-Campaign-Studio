const { userHasPermission } = require("../lib/users");
const { userCanManageOrgUnit } = require("../lib/org-units");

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

// For routes shaped /org-units/:id/... — checks org.manage scoped to that unit.
function requireOrgManage(paramName) {
  paramName = paramName || "id";
  return (req, res, next) => {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Sign in required." });
    }
    if (!userCanManageOrgUnit(req.session.userId, Number(req.params[paramName]))) {
      return res.status(403).json({ error: "You don't have permission to manage this unit." });
    }
    next();
  };
}

module.exports = { requireLogin, requirePermission, requireOrgManage };
