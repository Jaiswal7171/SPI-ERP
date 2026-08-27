"use strict";

const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class QuotationItem extends Model {
    static associate(models) {

      QuotationItem.belongsTo(models.Quotation, {
        foreignKey: "quotation_id",
        as: "quotation",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });


      QuotationItem.belongsTo(models.Product, {
        foreignKey: "product_id",
        as: "product",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });


      QuotationItem.belongsTo(models.ProductColor, {
        foreignKey: "color_id",
        as: "color",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });



      QuotationItem.belongsTo(models.Thickness, {
        foreignKey: "thickness_id",
        as: "thickness",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });

      QuotationItem.belongsTo(models.UomList, {
        foreignKey: "uom_id",
        as: "uom",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });


      QuotationItem.belongsTo(models.QuotationItemHeading, {
        foreignKey: "quotation_item_heading_id",
        as: "quotationItemHeading",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      });

    }
  }

  QuotationItem.init(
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
        defaultValue: DataTypes.UUIDV4,
        unique: true,
      },

      quotation_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },


      quotation_item_heading_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      quotation_item_unit: {
        type: DataTypes.STRING(35),
        allowNull: false,
      },

      quotation_item_des: {
        type: DataTypes.STRING(80),
        allowNull: true,
      },


      product_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      thickness_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      uom_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },


      color_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },



      length: {
        type: DataTypes.DECIMAL(10, 3),
        allowNull: true,
      },

      width: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
      },

      weight: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
      },

      qty: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 1,
      },
      rmt_qty: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: null,
      },


      rate: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: "0.00",
      },

      amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: "0.00",
      },
    },
    {
      sequelize,
      modelName: "QuotationItem",
      tableName: "quotation_items",

      timestamps: true,
      paranoid: true,
      underscored: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return QuotationItem;
};