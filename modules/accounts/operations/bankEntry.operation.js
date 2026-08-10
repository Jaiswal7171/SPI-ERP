
"use strict";

const {
    sequelize,
    Voucher,
    VoucherType,
    PurchaseOrder,
    Ledger,
    BankTransactionDetail,
} = require("../../../models");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");

class BankEntryOperation {

    static async SaveBankEntry(data) {
        const {
            financial_year_id,
            voucher_type_id,
            transaction_date,
            transaction_type,
            bank_account_id,
            party_account_id,
            payment_mode,
            entry_type,
            amount,
            cheque_number,
            utr_number,
            remarks,
        } = data;

        const transaction = await sequelize.transaction();

        try {
            const voucherType = await VoucherType.findOne({
                where: {
                    id: voucher_type_id,
                },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });

            if (!voucherType) {
                throw new Error("Voucher type not found.");
            }

            const voucherNumber = VoucherNumberUtil.generate(voucherType);

            const voucher = await Voucher.create(
                {
                    financial_year_id: financial_year_id || 1,
                    voucher_type_id,
                    voucher_number: voucherNumber,
                    voucher_date: transaction_date,
                    party_ledger_id: party_account_id || null,
                    narration: remarks || null,
                    status: "active",
                },
                {
                    transaction,
                }
            );

            const bankTransaction = await BankTransactionDetail.create(
                {
                    voucher_id: voucher.id,
                    bank_ledger_id: bank_account_id,
                    transaction_type,
                    amount,
                    entry_type,
                    transaction_date,
                    transaction_mode: payment_mode,
                    cheque_number: cheque_number || null,
                    utr_number: utr_number || null,
                    reconciliation_status: "UNRECONCILED",
                    reconciled_at: null,
                },
                {
                    transaction,
                }
            );

            await voucherType.increment("next_number", {
                by: 1,
                transaction,
            });

            await transaction.commit();

            return {
                voucher,
                bankTransaction,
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
            include: [
                {
                    model: Voucher,
                    as: "voucher",
                    required: true,
                    attributes: [
                        "id",
                        "voucher_number",
                        "voucher_date",
                        "narration",
                        "status",
                    ],
                    include: [
                        {
                            model: Ledger,
                            as: "partyLedger",
                            required: false,
                            attributes: ["id", "ledger_name"],
                        },
                    ],
                },
                {
                    model: Ledger,
                    as: "bankLedger",
                    required: false,
                    attributes: ["id", "ledger_name"],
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

