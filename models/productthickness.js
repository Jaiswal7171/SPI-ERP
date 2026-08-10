"use strict";

const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class ProductThickness extends Model {
    static associate(models) {
      ProductThickness.belongsTo(models.Product, {
        foreignKey: "product_id",
        as: "product",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });

      ProductThickness.belongsTo(models.Thickness, {
        foreignKey: "thickness_id",
        as: "thickness",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });
    }
  }

  ProductThickness.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      product_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      thickness_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "ProductThickness",
      tableName: "product_thicknesses",

      timestamps: true,
      paranoid: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",

      indexes: [
        {
          unique: true,
          fields: ["product_id", "thickness_id"],
        },
        {
          fields: ["product_id"],
        },
        {
          fields: ["thickness_id"],
        },
      ],
    }
  );

  return ProductThickness;
};