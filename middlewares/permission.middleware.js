const permissionMiddleware = (...requiredPermissions) => {
  return (req, res, next) => {

    if (!req.user) {
      return res.redirect("/login");
    }

    // SUPER_ADMIN bypass
    if (req.user.roles?.includes("SUPER_ADMIN")) {
      return next();
    }

    if (!Array.isArray(req.user.permissions)) {
      return res.status(403).render("errors/403", {
        title: "Access Denied",
        message: "No permissions were loaded for this user.",
        requiredPermissions,
        userPermissions: [],
        requestedUrl: req.originalUrl
      });
    }

    const hasPermission = requiredPermissions.some(permission =>
      req.user.permissions.includes(permission)
    );

    if (!hasPermission) {
      return res.status(403).render("errors/403", {
        title: "Access Denied",
        message: "You do not have permission to access this page.",
        requiredPermissions,
        userPermissions: req.user.permissions,
        requestedUrl: req.originalUrl
      });
    }

    next();
  };
};

module.exports = permissionMiddleware;