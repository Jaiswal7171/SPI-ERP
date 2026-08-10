"use strict";

const { Model, DataTypes } = require("sequelize");


module.exports = (sequelize) => {

  class ProductStockMapping extends Model {

    static associate(models) {


      ProductStockMapping.belongsTo(models.Product, {
        foreignKey: "product_id",
        as: "product"
      });


      ProductStockMapping.belongsTo(models.StockItem, {
        foreignKey: "stock_item_id",
        as: "stockItem"
      });


    }

  }


  ProductStockMapping.init({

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


    stock_item_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },


    priority: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },


  },
    {
      sequelize,

      modelName: "ProductStockMapping",

      tableName: "product_stock_mappings",

      timestamps: true,

      paranoid: true,

      underscored: true,

      createdAt: "created_at",

      updatedAt: "updated_at",

      deletedAt: "deleted_at",

    });

  return ProductStockMapping;

};