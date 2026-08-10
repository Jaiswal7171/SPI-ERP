"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class RefreshToken extends Model {
    static associate(models) {
      RefreshToken.belongsTo(models.Staff, {
        foreignKey: "staff_id",
        as: "staff",
      });
    }
  }

  RefreshToken.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      staff_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      token: {
        type: DataTypes.STRING(500),
        allowNull: false,
      },

      ip_address: {
        type: DataTypes.STRING(45),
      },

      user_agent: {
        type: DataTypes.STRING(1000),
      },

      expires_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },

      revoked_at: {
        type: DataTypes.DATE,
      },

      status: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: "RefreshToken",
      tableName: "refresh_tokens",

      timestamps: true,
      paranoid: true,
      underscored: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return RefreshToken;
};