"use strict";

const { v4: uuidv4 } = require("uuid");

/** @type {import("sequelize-cli").Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("uom_lists", {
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
        defaultValue: uuidv4,
      },

      name: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },

      code: {
        type: Sequelize.STRING(20),
        allowNull: false,
        unique: true,
      },

      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },

      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },

      deleted_at: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });

    await queryInterface.addIndex("uom_lists", ["uuid"], {
      unique: true,
      name: "idx_uom_lists_uuid",
    });

    await queryInterface.addIndex("uom_lists", ["name"], {
      unique: true,
      name: "idx_uom_lists_name",
    });

    await queryInterface.addIndex("uom_lists", ["code"], {
      unique: true,
      name: "idx_uom_lists_code",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("uom_lists");
  },
};