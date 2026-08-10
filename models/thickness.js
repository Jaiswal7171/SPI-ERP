"use strict";

const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class Thickness extends Model {
    static associate(models) {
      Thickness.hasMany(models.ProductCalculationRule, {
        foreignKey: "thickness_id",
        as: "rules",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });

      Thickness.hasMany(models.QuotationItem, {
        foreignKey: "thickness_id",
        as: "quotationItems",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });

      //new

      Thickness.hasMany(models.ProductThickness, {
        foreignKey: "thickness_id",
        as: "productThicknesses",
      });

      Thickness.belongsToMany(models.Product, {
        through: models.ProductThickness,
        foreignKey: "thickness_id",
        otherKey: "product_id",
        as: "products",
      });





    }
  }

  Thickness.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },



      value: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        validate: {
          notNull: {
            msg: "Thickness value is required",
          },
        },
      },


      status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },


    },
    {
      sequelize,
      modelName: "Thickness",
      tableName: "thicknesses",

      timestamps: true,
      paranoid: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",


    }
  );

  return Thickness;
};