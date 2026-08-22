"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Expense extends Model {
    static associate(models) {


      Expense.belongsTo(models.ExpenseCategory, {
        foreignKey: "expense_category_id",
        as: "category",
      });


    }
  }

  Expense.init(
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

      amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,

        // CHANGE: prevent negative or zero values
        validate: {
          min: 0.01,
        },
      },

      expense_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },


      expense_category_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },



    },
    {
      sequelize,

      modelName: "Expense",

      tableName: "expenses",

      underscored: true,

      timestamps: true,

      paranoid: true,

      createdAt: "created_at",

      updatedAt: "updated_at",

      deletedAt: "deleted_at",

      // CHANGE: named indexes
      indexes: [
        {
          name: "idx_expenses_uuid",
          unique: true,
          fields: ["uuid"],
        },

        {
          name: "idx_expenses_expense_category_id",
          fields: ["expense_category_id"],
        },


        {
          name: "idx_expenses_expense_date",
          fields: ["expense_date"],
        },
      ],
    },
  );

  return Expense;
};