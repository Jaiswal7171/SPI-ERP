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



      voucher_id: {
        type: Sequelize.BIGINT.UNSIGNED,
        allowNull: false,
        unique: true,

        references: {
          model: "vouchers",
          key: "id",
        },

        onUpdate: "CASCADE",
        onDelete: "CASCADE",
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
        defaultValue: 0.0,
      },



      /*
       * Bank generated reference number
       */
      bank_reference_number: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      /*
       * Bank value date
       */
      value_date: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },

      /*
       * Bank Reconciliation
       */
      reconciliation_status: {
        type: Sequelize.STRING(30),
        allowNull: false,
        defaultValue: "UNRECONCILED",
      },

      reconciled_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      /*
       * Timestamps
       */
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

      /*
       * Soft Delete
       */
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