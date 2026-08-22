"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Lead extends Model {
    static associate(models) {

      Lead.belongsTo(models.Staff, {
        foreignKey: "added_by",
        as: "creator",
      });

      Lead.belongsTo(models.State, {
        foreignKey: "state_id",
        as: "state",
      });


      Lead.hasMany(models.Invoice, {
        foreignKey: 'lead_id',
        as: 'invoices'
      });
      Lead.hasMany(models.DeliveryChallan, {
        foreignKey: "lead_id",
        as: "deliverychallans",
      });

      Lead.hasMany(models.LeadFollowUp, {
        foreignKey: "lead_id",
        as: "followUps",
      });

      Lead.hasOne(models.Ledger, {
        foreignKey: 'lead_id',
        as: 'ledger',
      });

      Lead.hasMany(models.LeadsProject, {
        foreignKey: "lead_id",
        sourceKey: "id",
        as: "projects",
      });
    }
  }

  Lead.init(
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
        defaultValue: DataTypes.UUIDV4,
        unique: true,
      },



      lead_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },






      contact_person_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },




      email: {
        type: DataTypes.STRING,
        allowNull: true,
      },

      country_code: {
        type: DataTypes.STRING(15),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },

      phone_number: {
        type: DataTypes.STRING(15),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },

      alternate_country_code: {
        type: DataTypes.STRING(15),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },

      alternate_phone_number: {
        type: DataTypes.STRING(15),
        allowNull: true,
      },

      industry: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      lead_source: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },


      gst_no: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },

      lead_status: {
        type: DataTypes.ENUM(
          "fresh",
          "connected",
          "converted_to_client",
          "not_interested"
        ),
        allowNull: false,
        defaultValue: "fresh",
        comment: "Current status of lead",
      },

      country: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },


      city: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      address: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      budget_range: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },

      requirement: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      added_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: "staff",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },


      state_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: "states",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
    },
    {
      sequelize,
      modelName: "Lead",
      tableName: "leads",

      timestamps: true,
      paranoid: true,
      underscored: true,


      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",

      indexes: [
        { fields: ["phone_number"] },
        { fields: ["email"] },
        { fields: ["lead_status"] },
        { fields: ["added_by"] },
        { fields: ["lead_name"] },
      ],
    },
  );

  return Lead;
};
