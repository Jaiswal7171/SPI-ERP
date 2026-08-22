'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('invoices', {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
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
          model: 'leads',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },


      delivery_challan_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: "DeliveryChallans",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },




      staff_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        references: {
          model: 'staffs',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT'
      },

      invoice_no: {
        type: Sequelize.STRING(100),
        allowNull: false
      },

      invoice_date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },

      eway_bill_no: {
        type: Sequelize.STRING(100),
        allowNull: true
      },

      reference_no: {
        type: Sequelize.STRING(100),
        allowNull: true
      },

      other_references: {
        type: Sequelize.TEXT,
        allowNull: true
      },

      delivery_note: {
        type: Sequelize.TEXT,
        allowNull: true
      },

      buyers_order_no: {
        type: Sequelize.STRING(100),
        allowNull: true
      },

      buyers_order_date: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },

      dispatch_doc_no: {
        type: Sequelize.STRING(100),
        allowNull: true
      },

      delivery_note_date: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },

      payment_terms: {
        type: Sequelize.STRING(100),
        allowNull: true
      },

      dispatched_through: {
        type: Sequelize.STRING(255),
        allowNull: true
      },

      bill_of_lading_no: {
        type: Sequelize.STRING(255),
        allowNull: true
      },

      motor_vehicle_no: {
        type: Sequelize.STRING(255),
        allowNull: true
      },

      transport_charges: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.00
      },

      address: {
        type: Sequelize.TEXT,
        allowNull: true
      },

      gstin: {
        type: Sequelize.STRING(50),
        allowNull: true
      },


      gst_mode: {
        type: Sequelize.ENUM('intra', 'inter'),
        allowNull: false,
      },





      buyer_lead_name: {
        type: Sequelize.STRING(255),
        allowNull: true
      },

      buyer_address: {
        type: Sequelize.TEXT,
        allowNull: true
      },




      applied_igst: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0.00,
      },

      igst_total_amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.00,
      },






      status: {
        type: DataTypes.ENUM("UNPAID", "PARTIAL", "PAID"),
        allowNull: false,
        defaultValue: "UNPAID",
      },








      applied_cgst: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0.00,
      },

      cgst_total_amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.00,
      },

      applied_sgst: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0.00,
      },

      sgst_total_amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.00,
      },

      gst_total_amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.00,
      },

      total_amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.00,
      },

      grand_total_amount: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0.00,
      },


      terms_of_delivery: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },

      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      },

      deleted_at: {
        allowNull: true,
        type: Sequelize.DATE,
        defaultValue: null
      }
    });

    await queryInterface.addIndex('invoices', ['lead_id']);

    await queryInterface.addIndex('invoices', ['staff_id']);
    await queryInterface.addIndex('invoices', ['invoice_no']);
    await queryInterface.addIndex('invoices', ['invoice_date']);
    await queryInterface.addIndex('invoices', ['deleted_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('invoices');
  }
};