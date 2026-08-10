'use strict';

const { Model, Sequelize } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class DeliveryChallan extends Model {
    static associate(models) {
      DeliveryChallan.belongsTo(models.Staff, {
        foreignKey: 'staff_id',
        as: 'staff',
      });

      DeliveryChallan.belongsTo(models.Lead, {
        foreignKey: 'lead_id',
        as: 'lead',
      });

      DeliveryChallan.belongsTo(models.Quotation, {
        foreignKey: 'quotation_id',
        as: 'quotation',
      });

      DeliveryChallan.hasMany(models.DeliveryChallanItem, {
        foreignKey: 'delivery_challan_id',
        as: 'items',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });

      DeliveryChallan.hasMany(models.Invoice, {
        foreignKey: 'delivery_challan_id',
        as: 'invoices',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });

      DeliveryChallan.hasMany(models.InvoiceItem, {
        foreignKey: 'delivery_challan_id',
        as: 'invoiceItems',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
    }
  }

  DeliveryChallan.init(
    {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      uuid: {
        type: DataTypes.UUID,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
        unique: true,
      },

      lead_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
      },

      quotation_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
      },

      staff_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
      },

      challan_no: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },

      po_no: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },

      vehicle_no: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },

      challan_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },

      destination_through: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      destination_to: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      total_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0.00,
      },

      gst_total_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0.00,
      },

      grand_total_amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0.00,
      },
    },
    {
      sequelize,
      modelName: 'DeliveryChallan',
      tableName: 'deliverychallans',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return DeliveryChallan;
};