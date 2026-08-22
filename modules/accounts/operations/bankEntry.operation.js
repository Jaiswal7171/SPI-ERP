
"use strict";

const {
    sequelize,

    VoucherType,
    PurchaseOrder,
    Ledger,
    BankTransactionDetail,
    PurchaseInvoice,
    Sequelize,
    Invoice,
} = require("../../../models");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");
const { PurchaseInvoiceService } = require("../viewservices/purchaseInvoice.viewservices");
const { Op } = require('sequelize');

class BankEntryOperation {







    static async SaveBankEntry(data) {
        const {
            financial_year_id,
            voucher_type_id,
            transaction_date,
            transaction_type,
            bank_account_id,
            party_ledger_id,
            purchase_invoice_id,
            sales_invoice_id,
            payment_mode,
            entry_type,
            amount,
            cheque_number,
            utr_number,
            remarks,
        } = data;

        const transaction = await sequelize.transaction();

        try {
            if (!["BANK_PAYMENT", "BANK_RECEIPT"].includes(transaction_type)) {
                throw new Error("Invalid transaction type.");
            }

            if (!bank_account_id) {
                throw new Error("Bank account is required.");
            }

          
            if (!party_ledger_id) {
                throw new Error("Party ledger is required.");
            }

            const paymentAmount = Number(amount);

            if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
                throw new Error("Amount must be greater than zero.");
            }

            let invoice;
            let invoiceTotal;
            let invoiceIdField;
            let paymentType;

            if (transaction_type === "BANK_PAYMENT") {
                if (!purchase_invoice_id) {
                    throw new Error(
                        "Purchase invoice is required for bank payment."
                    );
                }

                if (sales_invoice_id) {
                    throw new Error(
                        "Sales invoice is not allowed for bank payment."
                    );
                }

                invoice = await PurchaseInvoice.findByPk(
                    purchase_invoice_id,
                    {
                        transaction,
                        lock: transaction.LOCK.UPDATE,
                    }
                );

                if (!invoice) {
                    throw new Error("Purchase invoice not found.");
                }

                invoiceTotal = Number(invoice.grand_total || 0);
                invoiceIdField = "purchase_invoice_id";
                paymentType = "BANK_PAYMENT";
            }

        
            if (transaction_type === "BANK_RECEIPT") {
                if (!sales_invoice_id) {
                    throw new Error(
                        "Sales invoice is required for bank receipt."
                    );
                }

                if (purchase_invoice_id) {
                    throw new Error(
                        "Purchase invoice is not allowed for bank receipt."
                    );
                }

                invoice = await Invoice.findByPk(
                    sales_invoice_id,
                    {
                        transaction,
                        lock: transaction.LOCK.UPDATE,
                    }
                );

                if (!invoice) {
                    throw new Error("Sales invoice not found.");
                }

                invoiceTotal = Number(invoice.grand_total_amount || 0);
                invoiceIdField = "sales_invoice_id";
                paymentType = "BANK_RECEIPT";
            }

            if (invoiceTotal <= 0) {
                throw new Error("Invoice total must be greater than zero.");
            }

            // --------------------------------------------------
            // GET ALREADY PAID AMOUNT
            // --------------------------------------------------
            const paidResult = await BankTransactionDetail.findOne({
                attributes: [
                    [
                        Sequelize.fn(
                            "COALESCE",
                            Sequelize.fn(
                                "SUM",
                                Sequelize.col("amount")
                            ),
                            0
                        ),
                        "paid_amount",
                    ],
                ],
                where: {
                    [invoiceIdField]:
                        transaction_type === "BANK_PAYMENT"
                            ? purchase_invoice_id
                            : sales_invoice_id,

                    transaction_type: paymentType,
                },
                transaction,
            });

            const paidAmount = Number(
                paidResult?.get("paid_amount") || 0
            );

            const pendingAmount = Math.max(
                invoiceTotal - paidAmount,
                0
            );

            // --------------------------------------------------
            // PREVENT OVER PAYMENT
            // --------------------------------------------------
            if (paymentAmount > pendingAmount) {
                throw new Error(
                    `Payment exceeds pending amount. Maximum allowed: ${pendingAmount.toFixed(
                        2
                    )}`
                );
            }

            // --------------------------------------------------
            // CALCULATE NEW STATUS
            // --------------------------------------------------
            const newPaidAmount =
                paidAmount + paymentAmount;

            let paymentStatus = "UNPAID";

            if (newPaidAmount >= invoiceTotal) {
                paymentStatus = "PAID";
            } else if (newPaidAmount > 0) {
                paymentStatus = "PARTIAL";
            }

            // --------------------------------------------------
            // GET VOUCHER TYPE
            // --------------------------------------------------
            const voucherType = await VoucherType.findByPk(
                voucher_type_id,
                {
                    transaction,
                    lock: transaction.LOCK.UPDATE,
                }
            );

            if (!voucherType) {
                throw new Error("Voucher type not found.");
            }


            const bankTransaction =
                await BankTransactionDetail.create(
                    {

                        bank_ledger_id: bank_account_id,

                        // ADDED: party ledger is required by BankTransactionDetail
                        party_ledger_id: party_ledger_id,

                        purchase_invoice_id:
                            purchase_invoice_id || null,

                        sales_invoice_id:
                            sales_invoice_id || null,

                        transaction_type,

                        amount: paymentAmount,

                        entry_type,

                        transaction_date,

                        transaction_mode: payment_mode,

                        cheque_number:
                            cheque_number?.trim() || null,

                        utr_number:
                            utr_number?.trim() || null,

                        reconciliation_status:
                            "UNRECONCILED",
                    },
                    { transaction }
                );

            // --------------------------------------------------
            // UPDATE INVOICE PAYMENT STATUS
            // --------------------------------------------------
            await invoice.update(
                {
                    status: paymentStatus,
                },
                { transaction }
            );

            await transaction.commit();

            return {

                bankTransaction,
                invoiceTotal,
                paidAmount,
                paymentAmount,
                pendingAmount: Math.max(
                    invoiceTotal - newPaidAmount,
                    0
                ),
                paymentStatus,
            };
        } catch (error) {
            if (!transaction.finished) {
                await transaction.rollback();
            }

            throw error;
        }
    }





































    static async getBankEntryList() {
        return await BankTransactionDetail.findAll({
            attributes: [
                "id",
                "uuid",
                "transaction_date",
                "transaction_type",
                "amount",
                "transaction_mode",
                "entry_type",
                "cheque_number",
                "utr_number",
                "reconciliation_status",
                "created_at",
            ],

            include: [


                {
                    model: Ledger,
                    as: "partyLedger",
                    required: true,
                    attributes: [
                        "id",
                        "ledger_name",
                    ],
                },

                {
                    model: Ledger,
                    as: "bankLedger",
                    required: true,
                    attributes: [
                        "id",
                        "ledger_name",
                    ],
                },

                {
                    model: PurchaseInvoice,
                    as: "purchaseInvoice",
                    required: false,
                    attributes: [
                        "id",
                        "purchase_invoice_no",
                        "uuid",
                    ],
                },

                {
                    model: Invoice,
                    as: "salesInvoice",
                    required: false,
                    attributes: [
                        "id",
                        "invoice_no",
                        "uuid",
                    ],
                },
            ],

            order: [["created_at", "DESC"]],
        });
    }






    static async getSettelements() {
        return await PurchaseOrder.findAll({

            include: [
                {
                    model: Ledger,
                    as: "partyAccount",
                    attributes: [
                        "id",
                        "ledger_name",
                    ],
                },
            ],

            order: [["id", "DESC"]],
        });
    }






}

module.exports = BankEntryOperation;

