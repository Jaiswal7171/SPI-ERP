"use strict";

const {
    sequelize,
    Voucher,
    VoucherType,
    PurchaseInvoice,
    PurchaseInvoiceItem,
} = require("../../../models");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");

class PurchaseInvoiceRepository {
    static async create(voucherData, invoiceData, invoiceItems) {
        const transaction = await sequelize.transaction();

        try {
            /**
             * Lock voucher type row.
             *
             * This prevents two concurrent requests from generating
             * the same voucher number.
             */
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

            /**
             * Generate voucher number while the voucher type
             * row is locked.
             */
            const voucherNumber = VoucherNumberUtil.generate(voucherType);

            const voucher = await Voucher.create(
                {
                    ...voucherData,
                    voucher_number: voucherNumber,
                },
                {
                    transaction,
                }
            );

            /**
             * Increment next voucher number.
             */
            await voucherType.increment("next_number", {
                by: 1,
                transaction,
            });

            /**
             * Create Purchase Invoice.
             */
            const purchaseInvoice = await PurchaseInvoice.create(
                {
                    ...invoiceData,
                    voucher_id: voucher.id,
                },
                {
                    transaction,
                }
            );

            /**
             * Create Purchase Invoice Items.
             */
            let purchaseInvoiceItems = [];

            if (invoiceItems.length > 0) {
                purchaseInvoiceItems =
                    await PurchaseInvoiceItem.bulkCreate(
                        invoiceItems.map((item) => ({
                            ...item,
                            purchase_invoice_id: purchaseInvoice.id,
                        })),
                        {
                            transaction,
                        }
                    );
            }

            await transaction.commit();

            return {
                voucher,
                purchaseInvoice,
                items: purchaseInvoiceItems,
            };
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }
}

module.exports = PurchaseInvoiceRepository;