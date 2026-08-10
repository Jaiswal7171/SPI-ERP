"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class RecurringExpense extends Model {
    static associate(models) {
      RecurringExpense.belongsTo(models.Department, {
        foreignKey: "department_id",
        as: "department",
      });

      RecurringExpense.belongsTo(models.ExpenseCategory, {
        foreignKey: "expense_category_id",
        as: "category",
      });

      RecurringExpense.belongsTo(models.Vendor, {
        foreignKey: "vendor_id",
        as: "vendor",
      });

      RecurringExpense.hasMany(models.Expense, {
        foreignKey: "recurring_expense_id",
        as: "expenses",
      });
    }
  }

  RecurringExpense.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },

      // CHANGE: Added UUID
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        unique: true,
      },

      title: {
        type: DataTypes.STRING(255),
        allowNull: false,

        // CHANGE: prevent empty values
        validate: {
          notEmpty: true,
        },

        // CHANGE: trim whitespace
        set(value) {
          this.setDataValue(
            "title",
            value ? value.trim() : value,
          );
        },
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,

        // CHANGE: prevent negative values
        validate: {
          min: 0.01,
        },
      },

      frequency: {
        type: DataTypes.ENUM(
          "daily",
          "weekly",
          "monthly",
          "yearly"
        ),
        allowNull: false,
        defaultValue: "monthly",
      },

      next_run_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      last_run_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },

      start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      end_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },

      auto_create: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      status: {
        type: DataTypes.ENUM(
          "active",
          "paused",
          "completed"
        ),
        allowNull: false,
        defaultValue: "active",
      },

      department_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      expense_category_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      vendor_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
    },
    {
      sequelize,

      modelName: "RecurringExpense",

      tableName: "recurring_expenses",

      underscored: true,

      timestamps: true,

      paranoid: true,

      createdAt: "created_at",

      updatedAt: "updated_at",

      deletedAt: "deleted_at",

      indexes: [
        {
          name: "idx_recurring_expenses_uuid",
          unique: true,
          fields: ["uuid"],
        },
        {
          name: "idx_recurring_expenses_status",
          fields: ["status"],
        },
        {
          name: "idx_recurring_expenses_next_run_date",
          fields: ["next_run_date"],
        },
        {
          name: "idx_recurring_expenses_department_id",
          fields: ["department_id"],
        },
        {
          name: "idx_recurring_expenses_expense_category_id",
          fields: ["expense_category_id"],
        },
        {
          name: "idx_recurring_expenses_vendor_id",
          fields: ["vendor_id"],
        },
      ],
    },
  );

  return RecurringExpense;
};