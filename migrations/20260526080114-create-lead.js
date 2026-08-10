'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('leads', {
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



      lead_name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },


      contact_person_name: {
        type: Sequelize.STRING(50),
        allowNull: false
      },

      gst_no: {
        type: Sequelize.STRING(30),
        allowNull: true
      },

      email: {
        type: Sequelize.STRING(100),
        allowNull: true
      },


      country_code: {
        type: Sequelize.STRING(15),
        allowNull: false
      },


      phone_number: {
        type: Sequelize.STRING(15),
        allowNull: false
      },


      alternate_country_code: {
        type: Sequelize.STRING(15),
        allowNull: false
      },


      alternate_phone_number: {
        type: Sequelize.STRING(15),
        allowNull: true
      },

      industry: {
        type: Sequelize.STRING(100),
        allowNull: true
      },

      lead_source: {
        type: Sequelize.STRING(100),
        allowNull: true
      },


      country: {
        type: Sequelize.STRING(100),
        allowNull: true
      },

      lead_status: {
        type: Sequelize.ENUM(
          "fresh",
          "connected",
          "converted_to_client",
          "not_interested"
        ),
        allowNull: false,
        defaultValue: "fresh",
        comment: "Current status of lead"
      },

      city: {
        type: Sequelize.STRING(100),
        allowNull: true
      },

      address: {
        type: Sequelize.STRING(500),
        allowNull: true
      },

      budget_range: {
        type: Sequelize.STRING(50),
        allowNull: true
      },

      requirement: {
        type: Sequelize.TEXT,
        allowNull: true
      },

      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },


      added_by: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: 'staff',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },


      state_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: 'states',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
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
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Leads');
  }
};