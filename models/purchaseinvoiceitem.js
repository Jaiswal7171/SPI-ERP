
"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class PurchaseInvoiceItem extends Model {
    static associate(models) {

      PurchaseInvoiceItem.belongsTo(models.PurchaseInvoice, {
        foreignKey: "purchase_invoice_id",
        as: "purchaseInvoice",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });


      PurchaseInvoiceItem.belongsTo(models.PurchaseOrderItem, {
        foreignKey: "purchase_order_item_id",
        as: "purchaseOrderItem",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });


      PurchaseInvoiceItem.belongsTo(models.Product, {
        foreignKey: "stock_item_id",
        as: "stockItem",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });


      PurchaseInvoiceItem.belongsTo(models.UomList, {
        foreignKey: "uom_id",
        as: "uom",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });


    }
  }

  PurchaseInvoiceItem.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },

      uuid: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
        unique: true,
      },

      purchase_invoice_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      purchase_order_item_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      stock_item_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      uom_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      description: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      quantity: {
        type: DataTypes.DECIMAL(18, 3),
        allowNull: false,
        defaultValue: 0,
      },

      rate: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      discount_percentage: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },

      discount_amount: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      taxable_amount: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      cgst_percentage: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },

      cgst: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      sgst_percentage: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },

      sgst: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      igst_percentage: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },

      igst: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      gst_amount: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      total_amount: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      sequelize,
      modelName: "PurchaseInvoiceItem",
      tableName: "purchase_invoice_items",
      timestamps: true,
      paranoid: true,
      underscored: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return PurchaseInvoiceItem;
};

