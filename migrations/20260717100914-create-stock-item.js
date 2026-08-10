"use strict";

module.exports = {

  async up(queryInterface, Sequelize) {

    await queryInterface.createTable("stock_items", {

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

      item_name: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      item_code: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },

      alias: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },


      stock_group_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: "stock_groups",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },


      stock_category_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: "categories",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },


      uom_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: "uom_lists",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },


      godown_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,
        references: {
          model: "godowns",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },


      hsn_sac_code: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },


      gst_rate: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },


      opening_quantity: {
        type: Sequelize.DECIMAL(15, 3),
        allowNull: false,
        defaultValue: 0,
      },


      opening_rate: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },


      opening_value: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },


      standard_purchase_rate: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },


      standard_selling_rate: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },


      description: {
        type: Sequelize.TEXT,
        allowNull: true,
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


    await queryInterface.addIndex("stock_items", ["uuid"], {
      unique: true,
      name: "idx_stock_items_uuid",
    });


    await queryInterface.addIndex("stock_items", ["item_code"], {
      unique: true,
      name: "idx_stock_items_code",
    });


    await queryInterface.addIndex("stock_items", ["stock_group_id"], {
      name: "idx_stock_items_group",
    });


    await queryInterface.addIndex("stock_items", ["stock_category_id"], {
      name: "idx_stock_items_category",
    });


    await queryInterface.addIndex("stock_items", ["uom_id"], {
      name: "idx_stock_items_uom",
    });


    await queryInterface.addIndex("stock_items", ["godown_id"], {
      name: "idx_stock_items_godown",
    });

  },


  async down(queryInterface) {

    await queryInterface.dropTable("stock_items");

  },

};