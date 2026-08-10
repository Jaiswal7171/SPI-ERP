"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("staffs", {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      uuid: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        unique: true,
      },

      first_name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      middle_name: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      last_name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      avatar: {
        type: Sequelize.STRING(250),
        allowNull: true,
      },

      employee_code: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
      },

      email: {
        type: Sequelize.STRING(150),
        allowNull: false,
        unique: true,
      },

      phone_number: {
        type: Sequelize.STRING(20),
        allowNull: false,
        unique: true,
      },

      username: {
        type: Sequelize.STRING(100),
        allowNull: true,
        unique: true,
      },

      password: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      token_version: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      // role_id: {
      //   type: Sequelize.BIGINT.UNSIGNED,
      //   allowNull: true,
      //   references: {
      //     model: "roles",
      //     key: "id",
      //   },
      //   onUpdate: "CASCADE",
      //   onDelete: "SET NULL",
      // },

      department_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: "departments",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      designation_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: "staff_designations",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      date_of_birth: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      gender: {
        type: Sequelize.ENUM("male", "female", "other"),
        allowNull: false,
      },

      blood_group: {
        type: Sequelize.ENUM("A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"),
        allowNull: false,
      },

      marital_status: {
        type: Sequelize.ENUM("single", "married", "divorced", "widowed"),
        allowNull: false,
      },

      city: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      state: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      country: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      address: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      joining_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      shift: {
        type: Sequelize.ENUM("morning", "evening", "night", "general"),
        allowNull: false,
      },

      work_mode: {
        type: Sequelize.ENUM("office", "remote", "hybrid"),
        allowNull: false,
      },

      employment_type: {
        type: Sequelize.ENUM("full_time", "part_time", "contract", "intern"),
        allowNull: false,
        defaultValue: "full_time",
      },

      employee_status: {
        type: Sequelize.ENUM("active", "inactive", "terminated", "resigned"),
        allowNull: false,
        defaultValue: "active",
      },

      salary: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: "0.00",
      },

      reimbursement: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: "0.00",
      },

      bank_name: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },

      account_number: {
        type: Sequelize.STRING(50),
        allowNull: false,
      },

      ifsc_swift_code: {
        type: Sequelize.STRING(50),
        allowNull: false,
      },

      branch_name: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },

      emergency_contact_person_name: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },

      emergency_contact_person_number: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },

      emergency_contact_person_relation: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },

      emergency_contact_person_address: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      status: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },


      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    // INDEXES


    await queryInterface.addIndex("staffs", ["department_id"]);
    await queryInterface.addIndex("staffs", ["designation_id"]);
    await queryInterface.addIndex("staffs", ["employee_status"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("staffs");
  },
};