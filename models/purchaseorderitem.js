'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class PurchaseOrderItem extends Model {
    static associate(models) {
      PurchaseOrderItem.belongsTo(models.PurchaseOrder, {
        foreignKey: 'purchase_order_id',
        as: 'purchaseOrder',
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });

      PurchaseOrderItem.belongsTo(models.Product, {
        foreignKey: 'product_id',
        as: 'product',
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });


      PurchaseOrderItem.belongsTo(models.UomList, {
        foreignKey: 'uom_id',
        as: 'uom',
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });


      PurchaseOrderItem.hasMany(models.PurchaseInvoiceItem, {
        foreignKey: 'purchase_order_item_id',
        as: 'purchaseInvoiceItems',
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });


    }
  }

  PurchaseOrderItem.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },

      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        unique: true,
      },

      purchase_order_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      product_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      quantity: {
        type: DataTypes.DECIMAL(12, 3),
        allowNull: false,
        defaultValue: 0,
      },

      uom_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },




      gst_rate: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },

      cgst: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },


      sgst: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },


      igst: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },


      gst_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },



      rate: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      sequelize,
      modelName: 'PurchaseOrderItem',
      tableName: 'purchase_order_items',
      timestamps: true,
      paranoid: true,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      deletedAt: 'deleted_at',
    }
  );

  return PurchaseOrderItem;
};