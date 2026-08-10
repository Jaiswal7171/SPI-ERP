'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {

  class Ledger extends Model {

    static associate(models) {

      Ledger.belongsTo(models.LedgerGroup, {
        foreignKey: 'ledger_group_id',
        as: 'ledgerGroup',
      });


      Ledger.belongsTo(models.State, {
        foreignKey: 'state_id',
        as: 'state',
      });


      Ledger.hasMany(models.PurchaseOrder, {
        foreignKey: 'party_account_id',
        as: 'partyPurchaseOrders',
      });


      Ledger.hasMany(models.PurchaseOrder, {
        foreignKey: 'purchase_ledger_id',
        as: 'purchaseLedgerOrders',
      });


      Ledger.hasMany(models.ReceiptNote, {
        foreignKey: 'purchase_ledger_id',
        as: 'purchaseLedgerReceiptNotes',
      });


      Ledger.hasMany(models.Voucher, {
        foreignKey: 'party_ledger_id',
        as: 'vouchers',
      });


      Ledger.hasMany(models.GRN, {
        foreignKey: 'ledger_id',
        as: 'grns',
      });


      Ledger.hasMany(models.ReceiptNote, {
        foreignKey: 'party_account_id',
        as: 'receiptNotes',
      });

      // Customer Orders
      Ledger.hasMany(models.SalesOrder, {
        foreignKey: 'party_account_id',
        as: 'salesOrders',
      });

      // Sales Ledger Entries
      Ledger.hasMany(models.SalesOrder, {
        foreignKey: 'sales_ledger_id',
        as: 'salesLedgerOrders',
      });

      Ledger.hasMany(models.BankTransactionDetail, {
        foreignKey: "bank_ledger_id",
        as: "bankTransactionDetails",
      });




      Ledger.hasMany(models.PurchaseInvoice, {
        foreignKey: 'party_account_id',
        as: 'purchaseInvoicesAsParty',
      });


      Ledger.hasMany(models.PurchaseInvoice, {
        foreignKey: 'purchase_ledger_id',
        as: 'purchaseInvoicesAsPurchaseLedger',
      });


    }
  }


  Ledger.init({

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


    ledger_name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },


    ledger_code: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
    },


    ledger_group_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: false,
    },


    opening_balance: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: false,
      defaultValue: 0.00,
    },


    opening_balance_type: {
      type: DataTypes.ENUM('DR', 'CR'),
      allowNull: true,
      defaultValue: null,
    },


    gst_no: {
      type: DataTypes.STRING(15),
      allowNull: true,
    },


    pan_no: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },


    country_code: {
      type: DataTypes.STRING(15),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },


    mobile: {
      type: DataTypes.STRING(15),
      allowNull: true,
    },


    email: {
      type: DataTypes.STRING(150),
      allowNull: true,
      validate: {
        isEmail: true,
      },
    },


    address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },


    city: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },


    state_id: {
      type: DataTypes.BIGINT.UNSIGNED,
      allowNull: true,
    },


    country: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },


    pincode: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },


    credit_limit: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: false,
      defaultValue: 0.00,
    },


    is_bill_wise: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: null,
    },


    is_bank_account: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: null,
    },


    is_cash_account: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: null,
    },


    is_system: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: null,
    },


    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },


  }, {
    sequelize,
    modelName: 'Ledger',
    tableName: 'ledgers',

    timestamps: true,
    paranoid: true,

    underscored: true,

    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
  });


  return Ledger;
};