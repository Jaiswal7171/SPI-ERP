const { sequelize, Department } = require("../../models");
const ApiError = require("../../utils/ApiError");
const HTTP_STATUS = require("../../constants/httpStatus");
const DocumentNumberUtil = require("../../utils/document-number.util");
const { Op, fn, col, where } = require("sequelize");

class DepartmentService {





  static async checkDepartmentName(department_name) {
    if (!department_name || !department_name.trim()) {
      return false;
    }

    const department = await Department.findOne({
      where: where(
        fn("LOWER", col("department_name")),
        department_name.trim().toLowerCase()
      ),
    });

    return !!department;
  }



  static async getDepartmentsViewData(status = "") {
    const where = {};

    if (status) {
      where.status = status;
    }

    const departments = await Department.findAll({
      where,
      order: [["id", "DESC"]],
    });

    return {
      title: "Department Management",
      departments,
      status,
    };
  }

  static async createDepartment(payload) {
    const transaction = await sequelize.transaction();

    try {
      const department_name = payload.department_name.trim();

      const existingDepartment = await Department.findOne({
        where: sequelize.where(
          sequelize.fn("LOWER", sequelize.col("department_name")),
          department_name.toLowerCase(),
        ),
        transaction,
      });

      if (existingDepartment) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          "Department already exists",
        );
      }

      const department_code =
        await DocumentNumberUtil.generateDepartmentCode({
          model: Department,
          fieldName: "department_code",
          name: department_name,
          transaction,
        });

      const department = await Department.create(
        {
          department_name,
          department_code,
        },
        { transaction },
      );

      await transaction.commit();

      return department;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = DepartmentService;