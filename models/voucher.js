'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {

  class Voucher extends Model {

    static associate(models) {

      Voucher.belongsTo(models.VoucherType, {
        foreignKey: 'voucher_type_id',
        as: 'voucherType',
      });


      Voucher.belongsTo(models.Ledger, {
        foreignKey: 'party_ledger_id',
        as: 'partyLedger',
      });


      Voucher.hasOne(models.PurchaseOrder, {
        foreignKey: "voucher_id",
        as: "purchaseOrder",
      });


      Voucher.hasMany(models.ReceiptNote, {
        foreignKey: "voucher_id",
        as: "receiptNotes",
      });

      Voucher.hasMany(models.SalesOrder, {
        foreignKey: 'voucher_id',
        as: 'salesOrders',
      });
      Voucher.hasOne(models.BankTransactionDetail, {
        foreignKey: "voucher_id",
        as: "bankTransactionDetail",
      });

      Voucher.hasMany(models.PurchaseInvoice, {
        foreignKey: 'voucher_id',
        as: 'purchaseInvoices',
      });

    }
  }


  Voucher.init(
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


      financial_year_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },


      voucher_type_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },


      voucher_number: {
        type: DataTypes.STRING,
        allowNull: false,
      },


      voucher_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },


      party_ledger_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },


      supplier_reference_no: {
        type: DataTypes.STRING,
        allowNull: true,
      },


      reference_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },


      narration: {
        type: DataTypes.TEXT,
        allowNull: true,
      },


      status: {
        type: DataTypes.STRING,
        defaultValue: 'active',
      },




    },
    {
      sequelize,
      modelName: "Voucher",
      tableName: "vouchers",
      timestamps: true,
      paranoid: true,
      underscored: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );


  return Voucher;
};