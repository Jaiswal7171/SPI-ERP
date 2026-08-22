"use strict";

const {
    sequelize,
    PurchaseOrder,
    PurchaseOrderItem,
} = require("../../../models");

const DocumentNumberUtil = require("../../../utils/document-number.util");

class PurchaseOrderRepository {
    static async create(purchaseOrderData, purchaseItems) {
        if (!purchaseOrderData || typeof purchaseOrderData !== "object") {
            throw new Error("Purchase order data is required.");
        }

        if (!Array.isArray(purchaseItems) || purchaseItems.length === 0) {
            throw new Error("At least one purchase order item is required.");
        }

        const transaction = await sequelize.transaction();

        try {
            const purchaseOrderNo = await DocumentNumberUtil.generate({
                model: PurchaseOrder,
                fieldName: "purchase_order_no",
                prefix: "PO",
                transaction,
            });

            const order = await PurchaseOrder.create(
                {
                    ...purchaseOrderData,
                    purchase_order_no: purchaseOrderNo,
                },
                {
                    transaction,
                },
            );

            if (!order || !order.id) {
                throw new Error("Failed to create purchase order.");
            }

            const items = purchaseItems.map((item) => ({
                ...item,
                purchase_order_id: order.id,
            }));

            const createdItems = await PurchaseOrderItem.bulkCreate(items, {
                transaction,
                validate: true,
            });

            if (!createdItems || createdItems.length !== items.length) {
                throw new Error("Failed to create all purchase order items.");
            }

            await transaction.commit();

            return {
                order,
                items: createdItems,
            };
        } catch (error) {
            if (!transaction.finished) {
                await transaction.rollback();
            }

            throw error;
        }
    }
}

module.exports = PurchaseOrderRepository;