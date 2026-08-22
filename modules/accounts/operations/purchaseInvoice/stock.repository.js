"use strict";

const { StockItem } = require("../../../../models");

class StockRepository {
    static async increaseStockFromPurchaseInvoice(
        invoiceItems,
        transaction
    ) {
        if (!Array.isArray(invoiceItems) || !invoiceItems.length) {
            throw new Error(
                "Purchase invoice items are required for stock update."
            );
        }

        if (!transaction) {
            throw new Error(
                "Database transaction is required for stock update."
            );
        }

        for (const item of invoiceItems) {
            const productId = Number(item.stock_item_id);
            const quantity = Number(item.quantity);

            if (
                !Number.isInteger(productId) ||
                productId <= 0
            ) {
                throw new Error(
                    "Invalid stock product ID."
                );
            }

            if (
                !Number.isFinite(quantity) ||
                quantity <= 0
            ) {
                throw new Error(
                    `Invalid purchase quantity for product ${productId}.`
                );
            }

            const stockItem =
                await StockItem.findOne({
                    where: {
                        stock_product_id: productId,
                        is_active: true,
                    },
                    transaction,
                    lock: transaction.LOCK.UPDATE,
                });

            if (!stockItem) {
                throw new Error(
                    `Stock record not found for product ${productId}.`
                );
            }

            const currentInwardQuantity =
                Number(
                    stockItem.inward_quantity || 0
                );

            const currentQuantity =
                Number(
                    stockItem.current_quantity || 0
                );

            const newInwardQuantity =
                currentInwardQuantity + quantity;

            const newCurrentQuantity =
                currentQuantity + quantity;

            await stockItem.update(
                {
                    inward_quantity:
                        newInwardQuantity,

                    current_quantity:
                        newCurrentQuantity,
                },
                {
                    transaction,
                }
            );
        }
    }
}

module.exports = StockRepository;