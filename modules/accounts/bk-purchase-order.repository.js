"use strict";

const {
    sequelize,
    Voucher,
    VoucherType,
    PurchaseOrder,
    PurchaseOrderItem,
} = require("../../models");

const VoucherNumberUtil = require("../../utils/VoucherNumberUtil");

class PurchaseOrderRepository {
    static async create(voucherData, purchaseOrderData, purchaseItems) {
        const transaction = await sequelize.transaction();

        try {
            /*
                    Lock voucher type row
                    So two users cannot get same number
                  */

            const voucherType = await VoucherType.findOne({
                where: {
                    id: voucherData.voucher_type_id,
                },

                lock: true,

                transaction,
            });

            if (!voucherType) {
                throw new Error("Voucher type not found");
            }

            // Generate final voucher number

            const voucherNumber = VoucherNumberUtil.generate(voucherType);

            // Create Voucher

            const voucher = await Voucher.create(
                {
                    ...voucherData,

                    voucher_number: voucherNumber,
                },
                {
                    transaction,
                },
            );

            // Increase voucher number

            await VoucherType.update(
                {
                    next_number: Number(voucherType.next_number) + 1,
                },

                {
                    where: {
                        id: voucherType.id,
                    },

                    transaction,
                },
            );

            // Create Purchase Order

            const order = await PurchaseOrder.create(
                {
                    ...purchaseOrderData,

                    voucher_id: voucher.id,
                },
                {
                    transaction,
                },
            );

            const items = purchaseItems.map((item) => ({
                ...item,

                purchase_order_id: order.id,
            }));

            await PurchaseOrderItem.bulkCreate(
                items,

                {
                    transaction,

                    validate: true,
                },
            );

            await transaction.commit();

            return {
                voucher,

                order,
            };
        } catch (error) {
            await transaction.rollback();

            throw error;
        }
    }
}

module.exports = PurchaseOrderRepository;
