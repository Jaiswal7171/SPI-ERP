"use strict";

const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class Quotation extends Model {
    static associate(models) {
      Quotation.belongsTo(models.Lead, {
        foreignKey: "lead_id",
        as: "lead",
      });

      Quotation.belongsTo(models.Staff, {
        foreignKey: "added_by",
        as: "creator",
      });


      Quotation.belongsTo(models.LeadsProject, {
        foreignKey: "project_id",
        targetKey: "id",
        as: "project",
      });

      Quotation.hasMany(models.QuotationItem, {
        foreignKey: "quotation_id",
        as: "items",
      });

      Quotation.hasMany(models.Invoice, {
        foreignKey: "quotation_id",
        as: "invoices",
      });

      Quotation.hasMany(models.DeliveryChallan, {
        foreignKey: "quotation_id",
        as: "deliverychallans",
      });


    }
  }

  Quotation.init(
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

      added_by: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      lead_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      project_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },


      quotation_no: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: true,
      },

      quotation_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      delivery_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },

      marketing_person: {
        type: DataTypes.STRING(222),
        allowNull: true,
      },

      display_name: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },



      cont_no: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 1,
      },

      applied_cgst: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      cgst_total_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      applied_sgst: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      sgst_total_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      gst_total_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      total_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      grand_total_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0.0,
      },

      processing_status: {
        type: DataTypes.ENUM('pending', 'processing', 'completed', 'cancelled'),
        allowNull: false,
        defaultValue: 'pending'
      },

      production_start_date: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
      },

      production_completed_date: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
      },




      is_approved: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false
      }

    },
    {
      sequelize,
      modelName: "Quotation",
      tableName: "quotations",

      timestamps: true,
      paranoid: true,
      underscored: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  return Quotation;
};