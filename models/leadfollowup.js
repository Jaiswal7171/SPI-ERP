"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class LeadFollowUp extends Model {
    static associate(models) {
      LeadFollowUp.belongsTo(models.Lead, {
        foreignKey: "lead_id",
        as: "lead",
      });
    }
  }

  LeadFollowUp.init(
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


      title: {
        type: DataTypes.TEXT,
        allowNull: true,
      },


      lead_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      followup_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      followup_time: {
        type: DataTypes.TIME,
        allowNull: true,
      },


      remarks: {
        type: DataTypes.TEXT,
        allowNull: true,
      },



      followup_mode: {
        type: DataTypes.ENUM(
          "call",
          "ftf",
        ),
        allowNull: false,
        defaultValue: "call",
      },




      status: {
        type: DataTypes.ENUM(
          "completed",
          "canceled",
          "not_interested",
          "pending"
        ),
        allowNull: false,
        defaultValue: "pending",
      },



    },
    {
      sequelize,
      modelName: "LeadFollowUp",
      tableName: "lead_follow_ups",

      timestamps: true,
      paranoid: true,
      underscored: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",

      indexes: [
        { fields: ["lead_id"] },
        { fields: ["status"] },
        { fields: ["followup_date"] },

      ],
    }
  );

  return LeadFollowUp;
};