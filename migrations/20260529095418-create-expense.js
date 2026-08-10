"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("expenses", {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },

      // CHANGE: Added UUID
      uuid: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        unique: true,
      },

      title: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
      },

      expense_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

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

      expense_category_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: "expense_categories",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      vendor_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: "vendors",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      recurring_expense_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: "recurring_expenses",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,

        // CHANGE: Removed MySQL-specific ON UPDATE syntax
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex(
      "expenses",
      ["uuid"],
      {
        // CHANGE: explicit index name
        name: "idx_expenses_uuid",
        unique: true,
      },
    );

    await queryInterface.addIndex(
      "expenses",
      ["department_id"],
      {
        // CHANGE: explicit index name
        name: "idx_expenses_department_id",
      },
    );

    await queryInterface.addIndex(
      "expenses",
      ["expense_category_id"],
      {
        // CHANGE: explicit index name
        name: "idx_expenses_expense_category_id",
      },
    );

    await queryInterface.addIndex(
      "expenses",
      ["vendor_id"],
      {
        // CHANGE: explicit index name
        name: "idx_expenses_vendor_id",
      },
    );

    await queryInterface.addIndex(
      "expenses",
      ["recurring_expense_id"],
      {
        // CHANGE: explicit index name
        name: "idx_expenses_recurring_expense_id",
      },
    );

    await queryInterface.addIndex(
      "expenses",
      ["expense_date"],
      {
        // CHANGE: explicit index name
        name: "idx_expenses_expense_date",
      },
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("expenses");
  },
};