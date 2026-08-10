"use strict";

const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {

  class StockItem extends Model {

    static associate(models) {


      StockItem.belongsTo(models.StockGroup, {
        foreignKey: "stock_group_id",
        as: "stockGroup",
      });


      StockItem.belongsTo(models.Category, {
        foreignKey: "stock_category_id",
        as: "category",
      });


      StockItem.belongsTo(models.UomList, {
        foreignKey: "uom_id",
        as: "uom",
      });


      StockItem.belongsTo(models.Godown, {
        foreignKey: "godown_id",
        as: "godown",
      });


      StockItem.hasMany(models.PurchaseOrderItem, {
        foreignKey: 'product_id',
        as: 'purchaseOrderItems',
      });



      StockItem.hasMany(models.ReceiptNoteItem, {
        foreignKey: "product_id",
        as: "receiptNoteItems",
      });


      StockItem.hasMany(models.SalesOrderItem, {
        foreignKey: 'product_id',
        as: 'salesOrderItems',
      });


      StockItem.hasMany(models.ProductStockMapping, {
        foreignKey: "stock_item_id",
        as: "productMappings",
      });

      StockItem.hasMany(models.PurchaseInvoiceItem, {
        foreignKey: 'stock_item_id',
        as: 'purchaseInvoiceItems',
      });




    }


  }


  StockItem.init(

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


      item_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },


      item_code: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },


      alias: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },


      stock_group_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },


      stock_category_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },


      uom_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },


      godown_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },


      hsn_sac_code: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },


      gst_rate: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },


      opening_quantity: {
        type: DataTypes.DECIMAL(15, 3),
        allowNull: false,
        defaultValue: 0,
      },


      opening_rate: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },


      opening_value: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },


      standard_purchase_rate: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },


      standard_selling_rate: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },


      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },


      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },


    },


    {

      sequelize,

      modelName: "StockItem",

      tableName: "stock_items",

      timestamps: true,

      paranoid: true,

      underscored: true,

      createdAt: "created_at",

      updatedAt: "updated_at",

      deletedAt: "deleted_at",

    }

  );


  return StockItem;

};