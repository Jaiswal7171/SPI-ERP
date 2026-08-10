"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {

  class StockGroup extends Model {

    static associate(models) {

      StockGroup.hasMany(models.StockItem, {
        foreignKey: "stock_group_id",
        sourceKey: "id",
        as: "stockItems",
      });

    }

  }


  StockGroup.init(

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
        unique: true,
        defaultValue: DataTypes.UUIDV4,
      },

      group_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      group_code: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      is_production_material: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      is_system: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      display_order: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

    },

    {

      sequelize,

      modelName: "StockGroup",

      tableName: "stock_groups",

      timestamps: true,

      paranoid: true,

      underscored: true,

      createdAt: "created_at",

      updatedAt: "updated_at",

      deletedAt: "deleted_at",

    }

  );


  return StockGroup;

};