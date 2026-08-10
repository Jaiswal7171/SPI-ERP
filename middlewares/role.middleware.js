const roleMiddleware = (...requiredRoles) => {

  return (req, res, next) => {

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (!Array.isArray(req.user.roles)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    const hasRole = requiredRoles.some(role =>
      req.user.roles.includes(role)
    );

    if (!hasRole) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    return next();

  };

};

module.exports = roleMiddleware;