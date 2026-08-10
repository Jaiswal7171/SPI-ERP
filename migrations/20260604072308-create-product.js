"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("products", {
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


      product_name: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      hsn_sac_code: {
        type: Sequelize.STRING(20),
        allowNull: false,
        comment: "HSN or SAC code",
      },

      status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: 1,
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
      "products",
      ["product_name"],
      {
        name: "idx_products_product_name",
      }
    );

    await queryInterface.addIndex(
      "products",
      ["uuid"],
      {
        unique: true,
        name: "uq_products_uuid",
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("products");
  },
};