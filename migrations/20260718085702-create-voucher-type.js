"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("voucher_types", {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },

      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
        unique: true,
      },

      voucher_type_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      voucher_code: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },

      prefix: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      suffix: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      starting_number: {
        type: Sequelize.BIGINT,
        allowNull: false,
        defaultValue: 1,
      },

      next_number: {
        type: Sequelize.BIGINT,
        allowNull: false,
        defaultValue: 1,
      },

      numbering_method: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      reset_every_financial_year: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      allow_manual_number: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      is_system: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal(
          "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
        ),
      },

      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("voucher_types");
  },
};