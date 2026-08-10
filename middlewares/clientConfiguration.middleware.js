const AuthService = require("../modules/auth/auth.Service");

class ClientConfigurationMiddleware {
  static async load(req, res, next) {
    try {
      const configuration = await AuthService.getAllData();

      res.locals.clientConfig = configuration || {};
      return next();
    } catch (error) {
      console.error("Client Configuration Middleware Error:", error);

      res.locals.clientConfig = {};

      return next();
    }
  }
}

module.exports = ClientConfigurationMiddleware;