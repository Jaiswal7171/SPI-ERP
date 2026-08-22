"use strict";

const { Model, DataTypes } = require("sequelize");
const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize) => {
  class ProductUom extends Model {
    static associate(models) {
      ProductUom.belongsTo(models.Product, {
        foreignKey: "product_id",
        as: "product",
      });

      ProductUom.belongsTo(models.UomList, {
        foreignKey: "uom_list_id",
        as: "uom",
      });


    }
  }

  ProductUom.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        unique: true,
      },



      product_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      uom_list_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },



      input_type: {
        type: DataTypes.ENUM("WEIGHT", "QUANTITY"),
        allowNull: false,
        defaultValue: "WEIGHT",
      },
    },
    {
      sequelize,
      modelName: "ProductUom",
      tableName: "product_uoms",
      underscored: true,
      timestamps: true,
      paranoid: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return ProductUom;
};