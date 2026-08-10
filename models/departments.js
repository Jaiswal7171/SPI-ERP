"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Department extends Model {
    static associate(models) {
      Department.hasMany(models.Staff, {
        foreignKey: "department_id",
        as: "staff",
      });

      Department.hasMany(models.Expense, {
        foreignKey: "department_id",
        as: "expenses",
      });

      Department.hasMany(models.RecurringExpense, {
        foreignKey: "department_id",
        as: "recurring_expenses",
      });
    }
  }

  Department.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },

      department_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },

      department_code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },

      status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: "Department",
      tableName: "departments",

      timestamps: true,
      underscored: true,

      paranoid: true,
      deletedAt: "deleted_at",
    },
  );

  return Department;
};
