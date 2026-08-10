"use strict";

const { Model, DataTypes } = require("sequelize");
const { v4: uuidv4 } = require("uuid");

module.exports = (sequelize) => {
  class UomList extends Model {
    static associate(models) {
      UomList.hasMany(models.ProductUom, {
        foreignKey: "uom_list_id",
        as: "product_uoms",
      });

      UomList.hasMany(models.ProductCalculationRule, {
        foreignKey: "uom_id",
        as: "product_calculation_rules",
      });

      UomList.hasMany(models.DeliveryChallanItem, {
        foreignKey: "uom_id",
        as: "deliveryChallanItems",
      });

      UomList.hasMany(models.InvoiceItem, {
        foreignKey: "uom_id",
        as: "invoiceItems",
      });

      UomList.hasMany(models.StockItem, {
        foreignKey: "uom_id",
        sourceKey: "id",
        as: "stockItems",
      });

      UomList.hasMany(models.PurchaseOrderItem, {
        foreignKey: 'uom_id',
        as: 'purchaseOrderItems',
      });



      UomList.hasMany(models.ReceiptNoteItem, {
        foreignKey: 'uom_id',
        as: 'receiptNoteItems',
      });


      UomList.hasMany(models.SalesOrderItem, {
        foreignKey: 'uom_id',
        as: 'salesOrderItems',
      });



      UomList.hasMany(models.PurchaseInvoiceItem, {
        foreignKey: 'uom_id',
        as: 'purchaseInvoiceItems',
      });

    }
  }

  UomList.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      uuid: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
        defaultValue: () => uuidv4(),
      },

      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: true,
        },
      },

      code: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: true,
        },
      },
    },
    {
      sequelize,
      modelName: "UomList",
      tableName: "uom_lists",
      underscored: true,
      paranoid: true,
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return UomList;
};