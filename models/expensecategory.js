"use strict";

const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class ExpenseCategory extends Model {
    static associate(models) {
      ExpenseCategory.hasMany(models.Expense, {
        foreignKey: "expense_category_id",
        as: "expenses",
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      });

      ExpenseCategory.hasMany(models.RecurringExpense, {
        foreignKey: "expense_category_id",
        as: "recurringExpenses",
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      });
    }
  }

  ExpenseCategory.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      uuid: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
        defaultValue: DataTypes.UUIDV4,
      },

      category_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },

      category_code: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: true,
        },
      },

      status: {
        type: DataTypes.ENUM("active", "inactive"),
        allowNull: false,
        defaultValue: "active",
      },
    },
    {
      sequelize,
      modelName: "ExpenseCategory",
      tableName: "expense_categories",
      timestamps: true,
      paranoid: true,
      underscored: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return ExpenseCategory;
};