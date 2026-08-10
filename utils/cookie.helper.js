class CookieHelper {

  static tokenOptions() {
    const maxAge = Number(process.env.JWT_COOKIE_EXPIRES);

    return {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge,
      path: "/"
    };
  }

  static clearTokenOptions() {
    return {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/"
    };
  }
}

module.exports = CookieHelper;