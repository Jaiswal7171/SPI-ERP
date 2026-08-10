"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("recurring_expenses", {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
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

      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
      },

      frequency: {
        type: Sequelize.ENUM(
          "daily",
          "weekly",
          "monthly",
          "yearly"
        ),
        allowNull: false,
        defaultValue: "monthly",
      },

      next_run_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      last_run_date: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },

      start_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      end_date: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },

      auto_create: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      status: {
        type: Sequelize.ENUM(
          "active",
          "paused",
          "completed"
        ),
        allowNull: false,
        defaultValue: "active",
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

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,

        // CHANGE: removed MySQL specific syntax
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex(
      "recurring_expenses",
      ["uuid"],
      {
        name: "idx_recurring_expenses_uuid",
        unique: true,
      },
    );

    await queryInterface.addIndex(
      "recurring_expenses",
      ["status"],
      {
        name: "idx_recurring_expenses_status",
      },
    );

    await queryInterface.addIndex(
      "recurring_expenses",
      ["next_run_date"],
      {
        name: "idx_recurring_expenses_next_run_date",
      },
    );

    await queryInterface.addIndex(
      "recurring_expenses",
      ["department_id"],
      {
        name: "idx_recurring_expenses_department_id",
      },
    );

    await queryInterface.addIndex(
      "recurring_expenses",
      ["expense_category_id"],
      {
        name: "idx_recurring_expenses_expense_category_id",
      },
    );

    await queryInterface.addIndex(
      "recurring_expenses",
      ["vendor_id"],
      {
        name: "idx_recurring_expenses_vendor_id",
      },
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("recurring_expenses");
  },
};