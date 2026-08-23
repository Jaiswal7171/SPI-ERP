"use strict";

const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class InvoiceItem extends Model {
    static associate(models) {
      InvoiceItem.belongsTo(models.Invoice, {
        foreignKey: "invoice_id",
        as: "invoice",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });

      InvoiceItem.belongsTo(models.QuotationItemHeading, {
        foreignKey: "quotation_item_heading_id",
        as: "quotationItemHeading",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });

      InvoiceItem.belongsTo(models.DeliveryChallan, {
        foreignKey: "delivery_challan_id",
        as: "deliveryChallan",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });

      InvoiceItem.belongsTo(models.UomList, {
        foreignKey: "uom_id",
        as: "uom",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });

      InvoiceItem.belongsTo(models.DeliveryChallanItem, {
        foreignKey: "delivery_challan_item_id",
        as: "deliveryChallanItem",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });

      InvoiceItem.belongsTo(models.Product, {
        foreignKey: "product_id",
        as: "product",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });

    }
  }

  InvoiceItem.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },

      uuid: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
        unique: true,
      },

      quotation_item_heading_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      invoice_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      product_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      total_weight: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
        defaultValue: null,

      },

      delivery_challan_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      delivery_challan_item_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      applied_cgst: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      quotation_item_unit: {
        type: DataTypes.STRING(35),
        allowNull: false,
      },

      cgst_total_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      applied_sgst: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      sgst_total_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      gst_total_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      total_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      grand_total_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      total_qty: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },

      rmt_qty: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: null,
      },

      rate: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
      },

      applied_igst: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0,
      },

      igst_total_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },

      uom_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "InvoiceItem",
      tableName: "invoice_items",
      underscored: true,
      timestamps: true,
      paranoid: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return InvoiceItem;
};