"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Staff extends Model {
    static associate(models) {
      Staff.belongsTo(models.Department, {
        foreignKey: "department_id",
        as: "department",
      });

      Staff.belongsTo(models.StaffDesignation, {
        foreignKey: "designation_id",
        as: "designation",
      });

      Staff.hasMany(models.Lead, {
        foreignKey: "added_by",
        as: "created_leads",
      });

      Staff.hasMany(models.Quotation, {
        foreignKey: "added_by",
        as: "created_quotations",
      });

      Staff.hasMany(models.StaffRole, {
        foreignKey: "staff_id",
        as: "staff_roles",
      });

      Staff.belongsToMany(models.Role, {
        through: models.StaffRole,
        foreignKey: "staff_id",
        otherKey: "role_id",
        as: "roles",
      });

      Staff.hasMany(models.Invoice, {
        foreignKey: "staff_id",
        as: "invoices",
      });

      Staff.hasMany(models.DeliveryChallan, {
        foreignKey: "staff_id",
        as: "deliverychallans",
      });
    }
  }

  Staff.init(
    {
      uuid: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
        defaultValue: DataTypes.UUIDV4,
      },

      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      // REQUIRED
      first_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      // OPTIONAL
      middle_name: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      // REQUIRED
      last_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      // OPTIONAL
      avatar: {
        type: DataTypes.STRING(250),
        allowNull: true,
      },

      // System generated
      employee_code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },

      // REQUIRED
      email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
      },

      // REQUIRED
      phone_number: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true,
      },

      // REQUIRED
      username: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },

      // REQUIRED
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      token_version: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      // REQUIRED
      department_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      // REQUIRED
      designation_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      // OPTIONAL
      date_of_birth: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },

      // REQUIRED
      gender: {
        type: DataTypes.ENUM("male", "female", "other"),
        allowNull: false,
      },

      // OPTIONAL
      blood_group: {
        type: DataTypes.ENUM(
          "A+",
          "A-",
          "B+",
          "B-",
          "AB+",
          "AB-",
          "O+",
          "O-"
        ),
        allowNull: true,
      },

      // OPTIONAL
      marital_status: {
        type: DataTypes.ENUM(
          "single",
          "married",
          "divorced",
          "widowed"
        ),
        allowNull: true,
      },

      // OPTIONAL
      city: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      // OPTIONAL
      state: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      // OPTIONAL
      country: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      // OPTIONAL
      address: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      // OPTIONAL
      joining_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },

      // OPTIONAL
      shift: {
        type: DataTypes.ENUM(
          "morning",
          "evening",
          "night",
          "general"
        ),
        allowNull: true,
      },

      // OPTIONAL
      work_mode: {
        type: DataTypes.ENUM(
          "office",
          "remote",
          "hybrid"
        ),
        allowNull: true,
      },

      // OPTIONAL
      employment_type: {
        type: DataTypes.ENUM(
          "full_time",
          "part_time",
          "contract",
          "intern"
        ),
        allowNull: true,
      },

      // System controlled
      employee_status: {
        type: DataTypes.ENUM(
          "active",
          "inactive",
          "terminated",
          "resigned"
        ),
        allowNull: false,
        defaultValue: "active",
      },

      // OPTIONAL
      salary: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
      },

      // OPTIONAL
      reimbursement: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
      },

      // OPTIONAL
      bank_name: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      // OPTIONAL
      account_number: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },

      // OPTIONAL
      ifsc_swift_code: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },

      // OPTIONAL
      branch_name: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      // OPTIONAL
      emergency_contact_person_name: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      // OPTIONAL
      emergency_contact_person_number: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },

      // OPTIONAL
      emergency_contact_person_relation: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },

      // OPTIONAL
      emergency_contact_person_address: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: "Staff",
      tableName: "staffs",
      timestamps: true,
      paranoid: true,
      underscored: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return Staff;
};