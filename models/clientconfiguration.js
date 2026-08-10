'use strict';

module.exports = (sequelize, DataTypes) => {
  const ClientConfiguration = sequelize.define(
    'ClientConfiguration',
    {
      client_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      state_id: {
        type: DataTypes.INTEGER(11),
        allowNull: false,
      },


      owner_name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      mobile_no_1: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },

      mobile_no_2: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },

      whatsapp_no: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },

      business_email: {
        type: DataTypes.STRING(150),
        allowNull: true,
        validate: {
          isEmail: true,
        },
      },

      software_url: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      business_address: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      favicon_title: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      software_activation_date: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },

      company_logo: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      favicon_icon: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      profile_wallpaper: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      facebook_url: {
        type: DataTypes.STRING(255),
        allowNull: true,
        validate: {
          isUrl: true,
        },
      },

      instagram_url: {
        type: DataTypes.STRING(255),
        allowNull: true,
        validate: {
          isUrl: true,
        },
      },

      linkedin_url: {
        type: DataTypes.STRING(255),
        allowNull: true,
        validate: {
          isUrl: true,
        },
      },

      gst_number: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },

      business_type: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      admin_username: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      admin_password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
    },
    {
      tableName: 'client_configurations',

      // IMPORTANT: match your migration naming strategy
      underscored: true,

      // timestamps handled by Sequelize
      timestamps: true,

      createdAt: 'created_at',
      updatedAt: 'updated_at',

      paranoid: true,
      deletedAt: 'deleted_at',
    }
  );

  return ClientConfiguration;
};