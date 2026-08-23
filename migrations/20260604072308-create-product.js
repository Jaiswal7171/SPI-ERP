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



      product_stock_name: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      product_item_code: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },

      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },


      gst_rate: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },


      stock_unit: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },





      hsn_sac_code: {
        type: Sequelize.STRING(20),
        allowNull: false,
        comment: "HSN or SAC code",
      },

      amount_calculation_type: {
        type: Sequelize.STRING(250),
        allowNull: true,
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