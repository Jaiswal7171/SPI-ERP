"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("staff_roles", {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      staff_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,

        references: {
          model: "staffs",
          key: "id",
        },

        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      role_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,

        references: {
          model: "roles",
          key: "id",
        },

        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal(
          "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
        ),
      },

      deleted_at: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });

    await queryInterface.addConstraint("staff_roles", {
      fields: ["staff_id", "role_id"],
      type: "unique",
      name: "unique_staff_role",
    });

    await queryInterface.addIndex(
      "staff_roles",
      ["staff_id"],
      {
        name: "idx_staff_roles_staff_id",
      }
    );

    await queryInterface.addIndex(
      "staff_roles",
      ["role_id"],
      {
        name: "idx_staff_roles_role_id",
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("staff_roles");
  },
};