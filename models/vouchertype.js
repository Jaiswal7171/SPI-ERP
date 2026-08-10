"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class VoucherType extends Model {
    static associate(models) {
      VoucherType.hasMany(models.Voucher, {
        foreignKey: 'voucher_type_id',
        as: 'vouchers',
      });
    }
  }

  VoucherType.init(
    {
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

      voucher_type_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      voucher_code: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },

      prefix: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      suffix: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      starting_number: {
        type: DataTypes.BIGINT,
        allowNull: false,
        defaultValue: 1,
      },

      next_number: {
        type: DataTypes.BIGINT,
        allowNull: false,
        defaultValue: 1,
      },

      numbering_method: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      reset_every_financial_year: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      allow_manual_number: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      is_system: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: "VoucherType",
      tableName: "voucher_types",
      timestamps: true,
      paranoid: true,
      underscored: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return VoucherType;
};