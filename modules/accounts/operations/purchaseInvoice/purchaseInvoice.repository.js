const DocumentNumberUtil = require("../../../../utils/document-number.util");

const {
    sequelize,
    Sequelize,
    Product,
    UomList,
    VoucherType,
    Ledger,
    LedgerGroup,
  
    PurchaseOrder,
    PurchaseOrderItem,
    PurchaseInvoice,
    PurchaseInvoiceItem
} = require("../../../../models");

class PurchaseInvoiceRepository {

    static async generateInvoiceNumber(transaction) {
        return DocumentNumberUtil.generate({
            model: PurchaseInvoice,
            fieldName: "purchase_invoice_no",
            prefix: "PINV",
            transaction,
        });
    }

    static async create(
      
        invoiceData,
        invoiceItems,
        transaction
    ) {
   
        const purchaseInvoice =
            await PurchaseInvoice.create(
                {
                    ...invoiceData,
                
                },
                {
                    transaction,
                }
            );

        const items =
            await PurchaseInvoiceItem.bulkCreate(
                invoiceItems.map((item) => ({
                    ...item,
                    purchase_invoice_id:
                        purchaseInvoice.id,
                })),
                {
                    transaction,
                }
            );

        return {
          
            purchaseInvoice,
            items,
        };
    }

    static async updatePurchaseOrderStatus(
        purchaseOrderId,
        transaction
    ) {
        const purchaseOrderItems =
            await PurchaseOrderItem.findAll({
                where: {
                    purchase_order_id:
                        purchaseOrderId,
                },
                attributes: [
                    "id",
                    "quantity",
                ],
                raw: true,
                transaction,
            });

        const purchaseInvoices =
            await PurchaseInvoice.findAll({
                where: {
                    purchase_order_id:
                        purchaseOrderId,
                },
                attributes: ["id"],
                raw: true,
                transaction,
            });

        const purchaseInvoiceIds =
            purchaseInvoices.map(
                (invoice) => invoice.id
            );

        if (!purchaseInvoiceIds.length) {
            return;
        }

        const invoicedItems =
            await PurchaseInvoiceItem.findAll({
                where: {
                    purchase_invoice_id:
                        purchaseInvoiceIds,
                },
                attributes: [
                    "purchase_order_item_id",
                    "quantity",
                ],
                raw: true,
                transaction,
            });

        const invoicedQtyMap = new Map();

        for (const item of invoicedItems) {
            const purchaseOrderItemId =
                Number(
                    item.purchase_order_item_id
                );

            const quantity =
                Number(item.quantity || 0);

            invoicedQtyMap.set(
                purchaseOrderItemId,
                (
                    invoicedQtyMap.get(
                        purchaseOrderItemId
                    ) || 0
                ) + quantity
            );
        }

        const isCompleted =
            purchaseOrderItems.every(
                (item) => {
                    const orderedQty =
                        Number(
                            item.quantity || 0
                        );

                    const invoicedQty =
                        invoicedQtyMap.get(
                            Number(item.id)
                        ) || 0;

                    return (
                        invoicedQty >=
                        orderedQty
                    );
                }
            );

        if (isCompleted) {
            await PurchaseOrder.update(
                {
                    status: "completed",
                },
                {
                    where: {
                        id: purchaseOrderId,
                    },
                    transaction,
                }
            );
        }
    }
}

module.exports =
    PurchaseInvoiceRepository;