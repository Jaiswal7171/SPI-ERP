"use strict";

const {
    sequelize,
    Voucher,
    VoucherType,
    ReceiptNote,
    ReceiptNoteItem,
} = require("../../../models");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");

class ReceiptRepository {

    
    static async create(voucherData, receiptData, receiptItems) {
        const transaction = await sequelize.transaction();

        try {
            // Lock voucher type for generating next voucher number
            const voucherType = await VoucherType.findByPk(
                voucherData.voucher_type_id,
                {
                    transaction,
                    lock: transaction.LOCK.UPDATE,
                }
            );

            if (!voucherType) {
                throw new Error("Voucher type not found.");
            }

            const voucher = await Voucher.create(
                {
                    ...voucherData,
                    voucher_number: VoucherNumberUtil.generate(voucherType),
                },
                { transaction }
            );

            await voucherType.increment("next_number", {
                by: 1,
                transaction,
            });

            const receiptNote = await ReceiptNote.create(
                {
                    ...receiptData,
                    voucher_id: voucher.id,
                },
                { transaction }
            );

            if (receiptItems.length) {
                await ReceiptNoteItem.bulkCreate(
                    receiptItems.map(item => ({
                        ...item,
                        receipt_note_id: receiptNote.id,
                    })),
                    {
                        transaction,
                    }
                );
            }

            await transaction.commit();

            return {
                voucher,
                receiptNote,
                items: receiptItems,
            };
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }
}

module.exports = ReceiptRepository;