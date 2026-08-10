const AuthService = require("./auth.Service");
const ApiResponse = require("../../utils/ApiResponse");
const asyncHandler = require("../../utils/AsyncHandler");
const HTTP_STATUS = require("../../constants/httpStatus");

const CookieHelper = require("../../utils/cookie.helper");

class AuthController {

  static async loginPage(req, res) {
    return res.render("auth/login", {
      error: null,
      old: {}
    });
  }

  static loginUser = asyncHandler(async (req, res) => {
    try {
      const data = await AuthService.login(req.body);

      res.cookie(
        "token",
        data.token,
        CookieHelper.tokenOptions()
      );

      return res.redirect("/dashboard");

    } catch (error) {
      return res.status(error.statusCode || 401).render("auth/login", {
        error: error.message,
        old: {
          username: req.body.username
        }
      });
    }
  });


  static async logout(req, res, next) {
    try {

      res.clearCookie(
        "token",
        CookieHelper.clearTokenOptions()
      );

      return res.redirect("/");

    } catch (error) {
      next(error);
    }
  }


  // ---------- REGISTER ----------
  static async register(req, res) {
    const staff = await AuthService.register(req.body);

    return res.status(201).json(
      new ApiResponse(201, "Staff registered successfully", staff)
    );
  }




  static async getAllData(req, res, next) {
    try {
      const configuration = await GlobalDataService.getAllData();

      return res.status(200).json(
        new ApiResponse(
          200,
          "Client configuration fetched successfully",
          configuration
        )
      );
    } catch (error) {
      next(error);
    }
  }




}

module.exports = AuthController;