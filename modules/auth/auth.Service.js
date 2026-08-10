const bcrypt = require("bcrypt");
const { sequelize, Staff, Department, RefreshToken, Permission, Role, ClientConfiguration } = require("../../models");
const ApiError = require("../../utils/ApiError");

const JwtHelper = require("../../utils/jwt.helper");

class AuthService {


  static async login(body) {

    const { username, password } = body;

    const staff = await Staff.findOne({
      where: { username },
      attributes: [
        "id",
        "uuid",
        "email",
        "password",
        "status"
      ]
    });

    if (!staff) {
      const error = new Error("Invalid email or password.");
      error.statusCode = 401;
      throw error;
    }

    if (!staff.status) {
      const error = new Error("Account is inactive.");
      error.statusCode = 403;
      throw error;
    }

    const isPasswordValid = await bcrypt.compare(password, staff.password);

    if (!isPasswordValid) {
      const error = new Error("Invalid email or password.");
      error.statusCode = 401;
      throw error;
    }


    const staffWithAccess = await Staff.findByPk(staff.id, {
      attributes: ["id"],
      include: [
        {
          model: Role,
          as: "roles",
          attributes: ["code"],
          through: {
            attributes: [],
          },
          include: [
            {
              model: Permission,
              as: "permissions",
              attributes: ["code"],
              through: {
                attributes: [],
              },
            },
          ],
        },
      ],
    });

    const roles = staffWithAccess.roles.map(role => role.code);

    const permissions = [
      ...new Set(
        staffWithAccess.roles.flatMap(role =>
          role.permissions.map(permission => permission.code)
        ),
      ),
    ];

    const token = JwtHelper.generateToken({
      id: staff.id,
      uuid: staff.uuid,
      email: staff.email,
      roles,
      permissions,
    });

    return {
      token,
      staff: {
        id: staff.id,
        uuid: staff.uuid,
        email: staff.email,
      },
      roles,
      permissions,
    };

  }







  static async getAllData() {
    const configuration = await ClientConfiguration.findOne({
      attributes: {
        exclude: ["admin_password"],
      },
      raw: true,
    });

    return configuration;
  }







}

module.exports = AuthService;