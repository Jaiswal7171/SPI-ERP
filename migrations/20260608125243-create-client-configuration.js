'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('client_configurations', {
      id: {
        type: Sequelize.BIGINT,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },

      client_name: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },

      state_id: {
        type: Sequelize.INTEGER(11),
        allowNull: false,
      },

      owner_name: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },

      mobile_no_1: {
        type: Sequelize.STRING(20),
        allowNull: false,
      },

      mobile_no_2: {
        type: Sequelize.STRING(20),
        allowNull: true,
      },

      whatsapp_no: {
        type: Sequelize.STRING(20),
        allowNull: true,
      },

      business_email: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },

      software_url: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      business_address: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      favicon_title: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      software_activation_date: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },

      company_logo: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      favicon_icon: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      profile_wallpaper: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      facebook_url: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      instagram_url: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      linkedin_url: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      gst_number: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },

      business_type: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      admin_username: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      admin_password: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('client_configurations');
  }
};