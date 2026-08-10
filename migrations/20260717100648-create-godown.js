"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {

    await queryInterface.createTable("godowns", {

      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        defaultValue: Sequelize.UUIDV4,
      },

      godown_name: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      godown_code: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },



      description: {
        type: Sequelize.TEXT,
        allowNull: true,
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


    await queryInterface.addIndex(
      "godowns",
      ["uuid"],
      {
        unique: true,
        name: "idx_godowns_uuid",
      }
    );


    await queryInterface.addIndex(
      "godowns",
      ["godown_code"],
      {
        unique: true,
        name: "idx_godowns_code",
      }
    );




    await queryInterface.addIndex(
      "godowns",
      ["is_active"],
      {
        name: "idx_godowns_active",
      }
    );

  },


  async down(queryInterface) {

    await queryInterface.dropTable("godowns");

  },
};