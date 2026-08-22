"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class LeadsProject extends Model {
    static associate(models) {
      LeadsProject.belongsTo(models.Lead, {
        foreignKey: "lead_id",
        targetKey: "id",
        as: "lead",
      });

      LeadsProject.hasMany(models.Quotation, {
        foreignKey: "project_id",
        sourceKey: "id",
        as: "quotations",
      });

    }
  }

  LeadsProject.init(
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
        unique: true,
      },

      lead_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      project_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "LeadsProject",
      tableName: "leads_projects",

      timestamps: true,
      paranoid: true,
      underscored: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return LeadsProject;
};