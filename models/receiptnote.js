"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class ReceiptNote extends Model {
    static associate(models) {
      // Voucher
      ReceiptNote.belongsTo(models.Voucher, {
        foreignKey: "voucher_id",
        as: "voucher",
      });

      // Purchase Order
      ReceiptNote.belongsTo(models.PurchaseOrder, {
        foreignKey: "purchase_order_id",
        as: "purchaseOrder",
      });

      // Party Account
      ReceiptNote.belongsTo(models.Ledger, {
        foreignKey: "party_account_id",
        as: "partyAccount",
      });




      ReceiptNote.hasMany(models.ReceiptNoteItem, {
        foreignKey: "receipt_note_id",
        as: "items",
      });



      ReceiptNote.belongsTo(models.Ledger, {
        foreignKey: 'purchase_ledger_id',
        as: 'purchaseLedger',
      });




    }
  }

  ReceiptNote.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },

      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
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

      party_account_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },



      purchase_ledger_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },


      supplier_reference_no: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      supplier_invoice_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },

      total_qty: {
        type: DataTypes.DECIMAL(18, 3),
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


      status: {
        type: DataTypes.ENUM(
          "Pending",
          "Processing",
          "Completed",
          "Cancelled"
        ),
        allowNull: false,
        defaultValue: "Pending",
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
      modelName: "ReceiptNote",
      tableName: "receipt_notes",
      timestamps: true,
      paranoid: true,
      underscored: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return ReceiptNote;
};