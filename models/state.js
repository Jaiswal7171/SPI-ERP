'use strict';

module.exports = (sequelize, DataTypes) => {
  const State = sequelize.define(
    'State',
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      countryId: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        field: 'country_id',
      },

      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      code: {
        type: DataTypes.STRING(10),
        allowNull: false,
      },

      status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: 'states',
      timestamps: true,
      paranoid: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      deletedAt: 'deleted_at',
    }
  );


  State.associate = function (models) {
    State.hasMany(models.Ledger, {
      foreignKey: 'state_id',
      as: 'ledgers',
    });

    State.hasMany(models.Lead, {
      foreignKey: 'state_id',
      as: 'leads',
    });

  };


  return State;
};