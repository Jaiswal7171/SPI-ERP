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
      const requiredFields = [
        "first_name",
        "last_name",
        "email",
        "phone_number",
        "gender",
        "department_id",
        "designation_id",
        "username",
        "password",
        "role_id",
      ];

      for (const field of requiredFields) {
        if (
          payload[field] === undefined ||
          payload[field] === null ||
          String(payload[field]).trim() === ""
        ) {
          throw new ApiError(400, `${field.replace(/_/g, " ")} is required.`);
        }
      }

      const email = payload.email.trim().toLowerCase();
      const username = payload.username.trim().toLowerCase();
      const phoneNumber = payload.phone_number.trim();

      const role = await Role.findByPk(payload.role_id, { transaction });
      if (!role) {
        throw new ApiError(400, "Invalid role selected.");
      }

      const department = await Department.findByPk(payload.department_id, {
        transaction,
      });
      if (!department) {
        throw new ApiError(400, "Invalid department selected.");
      }

      const designation = await StaffDesignation.findByPk(
        payload.designation_id,
        { transaction }
      );
      if (!designation) {
        throw new ApiError(400, "Invalid designation selected.");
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
          first_name: payload.first_name.trim(),
          middle_name: payload.middle_name?.trim() || null,
          last_name: payload.last_name.trim(),
          avatar: payload.avatar || null,
          employee_code: employeeCode,
          email,
          phone_number: phoneNumber,
          username,
          password: hashedPassword,
          token_version: 0,
          department_id: payload.department_id,
          designation_id: payload.designation_id,
          date_of_birth: payload.date_of_birth || null,
          gender: payload.gender,
          blood_group: payload.blood_group || null,
          marital_status: payload.marital_status || null,
          city: payload.city?.trim() || null,
          state: payload.state?.trim() || null,
          country: payload.country?.trim() || null,
          address: payload.address?.trim() || null,
          joining_date: payload.joining_date || null,
          shift: payload.shift || null,
          work_mode: payload.work_mode || null,
          employment_type: payload.employment_type || null,
          employee_status: "active",
          salary: payload.salary || null,
          reimbursement: payload.reimbursement || null,
          bank_name: payload.bank_name?.trim() || null,
          account_number: payload.account_number?.trim() || null,
          ifsc_swift_code: payload.ifsc_swift_code?.trim() || null,
          branch_name: payload.branch_name?.trim() || null,
          emergency_contact_person_name:
            payload.emergency_contact_person_name?.trim() || null,
          emergency_contact_person_number:
            payload.emergency_contact_person_number?.trim() || null,
          emergency_contact_person_relation:
            payload.emergency_contact_person_relation?.trim() || null,
          emergency_contact_person_address:
            payload.emergency_contact_person_address?.trim() || null,
          status: true,
        },
        { transaction }
      );

      await StaffRole.create(
        {
          staff_id: staff.id,
          role_id: payload.role_id,
        },
        { transaction }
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

    const updateData = { ...data };

    if (
      typeof updateData.password === "string" &&
      updateData.password.trim() !== ""
    ) {
      updateData.password = await bcrypt.hash(
        updateData.password.trim(),
        12
      );
    } else {
      delete updateData.password;
    }

    await staff.update(updateData);

    return staff;
  }








}

module.exports = StaffService;
