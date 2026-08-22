"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("bank_transaction_details", {
      id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },

      uuid: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        defaultValue: Sequelize.UUIDV4,
      },

      transaction_date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      purchase_invoice_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,

        references: {
          model: "purchase_invoices",
          key: "id",
        },

        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      sales_invoice_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: true,

        references: {
          model: "invoices",
          key: "id",
        },

        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

  
      party_ledger_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,

        references: {
          model: "ledgers",
          key: "id",
        },

        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      bank_ledger_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,

        references: {
          model: "ledgers",
          key: "id",
        },

        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      transaction_type: {
        type: Sequelize.STRING(50),
        allowNull: false,
      },

      transaction_mode: {
        type: Sequelize.STRING(30),
        allowNull: true,
      },

      entry_type: {
        type: Sequelize.STRING(30),
        allowNull: true,
      },

      cheque_number: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },

      cheque_date: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },

      utr_number: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      amount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      bank_reference_number: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      value_date: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },

      reconciliation_status: {
        type: Sequelize.STRING(30),
        allowNull: false,
        defaultValue: "UNRECONCILED",
      },

      reconciled_at: {
        type: Sequelize.DATE,
        allowNull: true,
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

    /*
     * Indexes
     */

    await queryInterface.addIndex(
      "bank_transaction_details",
      ["purchase_invoice_id"],
      {
        name: "idx_bank_transaction_details_purchase_invoice_id",
      }
    );

    await queryInterface.addIndex(
      "bank_transaction_details",
      ["sales_invoice_id"],
      {
        name: "idx_bank_transaction_details_sales_invoice_id",
      }
    );

    await queryInterface.addIndex(
      "bank_transaction_details",
      ["party_ledger_id"],
      {
        name: "idx_bank_transaction_details_party_ledger_id",
      }
    );

    await queryInterface.addIndex(
      "bank_transaction_details",
      ["bank_ledger_id"],
      {
        name: "idx_bank_transaction_details_bank_ledger_id",
      }
    );

    await queryInterface.addIndex(
      "bank_transaction_details",
      ["transaction_type"],
      {
        name: "idx_bank_transaction_details_transaction_type",
      }
    );

    await queryInterface.addIndex(
      "bank_transaction_details",
      ["reconciliation_status"],
      {
        name: "idx_bank_transaction_details_reconciliation_status",
      }
    );

    await queryInterface.addIndex(
      "bank_transaction_details",
      ["utr_number"],
      {
        name: "idx_bank_transaction_details_utr_number",
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("bank_transaction_details");
  },
};