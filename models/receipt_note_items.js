"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class ReceiptNoteItem extends Model {
    static associate(models) {
      // Receipt Note
      ReceiptNoteItem.belongsTo(models.ReceiptNote, {
        foreignKey: "receipt_note_id",
        as: "receiptNote",
      });

      // Product
      ReceiptNoteItem.belongsTo(models.StockItem, {
        foreignKey: "product_id",
        as: "product",
      });


      // UOM
      ReceiptNoteItem.belongsTo(models.UomList, {
        foreignKey: 'uom_id',
        as: 'uom',
      });



    }
  }

  ReceiptNoteItem.init(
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


      receipt_note_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      product_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      received_quantity: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },

      uom_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },





      rate: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },

      amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },

      gst_rate: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },

      gst_amount: {
        type: DataTypes.DECIMAL(15, 2),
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
      modelName: "ReceiptNoteItem",
      tableName: "receipt_note_items",
      timestamps: true,
      paranoid: true,
      underscored: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return ReceiptNoteItem;
};