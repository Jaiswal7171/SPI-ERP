'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class LedgerGroup extends Model {
    static associate(models) {
      LedgerGroup.belongsTo(models.LedgerGroup, {
        foreignKey: 'parent_group_id',
        as: 'parent',
      });

      LedgerGroup.hasMany(models.LedgerGroup, {
        foreignKey: 'parent_group_id',
        as: 'children',
      });



      // Ledger association
      LedgerGroup.hasMany(models.Ledger, {
        foreignKey: 'ledger_group_id',
        as: 'ledgers',
      });


    }
  }

  LedgerGroup.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
      },

      uuid: {
        type: DataTypes.CHAR(36),
        allowNull: false,
        unique: true,
      },

      group_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      group_code: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true,
      },

      parent_group_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      nature: {
        type: DataTypes.ENUM(
          'ASSET',
          'LIABILITY',
          'INCOME',
          'EXPENSE',
          'EQUITY'
        ),
        allowNull: false,
      },

      affects_gross_profit: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      is_primary: {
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

      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      company_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

    },
    {
      sequelize,
      modelName: 'LedgerGroup',
      tableName: 'ledger_groups',
      timestamps: true,
      paranoid: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      deletedAt: 'deleted_at',
      underscored: true,
    }
  );

  return LedgerGroup;
};