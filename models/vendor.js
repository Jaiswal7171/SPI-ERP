"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Vendor extends Model {
    static associate(models) {
      Vendor.hasMany(models.Expense, {
        foreignKey: "vendor_id",
        as: "expenses",
      });

      Vendor.hasMany(models.RecurringExpense, {
        foreignKey: "vendor_id",
        as: "recurring_expenses",
      });
    }
  }

  Vendor.init(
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

      vendor_name: {
        type: DataTypes.STRING(200),
        allowNull: false,

        // CHANGE: prevent empty string
        validate: {
          notEmpty: true,
        },

        // CHANGE: trim whitespace
        set(value) {
          this.setDataValue(
            "vendor_name",
            value ? value.trim() : value,
          );
        },
      },

      email: {
        type: DataTypes.STRING(150),
        allowNull: true,

        validate: {
          isEmail: true,
        },

        // CHANGE: normalize email
        set(value) {
          this.setDataValue(
            "email",
            value
              ? value.trim().toLowerCase()
              : null,
          );
        },
      },

      phone: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },

      gst_number: {
        type: DataTypes.STRING(50),
        allowNull: true,
        unique: true,

        // CHANGE: normalize GST
        set(value) {
          this.setDataValue(
            "gst_number",
            value
              ? value.trim().toUpperCase()
              : null,
          );
        },
      },

      address: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      vendor_type: {
        type: DataTypes.ENUM(
          "raw_material",
          "service",
          "software",
          "other",
        ),
        allowNull: false,
        defaultValue: "service",
      },

      status: {
        type: DataTypes.ENUM(
          "active",
          "inactive",
        ),
        allowNull: false,
        defaultValue: "active",
      },
    },
    {
      sequelize,

      modelName: "Vendor",

      tableName: "vendors",

      underscored: true,

      timestamps: true,

      paranoid: true,

      createdAt: "created_at",

      updatedAt: "updated_at",

      deletedAt: "deleted_at",

      // CHANGE: model-level indexes
      indexes: [
        {
          name: "idx_vendors_vendor_name",
          fields: ["vendor_name"],
        },
        {
          name: "idx_vendors_vendor_type",
          fields: ["vendor_type"],
        },
        {
          name: "idx_vendors_gst_number",
          fields: ["gst_number"],
        },
        {
          name: "idx_vendors_uuid",
          unique: true,
          fields: ["uuid"],
        },
      ],
    },
  );

  return Vendor;
};