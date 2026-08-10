"use strict";

const {
    sequelize,
    Voucher,
    VoucherType,
    SalesOrder,
    SalesOrderItem,
} = require("../../../models");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");

class SalesOrderRepository {

    static async create(voucherData, salesOrderData, salesItems) {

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
            await voucherType.increment("next_number", {
                by: 1,
                transaction,
            });

            // Create Sales Order
            const order = await SalesOrder.create(
                {
                    ...salesOrderData,
                    voucher_id: voucher.id,
                    sales_order_no: voucher.voucher_number,
                },
                {
                    transaction,
                }
            );

            // Prepare Sales Order Items
            const items = salesItems.map((item) => ({
                ...item,
                sales_order_id: order.id,
            }));

            // Save Sales Order Items
            await SalesOrderItem.bulkCreate(items, {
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

module.exports = SalesOrderRepository;