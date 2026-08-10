'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class GRN extends Model {
    static associate(models) {

      // Purchase Order
      GRN.belongsTo(models.PurchaseOrder, {
        foreignKey: 'purchase_order_id',
        as: 'purchaseOrder',
      });

      // Supplier Ledger
      GRN.belongsTo(models.Ledger, {
        foreignKey: 'ledger_id',
        as: 'supplier',
      });

      GRN.hasMany(models.GrnItem, {
        foreignKey: 'grn_id',
        as: 'items',
      });


    }
  }

  GRN.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },

      grn_no: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      purchase_order_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      ledger_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      warehouse_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      grn_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      received_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      status: {
        type: DataTypes.STRING(50),
        defaultValue: 'Pending',
      },

      remarks: {
        type: DataTypes.TEXT,
      },
    },
    {
      sequelize,
      modelName: 'GRN',
      tableName: 'grns',
      timestamps: true,
      paranoid: false,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return GRN;
};