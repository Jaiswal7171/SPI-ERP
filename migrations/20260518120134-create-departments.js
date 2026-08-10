'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('departments', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      department_name: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },

      department_code: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
      },

      status: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex('departments', ['department_code'], {
      unique: true,
    });

    await queryInterface.addIndex('departments', ['department_name'], {
      unique: true,
    });

    await queryInterface.addIndex('departments', ['status']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('departments');
  },
};