'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class GrnItem extends Model {
    static associate(models) {
      // GRN
      GrnItem.belongsTo(models.GRN, {
        foreignKey: 'grn_id',
        as: 'grn',
      });

      // Purchase Order Item
      GrnItem.belongsTo(models.PurchaseOrderItem, {
        foreignKey: 'purchase_order_item_id',
        as: 'purchaseOrderItem',
      });

      // Product
      GrnItem.belongsTo(models.StockItem, {
        foreignKey: 'product_id',
        as: 'product',
      });

      // UOM
      GrnItem.belongsTo(models.UomList, {
        foreignKey: 'uom_id',
        as: 'uom',
      });
    }
  }

  GrnItem.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      grn_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      purchase_order_item_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      product_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      uom_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      ordered_qty: {
        type: DataTypes.DECIMAL(15, 3),
        allowNull: false,
        defaultValue: 0,
      },
      received_qty: {
        type: DataTypes.DECIMAL(15, 3),
        allowNull: false,
        defaultValue: 0,
      },
      rejected_qty: {
        type: DataTypes.DECIMAL(15, 3),
        allowNull: false,
        defaultValue: 0,
      },
      accepted_qty: {
        type: DataTypes.DECIMAL(15, 3),
        allowNull: false,
        defaultValue: 0,
      },
      batch_no: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      expiry_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      rate: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      sequelize,
      modelName: 'GrnItem',
      tableName: 'grn_items',
      timestamps: true,
      paranoid: false,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return GrnItem;
};