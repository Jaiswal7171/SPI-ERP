"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class StaffRole extends Model {
    static associate(models) {
      StaffRole.belongsTo(models.Staff, {
        foreignKey: "staff_id",
        as: "staff",
      });

      StaffRole.belongsTo(models.Role, {
        foreignKey: "role_id",
        as: "role",
      });
    }
  }

  StaffRole.init(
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

      role_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "StaffRole",
      tableName: "staff_roles",

      timestamps: true,
      paranoid: true,
      underscored: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return StaffRole;
};