"use strict";

module.exports = {

  async up(queryInterface, Sequelize) {

    await queryInterface.createTable("stock_groups", {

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


      group_name: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },


      group_code: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },


      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },


      is_production_material: {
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


      is_active: {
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


    // Indexes

    await queryInterface.addIndex(
      "stock_groups",
      ["uuid"],
      {
        unique: true,
        name: "idx_stock_groups_uuid",
      }
    );


    await queryInterface.addIndex(
      "stock_groups",
      ["group_code"],
      {
        unique: true,
        name: "idx_stock_groups_code",
      }
    );


    await queryInterface.addIndex(
      "stock_groups",
      ["is_active"],
      {
        name: "idx_stock_groups_active",
      }
    );


    await queryInterface.addIndex(
      "stock_groups",
      ["is_primary"],
      {
        name: "idx_stock_groups_primary",
      }
    );

  },


  async down(queryInterface) {

    await queryInterface.dropTable("stock_groups");

  }

};