"use strict";

const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class StaffDesignation extends Model {
    static associate(models) {
      StaffDesignation.hasMany(models.Staff, {
        foreignKey: "designation_id",
        as: "staffs",
      });
    }
  }

  StaffDesignation.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },

      uuid: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
      },

      designation_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: "StaffDesignation",
      tableName: "staff_designations",
      timestamps: true,
    }
  );

  return StaffDesignation;
};