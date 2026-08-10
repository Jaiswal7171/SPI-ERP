"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("expense_categories", {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        defaultValue: Sequelize.UUIDV4,
      },

      category_name: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },

      category_code: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },

      status: {
        type: Sequelize.ENUM("active", "inactive"),
        allowNull: false,
        defaultValue: "active",
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal(
          "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
        ),
      },

      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex("expense_categories", ["uuid"], {
      unique: true,
      name: "idx_expense_categories_uuid",
    });

    await queryInterface.addIndex("expense_categories", ["category_name"], {
      name: "idx_expense_categories_category_name",
    });

    await queryInterface.addIndex("expense_categories", ["category_code"], {
      unique: true,
      name: "idx_expense_categories_category_code",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("expense_categories");
  },
};