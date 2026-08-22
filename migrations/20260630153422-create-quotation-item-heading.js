"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("quotation_item_headings", {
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
      },

      quotation_heading: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      hsn_sac_code: {
        type: Sequelize.STRING(20),
        allowNull: true,
        comment: "HSN or SAC code",
      },

      status: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },


      show_items_in_invoice: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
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
        defaultValue: null,
      },
    });

    await queryInterface.addIndex("quotation_item_headings", ["uuid"], {
      unique: true,
      name: "uq_quotation_item_headings_uuid",
    });

    await queryInterface.addIndex(
      "quotation_item_headings",
      ["quotation_heading"],
      {
        name: "idx_quotation_item_headings_quotation_heading",
      }
    );

    await queryInterface.addIndex(
      "quotation_item_headings",
      ["status"],
      {
        name: "idx_quotation_item_headings_is_active",
      }
    );

    await queryInterface.addIndex(
      "quotation_item_headings",
      ["deleted_at"],
      {
        name: "idx_quotation_item_headings_deleted_at",
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("quotation_item_headings");
  },
};