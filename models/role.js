'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Role extends Model {
    static associate(models) {
  

   Role.hasMany(models.RolePermission, {
        foreignKey: 'role_id',
        as: 'role_permissions',
      });

      // One role can be assigned to many staff via StaffRole
      Role.hasMany(models.StaffRole, {
        foreignKey: "role_id",
        as: "staff_roles",
      });

      // Many-to-many: Role ↔ Staff via StaffRole
      Role.belongsToMany(models.Staff, {
        through: models.StaffRole,
        foreignKey: "role_id",
        otherKey: "staff_id",
        as: "staffs",
      });

      // Many-to-many: Role ↔ Permission via RolePermission
      Role.belongsToMany(models.Permission, {
        through: models.RolePermission,
        foreignKey: "role_id",
        otherKey: "permission_id",
        as: "permissions",
      });

    }
  }

  Role.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },

      description: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },

      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      created_at: {
        type: DataTypes.DATE,
      },

      updated_at: {
        type: DataTypes.DATE,
      },

      deleted_at: {
        type: DataTypes.DATE,
      },
    },
    {
      sequelize,
      modelName: 'Role',
      tableName: 'roles',
      timestamps: true,
      paranoid: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      deletedAt: 'deleted_at',
    }
  );

  return Role;
};