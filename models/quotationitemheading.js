"use strict";

const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class QuotationItemHeading extends Model {
    static associate(models) {
      QuotationItemHeading.hasMany(models.QuotationItem, {
        foreignKey: "quotation_item_heading_id",
        as: "quotationItems",
      });

      QuotationItemHeading.hasMany(models.InvoiceItem, {
        foreignKey: "quotation_item_heading_id",
        as: "invoiceItems",
      });
    }
  }

  QuotationItemHeading.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      uuid: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },

      quotation_heading: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      hsn_sac_code: {
        type: DataTypes.STRING(20),
        allowNull: true,
        comment: "HSN or SAC code",
      },


      show_items_in_invoice: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },


      status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },


      
    },
    {
      sequelize,
      modelName: "QuotationItemHeading",
      tableName: "quotation_item_headings",

      timestamps: true,
      paranoid: true,
      underscored: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return QuotationItemHeading;
};