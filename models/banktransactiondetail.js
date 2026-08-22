"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class BankTransactionDetail extends Model {
    static associate(models) {


      BankTransactionDetail.belongsTo(models.Ledger, {
        foreignKey: "party_ledger_id",
        as: "partyLedger",
      });

      BankTransactionDetail.belongsTo(models.Ledger, {
        foreignKey: "bank_ledger_id",
        as: "bankLedger",
      });

      BankTransactionDetail.belongsTo(models.PurchaseInvoice, {
        foreignKey: "purchase_invoice_id",
        as: "purchaseInvoice",
      });

      BankTransactionDetail.belongsTo(models.Invoice, {
        foreignKey: "sales_invoice_id",
        as: "salesInvoice",
      });
    }
  }

  BankTransactionDetail.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
      },

      uuid: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
        defaultValue: DataTypes.UUIDV4,
      },

      transaction_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      purchase_invoice_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      sales_invoice_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },


      party_ledger_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      bank_ledger_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      transaction_type: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },

      transaction_mode: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },

      entry_type: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },

      cheque_number: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },

      cheque_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },

      utr_number: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      bank_reference_number: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      value_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },

      reconciliation_status: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: "UNRECONCILED",
      },

      reconciled_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "BankTransactionDetail",
      tableName: "bank_transaction_details",

      timestamps: true,
      paranoid: true,
      underscored: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return BankTransactionDetail;
};