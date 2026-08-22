'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ledgers', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
        unique: true,
      },

      ledger_name: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },

      ledger_code: {
        type: Sequelize.STRING(30),
        allowNull: false,
        unique: true,
      },

      ledger_group_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: 'ledger_groups',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },



      lead_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: 'leads',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      opening_balance: {
        type: Sequelize.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0.00,
      },

      opening_balance_type: {
        type: Sequelize.ENUM('DR', 'CR'),
        allowNull: true,
        defaultValue: null,
      },

      gst_no: {
        type: Sequelize.STRING(15),
        allowNull: true,
      },

      pan_no: {
        type: Sequelize.STRING(10),
        allowNull: true,
      },

      country_code: {
        type: Sequelize.STRING(15),
        allowNull: false,
      },

      mobile: {
        type: Sequelize.STRING(15),
        allowNull: true,
      },

      email: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },

      address: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      city: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      state_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: 'states',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },

      country: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      pincode: {
        type: Sequelize.STRING(10),
        allowNull: true,
      },

      credit_limit: {
        type: Sequelize.DECIMAL(18, 2),
        allowNull: false,
        defaultValue: 0.00,
      },

      is_bill_wise: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: null,
      },

      is_bank_account: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: null,
      },

      is_cash_account: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: null,
      },

      is_system: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: null,
      },

      is_active: {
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
        defaultValue: Sequelize.literal(
          'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'
        ),
      },

      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });


    await queryInterface.addIndex('ledgers', ['ledger_group_id']);
    await queryInterface.addIndex('ledgers', ['ledger_name']);
    await queryInterface.addIndex('ledgers', ['state_id']);
    await queryInterface.addIndex('ledgers', ['lead_id']);
  },


  async down(queryInterface) {
    await queryInterface.dropTable('ledgers');
  },
};