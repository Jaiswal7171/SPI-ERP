"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("vendors", {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },

      uuid: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        unique: true,
      },

      vendor_name: {
        type: Sequelize.STRING(200),
        allowNull: false,
      },

      email: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },

      phone: {
        type: Sequelize.STRING(20),
        allowNull: true,
      },

      gst_number: {
        type: Sequelize.STRING(50),
        allowNull: true,
        unique: true,
      },

      address: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      vendor_type: {
        type: Sequelize.ENUM("raw_material", "service", "software", "other"),
        allowNull: false,
        defaultValue: "service",
      },

      status: {
        type: Sequelize.ENUM("active", "inactive"),
        allowNull: false,
        defaultValue: "active",
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex("vendors", ["vendor_name"], {
      name: "idx_vendors_vendor_name",
    });

    await queryInterface.addIndex("vendors", ["vendor_type"], {
      name: "idx_vendors_vendor_type",
    });

    await queryInterface.addIndex("vendors", ["gst_number"], {
      name: "idx_vendors_gst_number",
    });

    await queryInterface.addIndex("vendors", ["uuid"], {
      name: "idx_vendors_uuid",
      unique: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("vendors");
  },
};
