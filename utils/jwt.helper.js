const jwt = require("jsonwebtoken");
const crypto = require("crypto");

class JwtHelper {

  static generateToken(payload) {

    const expiresIn = process.env.JWT_EXPIRES_IN || "10d";

    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: expiresIn,
      issuer: process.env.JWT_ISSUER,
      audience: process.env.JWT_AUDIENCE,
      jwtid: crypto.randomUUID(),
    });
  }

  static verifyToken(token) {
    return jwt.verify(token, process.env.JWT_SECRET, {
      issuer: process.env.JWT_ISSUER,
      audience: process.env.JWT_AUDIENCE,
      clockTolerance: 5,
    });
  }

}

module.exports = JwtHelper;