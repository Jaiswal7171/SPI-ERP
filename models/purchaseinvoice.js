
"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class PurchaseInvoice extends Model {
    static associate(models) {
      // Purchase Order
      PurchaseInvoice.belongsTo(models.PurchaseOrder, {
        foreignKey: "purchase_order_id",
        as: "purchaseOrder",
      });

      // Party Account
      PurchaseInvoice.belongsTo(models.Ledger, {
        foreignKey: "party_account_id",
        as: "partyAccount",
      });

      // Purchase Ledger
      PurchaseInvoice.belongsTo(models.Ledger, {
        foreignKey: "purchase_ledger_id",
        as: "purchaseLedger",
      });

      // Voucher
      PurchaseInvoice.belongsTo(models.Voucher, {
        foreignKey: "voucher_id",
        as: "voucher",
      });

      // Invoice Items
      PurchaseInvoice.hasMany(models.PurchaseInvoiceItem, {
        foreignKey: "purchase_invoice_id",
        as: "items",
      });
    }
  }

  PurchaseInvoice.init(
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

      voucher_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      purchase_order_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      supplier_invoice_no: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },


      purchase_invoice_no: {
        type: DataTypes.STRING(222),
        allowNull: true,
      },

      supplier_invoice_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },

      party_account_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      purchase_ledger_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      invoice_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM("draft", "posted", "cancelled"),
        allowNull: false,
        defaultValue: "draft",
      },

      total_qty: {
        type: DataTypes.DECIMAL(18, 3),
        allowNull: false,
        defaultValue: 0,
      },

      cgst_percentage: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },

      sgst_percentage: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },

      igst_percentage: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },

      taxable_amount: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      sub_total: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      cgst: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      sgst: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      igst: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      gst_amount_total: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      round_off: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      grand_total: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0,
      },

      remarks: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "PurchaseInvoice",
      tableName: "purchase_invoices",
      timestamps: true,
      paranoid: true,
      underscored: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return PurchaseInvoice;
};

