"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Formula extends Model {
    static associate(models) {
      Formula.hasMany(models.ProductFormulaMapping, {
        foreignKey: "formula_id",
        as: "productFormulaMappings",
      });
    }
  }

  Formula.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      formula_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      formula_code: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      formula_for: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      status: {
        type: DataTypes.TINYINT,
        allowNull: false,
        defaultValue: 1,
      },
    },
    {
      sequelize,
      modelName: "Formula",
      tableName: "formulas",
      timestamps: true,
      paranoid: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return Formula;
};