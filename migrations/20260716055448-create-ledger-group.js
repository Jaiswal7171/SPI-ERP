'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ledger_groups', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      uuid: {
        type: Sequelize.CHAR(36),
        allowNull: false,
        unique: true,
      },

      group_name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      group_code: {
        type: Sequelize.STRING(20),
        allowNull: false,
        unique: true,
      },

      parent_group_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: 'ledger_groups',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },

      nature: {
        type: Sequelize.ENUM(
          'ASSET',
          'LIABILITY',
          'INCOME',
          'EXPENSE',
          'EQUITY'
        ),
        allowNull: false,
      },

      affects_gross_profit: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      is_primary: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      is_system: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      display_order: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },

      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      company_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
      },


      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal(
          'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
        ),
      },

      deleted_at: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });

    await queryInterface.addIndex('ledger_groups', ['company_id']);
    await queryInterface.addIndex('ledger_groups', ['parent_group_id']);
    await queryInterface.addIndex('ledger_groups', ['group_name']);
    await queryInterface.addIndex('ledger_groups', ['group_code']);
    await queryInterface.addIndex('ledger_groups', ['uuid']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('ledger_groups');
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS enum_ledger_groups_nature;'
    );
  },
};