"use strict";

/** @type {import("sequelize-cli").Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("lead_follow_ups", {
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
        unique: true
      },


      lead_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: "leads",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      title: {
        type: Sequelize.TEXT,
        allowNull: true,
      },


      followup_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      followup_time: {
        type: Sequelize.TIME,
        allowNull: true,
      },


      followup_mode: {
        type: Sequelize.ENUM(
          "call",
          "ftf"

        ),
        allowNull: false,
        defaultValue: "call",
        comment: "Current status of lead"
      },



      remarks: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      status: {
        type: Sequelize.ENUM(
          "completed",
          "canceled",
          "not_interested",
          "pending"
        ),
        allowNull: false,
        defaultValue: "pending",
        comment: "Current status of lead"
      },





      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
      },

      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex("lead_follow_ups", ["lead_id"]);
    await queryInterface.addIndex("lead_follow_ups", ["status"]);
    await queryInterface.addIndex("lead_follow_ups", ["followup_date"]);

  },

  async down(queryInterface) {
    await queryInterface.dropTable("lead_follow_ups");
  },
};