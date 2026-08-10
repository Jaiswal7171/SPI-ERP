"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("quotation_item_headings", {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },

      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        defaultValue: Sequelize.UUIDV4,
      },

      quotation_heading: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      hsn_sac_code: {
        type: Sequelize.STRING(20),
        allowNull: false,
        comment: "HSN or SAC code",
      },

      status: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal(
          "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
        ),
      },

      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex(
      "quotation_item_headings",
      ["uuid"],
      {
        unique: true,
        name: "uq_quotation_item_headings_uuid",
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("quotation_item_headings");
  },
};