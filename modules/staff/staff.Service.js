const ApiError = require("../../utils/ApiError");

const { sequelize, Staff, Department, StaffRole, Role, StaffDesignation } = require("../../models");
const bcrypt = require("bcrypt");
const DocumentNumberUtil = require("../../utils/document-number.util");

class StaffService {




  static async staffPage() {
    try {
      const allStaffs = await Staff.findAll({
        where: {
          employee_status: "active",
        },

        attributes: [
          "first_name",
          "uuid",
          "last_name",
          "department_id",
          "email",
          "avatar",
          "phone_number",
          "created_at",
        ],

        include: [
          {
            model: Department,
            as: "department",
            attributes: ["department_name"],
          },
          {
            model: StaffDesignation,
            as: "designation",
            attributes: ["designation_name"],
          },
        ],

        order: [["id", "DESC"]],
        raw: false,
        nest: true,
      });

      return {
        title: "Staff Management",
        allStaffs,
      };
    } catch (error) {
      throw new Error("Failed to fetch staff data: " + error.message);
    }
  }






  static async staffCreatePage() {
    const [departments, designations, staffRoles] = await Promise.all([
      Department.findAll({
        where: {
          status: true,
        },
        order: [["created_at", "ASC"]],
        attributes: [
          "id",
          "department_name",
        ],
      }),

      StaffDesignation.findAll({
        where: {
          isActive: true,
        },
        order: [["designation_name", "ASC"]],
        attributes: [
          "id",
          "designation_name",
        ],
      }),

      Role.findAll({
        where: {
          is_active: true,
        },
        order: [["name", "ASC"]],
        attributes: [
          "id",
          "name",
          "code",
        ],
      }),
    ]);

    return {
      title: "Create Staff",
      departments,
      designations,
      staffRoles,
    };
  }







  static async saveStaff(payload) {
    const transaction = await sequelize.transaction();

    try {
      if (!payload.password) {
        throw new ApiError(400, "Password is required.");
      }

      if (!payload.role_id) {
        throw new ApiError(400, "Role is required.");
      }

      const email = payload.email?.trim().toLowerCase() || null;
      const username = payload.username?.trim().toLowerCase() || null;
      const phoneNumber = payload.phone_number?.trim() || null;

      // Validate Role
      const role = await Role.findByPk(payload.role_id, {
        transaction,
      });

      if (!role) {
        throw new ApiError(400, "Invalid role selected.");
      }

      const employeeCode = await DocumentNumberUtil.generateStaffCode({
        model: Staff,
        fieldName: "employee_code",
        prefix: "STF",
        transaction,
      });

      const hashedPassword = await bcrypt.hash(payload.password, 12);

      const staff = await Staff.create(
        {
          ...payload,
          employee_code: employeeCode,
          email,
          username,
          phone_number: phoneNumber,
          password: hashedPassword,
          salary: payload.salary || 0,
          reimbursement: payload.reimbursement || 0,
        },
        {
          transaction,
        }
      );

      // Assign Role
      await StaffRole.create(
        {
          staff_id: staff.id,
          role_id: payload.role_id,
        },
        {
          transaction,
        }
      );

      await transaction.commit();

      return staff;

    } catch (error) {

      await transaction.rollback();

      console.error("STAFF SAVE ERROR:", error);

      throw error;
    }
  }





  static async editPageStaffPage(uuid) {

    const [staff, departments, designations, roles] = await Promise.all([
      Staff.findOne({
        where: {
          uuid: uuid,
          employee_status: "active",
        },
        include: [
          {
            model: Role,
            as: "roles",
            through: {
              attributes: [],
            },
          },
        ],
      }),

      Department.findAll({
        where: {
          status: true,
        },
        order: [["created_at", "ASC"]],
      }),

      StaffDesignation.findAll({
        where: {
          isActive: true,
        },
        order: [["designation_name", "ASC"]],
      }),

      Role.findAll({
        where: {
          is_active: true,
        },
        order: [["name", "ASC"]],
      }),
    ]);



    if (!staff) {
      throw new Error("Employee not found");
    }

    return {
      title: "Edit Staff",
      staff,
      departments,
      designations,
      roles,
    };
  }



  static async update(uuid, data) {
    const staff = await Staff.findOne({
      where: { uuid },
    });

    if (!staff) {
      throw new Error("Employee not found");
    }

    if (
      typeof data.password === "string" &&
      data.password.trim() !== ""
    ) {
      data.password = await bcrypt.hash(data.password.trim(), 12);
    } else {
      delete data.password;
    }

    await staff.update(data);

    return staff;
  }










}

module.exports = StaffService;
