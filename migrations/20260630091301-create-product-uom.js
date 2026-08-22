"use strict";

const { v4: uuidv4 } = require("uuid");

/** @type {import("sequelize-cli").Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("product_uoms", {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      uuid: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        unique: true,
      },
      product_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: "products",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      uom_list_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: "uom_lists",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },



      input_type: {
        type: Sequelize.ENUM("WEIGHT", "QUANTITY"),
        allowNull: false,
        defaultValue: "WEIGHT",
      },



      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex("product_uoms", ["uuid"], {
      unique: true,
      name: "idx_product_uoms_uuid",
    });

    await queryInterface.addIndex("product_uoms", ["product_id"], {
      name: "idx_product_uoms_product_id",
    });

    await queryInterface.addIndex("product_uoms", ["uom_list_id"], {
      name: "idx_product_uoms_uom_list_id",
    });

    await queryInterface.addIndex(
      "product_uoms",
      ["product_id", "uom_list_id"],
      {
        unique: true,
        name: "uk_product_uoms_product_uom",
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("product_uoms");
  },
};