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

      // REQUIRED
      first_name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      // OPTIONAL
      middle_name: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      // REQUIRED
      last_name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      // OPTIONAL
      avatar: {
        type: Sequelize.STRING(250),
        allowNull: true,
      },

      // SYSTEM GENERATED
      employee_code: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
      },

      // REQUIRED
      email: {
        type: Sequelize.STRING(150),
        allowNull: false,
        unique: true,
      },

      // REQUIRED
      phone_number: {
        type: Sequelize.STRING(20),
        allowNull: false,
        unique: true,
      },

      // REQUIRED
      username: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },

      // REQUIRED
      password: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      token_version: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      // REQUIRED
      department_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: "departments",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      // REQUIRED
      designation_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: "staff_designations",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      // OPTIONAL
      date_of_birth: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },

      // REQUIRED
      gender: {
        type: Sequelize.ENUM("male", "female", "other"),
        allowNull: false,
      },

      // OPTIONAL
      blood_group: {
        type: Sequelize.ENUM(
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
        type: Sequelize.ENUM(
          "single",
          "married",
          "divorced",
          "widowed"
        ),
        allowNull: true,
      },

      // OPTIONAL
      city: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      // OPTIONAL
      state: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      // OPTIONAL
      country: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      // OPTIONAL
      address: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      // OPTIONAL
      joining_date: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },

      // OPTIONAL
      shift: {
        type: Sequelize.ENUM(
          "morning",
          "evening",
          "night",
          "general"
        ),
        allowNull: true,
      },

      // OPTIONAL
      work_mode: {
        type: Sequelize.ENUM(
          "office",
          "remote",
          "hybrid"
        ),
        allowNull: true,
      },


      employment_type: {
        type: Sequelize.ENUM(
          "full_time",
          "part_time",
          "contract",
          "intern"
        ),
        allowNull: true,
      },


      employee_status: {
        type: Sequelize.ENUM(
          "active",
          "inactive",
          "terminated",
          "resigned"
        ),
        allowNull: false,
        defaultValue: "active",
      },


      salary: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: true,
      },


      reimbursement: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: true,
      },


      bank_name: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },


      account_number: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },


      ifsc_swift_code: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },


      branch_name: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },


      emergency_contact_person_name: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },


      emergency_contact_person_number: {
        type: Sequelize.STRING(20),
        allowNull: true,
      },

      // OPTIONAL
      emergency_contact_person_relation: {
        type: Sequelize.STRING(20),
        allowNull: true,
      },

      // OPTIONAL
      emergency_contact_person_address: {
        type: Sequelize.TEXT,
        allowNull: true,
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