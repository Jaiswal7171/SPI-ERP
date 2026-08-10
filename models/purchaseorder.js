'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class PurchaseOrder extends Model {
    static associate(models) {
      // Party Account
      PurchaseOrder.belongsTo(models.Ledger, {
        foreignKey: 'party_account_id',
        as: 'partyAccount',
      });

      // Purchase Ledger
      PurchaseOrder.belongsTo(models.Ledger, {
        foreignKey: 'purchase_ledger_id',
        as: 'purchaseLedger',
      });

      // Voucher
      PurchaseOrder.belongsTo(models.Voucher, {
        foreignKey: 'voucher_id',
        as: 'voucher',
      });

      // Purchase Order Items
      PurchaseOrder.hasMany(models.PurchaseOrderItem, {
        foreignKey: 'purchase_order_id',
        as: 'items',
      });

      // GRNs
      PurchaseOrder.hasMany(models.GRN, {
        foreignKey: 'purchase_order_id',
        as: 'grns',
      });



      PurchaseOrder.hasMany(models.ReceiptNote, {
        foreignKey: "purchase_order_id",
        as: "receiptNotes",
      });


      // Purchase Invoices
      PurchaseOrder.hasMany(models.PurchaseInvoice, {
        foreignKey: 'purchase_order_id',
        as: 'purchaseInvoices',
      });

    }
  }

  PurchaseOrder.init(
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

      purchase_order_no: {
        type: DataTypes.STRING,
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

      order_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      supplier_reference_no: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM('pending', 'completed'),
        allowNull: false,
        defaultValue: 'pending',
      },

      remarks: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      expected_delivery_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },

      total_qty: {
        type: DataTypes.DECIMAL(18, 3),
        allowNull: false,
        defaultValue: 0,
      },


      cgst_percentage: {
        type: DataTypes.INTEGER(11),
        allowNull: false,
        defaultValue: 0,
      },

      sgst_percentage: {
        type: DataTypes.INTEGER(11),
        allowNull: false,
        defaultValue: 0,
      },

      igst_percentage: {
        type: DataTypes.INTEGER(11),
        allowNull: false,
        defaultValue: 0,
      },


      taxable_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      sub_total: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      cgst: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      sgst: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      igst: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      gst_amount_total: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      round_off: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      grand_total: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      sequelize,
      modelName: 'PurchaseOrder',
      tableName: 'purchase_orders',
      timestamps: true,
      paranoid: true,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      deletedAt: 'deleted_at',
    }
  );

  return PurchaseOrder;
};