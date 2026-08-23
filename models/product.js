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



      Product.hasMany(models.ProductRate, {
        foreignKey: "product_id",
        as: "productRates",
      });


      // for purchaser order item 

      Product.hasMany(models.PurchaseOrderItem, {
        foreignKey: 'product_id',
        as: 'purchaseOrderItems',
      });


      Product.hasMany(models.PurchaseInvoiceItem, {
        foreignKey: 'stock_item_id',
        as: 'purchaseInvoiceItems',
      });

      Product.hasOne(models.StockItem, {
        foreignKey: "stock_product_id",
        as: "stockItem",
      });

      Product.hasMany(models.InvoiceItem, {
        foreignKey: "product_id",
        as: "invoiceItems",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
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

      product_stock_name: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      product_item_code: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },



      gst_rate: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },


      stock_unit: {
        type: DataTypes.STRING(50),
        allowNull: false,
        defaultValue: 0,
      },





      hsn_sac_code: {
        type: DataTypes.STRING(20),
        allowNull: false,
        comment: "HSN or SAC code",
      },

      amount_calculation_type: {
        type: DataTypes.STRING(250),
        allowNull: true,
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