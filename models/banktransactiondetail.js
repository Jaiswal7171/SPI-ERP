"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class BankTransactionDetail extends Model {
    static associate(models) {
      /*
       * Existing Voucher
       */
      BankTransactionDetail.belongsTo(models.Voucher, {
        foreignKey: "voucher_id",
        as: "voucher",
      });

      /*
       * Existing Bank Ledger
       */
      BankTransactionDetail.belongsTo(models.Ledger, {
        foreignKey: "bank_ledger_id",
        as: "bankLedger",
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
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        unique: true,
      },


      transaction_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },



      voucher_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        unique: true,
      },

      bank_ledger_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      transaction_type: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },

      amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0.0,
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

      underscored: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",

      paranoid: true,
    }
  );

  return BankTransactionDetail;
};