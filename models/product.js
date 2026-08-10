"use strict";

const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class Product extends Model {
    static associate(models) {



      Product.hasMany(models.QuotationItem, {
        foreignKey: "product_id",
        as: "quotation_items",
      });

      Product.hasMany(models.ProductCalculationRule, {
        foreignKey: "product_id",
        as: "rules",
      });

      Product.hasMany(models.ProductUom, {
        foreignKey: "product_id",
        as: "productUoms",
      });

      Product.hasMany(models.ProductUom, {
        foreignKey: "product_id",
        as: "product_uoms",
      });


      //new

      Product.hasMany(models.ProductThickness, {
        foreignKey: "product_id",
        as: "productThicknesses",
      });

      Product.belongsToMany(models.Thickness, {
        through: models.ProductThickness,
        foreignKey: "product_id",
        otherKey: "thickness_id",
        as: "thicknesses",
      });


      Product.hasMany(models.ProductStockMapping, {
        foreignKey: "product_id",
        as: "stockMappings",
      });


    }
  }

  Product.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      uuid: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
        unique: true,
      },



      product_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      hsn_sac_code: {
        type: DataTypes.STRING(20),
        allowNull: false,
        comment: "HSN or SAC code",
      },


      status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true, // or false
      },

    },
    {
      sequelize,
      modelName: "Product",
      tableName: "products",

      timestamps: true,
      paranoid: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",

      indexes: [
        {
          unique: true,
          fields: ["uuid"],
        },

        {
          fields: ["product_name"],
        },
      ],
    }
  );

  return Product;
};