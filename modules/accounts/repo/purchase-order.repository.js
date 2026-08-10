"use strict";

const {
    sequelize,
    Voucher,
    VoucherType,
    PurchaseOrder,
    PurchaseOrderItem,
} = require("../../../models");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");

class PurchaseOrderRepository {
    static async create(voucherData, purchaseOrderData, purchaseItems) {

        const transaction = await sequelize.transaction();

        try {

            // Lock voucher type row
            const voucherType = await VoucherType.findOne({
                where: {
                    id: voucherData.voucher_type_id,
                },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });

            if (!voucherType) {
                throw new Error("Voucher type not found.");
            }

            // Generate Voucher Number
            const voucherNumber = VoucherNumberUtil.generate(voucherType);

            // Create Voucher
            const voucher = await Voucher.create(
                {
                    ...voucherData,

                    voucher_number: voucherNumber,
                },
                {
                    transaction,
                }
            );

            // Increment next voucher number
            await voucherType.increment(
                "next_number",
                {
                    by: 1,
                    transaction,
                }
            );

            // Create Purchase Order
            const order = await PurchaseOrder.create(
                {
                    ...purchaseOrderData,

                    voucher_id: voucher.id,

                    purchase_order_no: voucher.voucher_number,
                },
                {
                    transaction,
                }
            );

            // Prepare Purchase Items
            const items = purchaseItems.map((item) => ({
                ...item,

                purchase_order_id: order.id,
            }));

            // Save Purchase Items
            await PurchaseOrderItem.bulkCreate(items, {
                transaction,
                validate: true,
            });

            await transaction.commit();

            return {
                voucher,
                order,
                items,
            };

        } catch (error) {

            await transaction.rollback();

            throw error;
        }
    }
}

module.exports = PurchaseOrderRepository;