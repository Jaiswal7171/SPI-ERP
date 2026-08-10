const JwtHelper = require("../utils/jwt.helper");
const { Staff, Department } = require("../models");
const CookieHelper = require("../utils/cookie.helper"); // <-- Missing

const authMiddleware = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.redirect("/");
  }

  try {
    const decoded = JwtHelper.verifyToken(token);

    // Fetch latest user details from database for header/profile
    const user = await Staff.findByPk(decoded.id, {
      attributes: [
        "id",
        "first_name",
        "last_name",
        "email",
        "avatar"
      ],
      include: [
        {
          model: Department,
          as: "department",
          attributes: ["id", "department_name"]
        }
      ]
    });

    if (!user) {
      res.clearCookie("token", CookieHelper.clearTokenOptions());
      return res.redirect("/");
    }

    // Keep JWT data for authorization
    req.user = decoded;

    // Database user data for EJS views
    res.locals.auth = user;


    // Permission check
    res.locals.hasPermission = (...permissions) => {

      // SUPER_ADMIN bypass
      if (decoded.roles?.includes("SUPER_ADMIN")) {
        return true;
      }

      if (!Array.isArray(decoded.permissions)) {
        return false;
      }

      return permissions.some(permission =>
        decoded.permissions.includes(permission)
      );
    };


    // Role check
    res.locals.hasRole = (...roles) => {

      if (!Array.isArray(decoded.roles)) {
        return false;
      }

      return roles.some(role =>
        decoded.roles.includes(role)
      );
    };


    return next();

  } catch (error) {

    console.log("Auth Error:", error.message);

    res.clearCookie("token", CookieHelper.clearTokenOptions());
    switch (error.name) {

      case "TokenExpiredError":
      case "JsonWebTokenError":
      case "NotBeforeError":
        return res.redirect("/");

      default:
        return res.redirect("/");
    }
  }
};


module.exports = authMiddleware;