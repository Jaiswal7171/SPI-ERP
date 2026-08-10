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
        foreignKey: 'staff_id',
        as: 'invoices'
      });


      Staff.hasMany(models.DeliveryChallan, {
        foreignKey: 'staff_id',
        as: 'deliverychallans'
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

      first_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      middle_name: DataTypes.STRING(100),
      last_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      avatar: DataTypes.STRING(250),

      employee_code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },

      email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
      },

      phone_number: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true,
      },

      username: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: true,
      },

      password: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      token_version: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      // role_id: {
      //   type: DataTypes.BIGINT.UNSIGNED,
      //   allowNull: true,
      // },

      department_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      designation_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },



      date_of_birth: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },


      gender: {
        type: DataTypes.ENUM("male", "female", "other"),
        allowNull: false,
      },





      blood_group: {
        type: DataTypes.ENUM("A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"),
        allowNull: false,
      },

      marital_status: {
        type: DataTypes.ENUM("single", "married", "divorced", "widowed"),
        allowNull: false,
      },

      city: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      state: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      country: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      address: {
        type: DataTypes.TEXT,
        allowNull: false,
      },

      joining_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      shift: {
        type: DataTypes.ENUM("morning", "evening", "night", "general"),
        allowNull: false,
      },

      work_mode: {
        type: DataTypes.ENUM("office", "remote", "hybrid"),
        allowNull: false,
      },

      employment_type: {
        type: DataTypes.ENUM("full_time", "part_time", "contract", "intern"),
        allowNull: false,
        defaultValue: "full_time",
      },

      employee_status: {
        type: DataTypes.ENUM("active", "inactive", "terminated", "resigned"),
        allowNull: false,
        defaultValue: "active",
      },

      salary: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: "0.00",
      },

      reimbursement: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: "0.00",
      },

      bank_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      account_number: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },

      ifsc_swift_code: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },

      branch_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      emergency_contact_person_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      emergency_contact_person_number: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },

      emergency_contact_person_relation: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },

      emergency_contact_person_address: {
        type: DataTypes.TEXT,
        allowNull: false,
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