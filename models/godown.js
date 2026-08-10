"use strict";

module.exports = (sequelize, DataTypes) => {

  const Godown = sequelize.define(
    "Godown",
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
        defaultValue: DataTypes.UUIDV4,
      },

      godown_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      godown_code: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      is_primary: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },

      is_system: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },

      display_order: {
        type: DataTypes.INTEGER.UNSIGNED,
        defaultValue: 0,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      tableName: "godowns",
      timestamps: true,
      paranoid: true,
      underscored: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );


  // Associations must come after model initialization
  Godown.associate = function (models) {

    Godown.hasMany(models.StockItem, {
      foreignKey: "godown_id",
      sourceKey: "id",
      as: "stockItems",
    });

  };


  return Godown;
};