const {
    Sequelize,
    StockItem,
    Product,
    UomList,
    VoucherType,
    Ledger,
    LedgerGroup,
    Voucher,
    ReceiptNote,
    ReceiptNoteItem,
    PurchaseOrder,
    PurchaseOrderItem,
    ClientConfiguration,
    PurchaseInvoice,
    PurchaseInvoiceItem
} = require("../../../models");
const DocumentNumberUtil = require("../../../utils/document-number.util");


const { Op } = require("sequelize");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");
const PurchaseInvoiceRepository = require("../repo/purchaseInvoice.repository");

class PurchaseInvoiceOperation {

    static async getAllPurchaseInvoices() {
        const invoices = await PurchaseInvoice.findAll({
            include: [
                {
                    model: Ledger,
                    as: "partyAccount",
                    required: false,
                },
                {
                    model: PurchaseOrder,
                    as: "purchaseOrder",
                    required: false,
                    include: [
                        {
                            model: PurchaseInvoice,
                            as: "purchaseInvoices",
                            required: false,
                            attributes: [
                                "id",
                                "grand_total",
                                "status",
                                "created_at",
                            ],
                        },
                    ],
                },
            ],
            order: [["created_at", "DESC"]],
        });

        return invoices.map((invoice) => {
            const poAmount = Number(invoice.purchaseOrder?.grand_total || 0);
            const allInvoices = invoice.purchaseOrder?.purchaseInvoices || [];

            const invoicedAmount = allInvoices
                .filter(
                    (inv) =>
                        new Date(inv.created_at) < new Date(invoice.created_at) ||
                        (
                            new Date(inv.created_at).getTime() ===
                            new Date(invoice.created_at).getTime() &&
                            Number(inv.id) <= Number(invoice.id)
                        )
                )
                .reduce(
                    (total, inv) => total + Number(inv.grand_total || 0),
                    0
                );

            const pendingAmount = Math.max(
                poAmount - invoicedAmount,
                0
            );

            return {
                ...invoice.toJSON(),
                poAmount,
                invoicedAmount,
                pendingAmount,
            };
        });
    }



















    static async SavePurchaseInvoice(data) {
        const {
            voucher_type_id,
            purchase_order_id,
            party_account_id,
            supplier_reference_no,
            supplier_invoice_date,
            supplier_invoice_no,
            invoice_date,
            purchase_ledger_id,
            remarks,
            mycompanyStateId,
            items,
        } = data;

        const companyStateId = Number(mycompanyStateId);
        const partyAccountId = Number(party_account_id);
        const purchaseOrderId = Number(purchase_order_id);
        const purchaseLedgerId = Number(purchase_ledger_id);

        if (!Number.isInteger(companyStateId) || companyStateId <= 0) {
            throw new Error("Invalid company state.");
        }

        if (!Number.isInteger(partyAccountId) || partyAccountId <= 0) {
            throw new Error("Invalid party account.");
        }

        if (!Number.isInteger(purchaseOrderId) || purchaseOrderId <= 0) {
            throw new Error("Invalid purchase order.");
        }

        if (!Number.isInteger(purchaseLedgerId) || purchaseLedgerId <= 0) {
            throw new Error("Invalid purchase ledger.");
        }

        if (!invoice_date) {
            throw new Error("Invoice date is required.");
        }

        if (!Array.isArray(items) || items.length === 0) {
            throw new Error("At least one invoice item is required.");
        }

        const supplierLedger = await Ledger.findOne({
            where: {
                id: partyAccountId,
            },
            attributes: ["id", "state_id", "is_active"],
        });

        if (!supplierLedger) {
            throw new Error("Supplier ledger not found.");
        }

        if (!supplierLedger.is_active) {
            throw new Error("Supplier ledger is inactive.");
        }

        const supplierStateId = Number(supplierLedger.state_id);

        if (!Number.isInteger(supplierStateId) || supplierStateId <= 0) {
            throw new Error("Supplier state is not configured.");
        }

        const isIntraState = supplierStateId === companyStateId;

        const purchaseOrderItemIds = [
            ...new Set(
                items.map((item) => Number(item.purchase_order_item_id))
            ),
        ];

        if (
            purchaseOrderItemIds.some(
                (id) => !Number.isInteger(id) || id <= 0
            )
        ) {
            throw new Error("Invalid purchase order item.");
        }

        const stockItemIds = [
            ...new Set(
                items.map((item) => Number(item.stock_item_id))
            ),
        ];

        if (
            stockItemIds.some(
                (id) => !Number.isInteger(id) || id <= 0
            )
        ) {
            throw new Error("Invalid stock item.");
        }

        const stockItems = await StockItem.findAll({
            where: {
                id: stockItemIds,
            },
            attributes: ["id", "gst_rate"],
        });

        if (stockItems.length !== stockItemIds.length) {
            const existingIds = new Set(
                stockItems.map((item) => Number(item.id))
            );

            const missingIds = stockItemIds.filter(
                (id) => !existingIds.has(id)
            );

            throw new Error(
                `Stock item(s) not found: ${missingIds.join(", ")} `
            );
        }

        const stockItemMap = new Map(
            stockItems.map((item) => [
                Number(item.id),
                item,
            ])
        );

        const invoiceItems = [];

        let totalQty = 0;
        let subTotal = 0;
        let taxableAmount = 0;
        let cgstTotal = 0;
        let sgstTotal = 0;
        let igstTotal = 0;

        for (const item of items) {
            const purchaseOrderItemId = Number(
                item.purchase_order_item_id
            );
            const stockItemId = Number(item.stock_item_id);
            const uomId = Number(item.uom_id);
            const quantity = Number(item.quantity);
            const rate = Number(item.rate);
            const discountPercentage = Number(
                item.discount_percentage || 0
            );

            if (
                !Number.isInteger(purchaseOrderItemId) ||
                purchaseOrderItemId <= 0
            ) {
                throw new Error(
                    `Invalid purchase order item for stock item ${stockItemId}.`
                );
            }

            if (!Number.isInteger(stockItemId) || stockItemId <= 0) {
                throw new Error("Invalid stock item.");
            }

            if (!Number.isInteger(uomId) || uomId <= 0) {
                throw new Error(
                    `Invalid UOM for stock item ${stockItemId}.`
                );
            }

            if (!Number.isFinite(quantity) || quantity <= 0) {
                throw new Error(
                    `Invalid quantity for stock item ${stockItemId}.`
                );
            }

            if (!Number.isFinite(rate) || rate < 0) {
                throw new Error(
                    `Invalid rate for stock item ${stockItemId}.`
                );
            }

            if (
                !Number.isFinite(discountPercentage) ||
                discountPercentage < 0 ||
                discountPercentage > 100
            ) {
                throw new Error(
                    `Invalid discount percentage for stock item ${stockItemId}.`
                );
            }

            const stockItem = stockItemMap.get(stockItemId);

            if (!stockItem) {
                throw new Error(
                    `Stock item ${stockItemId} not found.`
                );
            }

            const gstRate = Number(stockItem.gst_rate || 0);

            if (
                !Number.isFinite(gstRate) ||
                gstRate < 0 ||
                gstRate > 100
            ) {
                throw new Error(
                    `Invalid GST rate for stock item ${stockItemId}.`
                );
            }

            const grossAmount = Number(
                (quantity * rate).toFixed(2)
            );

            const discountAmount = Number(
                (
                    grossAmount *
                    discountPercentage /
                    100
                ).toFixed(2)
            );

            const itemTaxableAmount = Number(
                (
                    grossAmount -
                    discountAmount
                ).toFixed(2)
            );

            const gstAmount = Number(
                (
                    itemTaxableAmount *
                    gstRate /
                    100
                ).toFixed(2)
            );

            let cgstPercentage = 0;
            let sgstPercentage = 0;
            let igstPercentage = 0;
            let cgst = 0;
            let sgst = 0;
            let igst = 0;

            if (isIntraState) {
                cgstPercentage = Number(
                    (gstRate / 2).toFixed(2)
                );
                sgstPercentage = Number(
                    (gstRate / 2).toFixed(2)
                );
                cgst = Number(
                    (gstAmount / 2).toFixed(2)
                );
                sgst = Number(
                    (gstAmount - cgst).toFixed(2)
                );
            } else {
                igstPercentage = gstRate;
                igst = gstAmount;
            }

            const totalAmount = Number(
                (
                    itemTaxableAmount +
                    cgst +
                    sgst +
                    igst
                ).toFixed(2)
            );

            totalQty += quantity;
            subTotal += grossAmount;
            taxableAmount += itemTaxableAmount;
            cgstTotal += cgst;
            sgstTotal += sgst;
            igstTotal += igst;

            invoiceItems.push({
                purchase_order_item_id: purchaseOrderItemId,
                stock_item_id: stockItemId,
                uom_id: uomId,
                description: item.description || null,
                quantity,
                rate,
                discount_percentage: discountPercentage,
                discount_amount: discountAmount,
                taxable_amount: itemTaxableAmount,
                cgst_percentage: cgstPercentage,
                cgst,
                sgst_percentage: sgstPercentage,
                sgst,
                igst_percentage: igstPercentage,
                igst,
                gst_amount: gstAmount,
                total_amount: totalAmount,
            });
        }

        totalQty = Number(totalQty.toFixed(3));
        subTotal = Number(subTotal.toFixed(2));
        taxableAmount = Number(taxableAmount.toFixed(2));
        cgstTotal = Number(cgstTotal.toFixed(2));
        sgstTotal = Number(sgstTotal.toFixed(2));
        igstTotal = Number(igstTotal.toFixed(2));

        const gstAmountTotal = Number(
            (
                cgstTotal +
                sgstTotal +
                igstTotal
            ).toFixed(2)
        );

        const amountBeforeRoundOff = Number(
            (
                taxableAmount +
                gstAmountTotal
            ).toFixed(2)
        );

        const grandTotal = Math.round(
            amountBeforeRoundOff
        );

        const roundOff = Number(
            (
                grandTotal -
                amountBeforeRoundOff
            ).toFixed(2)
        );

        const purchaseInvoiceNo = await DocumentNumberUtil.generate({
            model: PurchaseInvoice,
            fieldName: "purchase_invoice_no",
            prefix: "PINV",
        });
        const voucherData = {
            voucher_type_id,
            voucher_date: invoice_date,
            party_ledger_id: partyAccountId,
            supplier_reference_no: supplier_reference_no || null,
            reference_date: supplier_invoice_date || null,
            narration: remarks || null,
            status: "active",
        };

        const invoiceData = {
            purchase_order_id: purchaseOrderId,
            party_account_id: partyAccountId,
            purchase_ledger_id: purchaseLedgerId,
            supplier_invoice_no: supplier_reference_no || null,
            purchase_invoice_no: purchaseInvoiceNo,

            supplier_invoice_date: supplier_invoice_date || null,
            invoice_date,
            status: "draft",
            total_qty: totalQty,
            taxable_amount: taxableAmount,
            sub_total: subTotal,
            cgst: cgstTotal,
            sgst: sgstTotal,
            igst: igstTotal,
            gst_amount_total: gstAmountTotal,
            round_off: roundOff,
            grand_total: grandTotal,
            remarks: remarks || null,
        };

        const result = await PurchaseInvoiceRepository.create(
            voucherData,
            invoiceData,
            invoiceItems
        );

        console.log("Purchase invoice created:", result);

        const purchaseOrderItems = await PurchaseOrderItem.findAll({
            where: {
                purchase_order_id: purchaseOrderId,
            },
            attributes: ["id", "quantity"],
            raw: true,
        });

        const purchaseInvoices = await PurchaseInvoice.findAll({
            where: {
                purchase_order_id: purchaseOrderId,
                status: ["draft", "posted"],
            },
            attributes: ["id"],
            raw: true,
        });

        const purchaseInvoiceIds = purchaseInvoices.map(
            (invoice) => invoice.id
        );

        let isCompleted = false;

        if (purchaseInvoiceIds.length) {
            const invoicedItems = await PurchaseInvoiceItem.findAll({
                where: {
                    purchase_invoice_id: purchaseInvoiceIds,
                },
                attributes: [
                    "purchase_order_item_id",
                    "quantity",
                ],
                raw: true,
            });

            const invoicedQtyMap = new Map();

            for (const item of invoicedItems) {
                const purchaseOrderItemId = Number(
                    item.purchase_order_item_id
                );

                const quantity = Number(item.quantity || 0);

                invoicedQtyMap.set(
                    purchaseOrderItemId,
                    (invoicedQtyMap.get(purchaseOrderItemId) || 0) +
                    quantity
                );
            }

            isCompleted = purchaseOrderItems.every((item) => {
                const orderedQty = Number(item.quantity || 0);
                const invoicedQty =
                    invoicedQtyMap.get(Number(item.id)) || 0;

                return invoicedQty >= orderedQty;
            });
        }

        if (isCompleted) {
            await PurchaseOrder.update(
                {
                    status: "completed",
                },
                {
                    where: {
                        id: purchaseOrderId,
                    },
                }
            );
        }

        return result;
    }




































































































































    static async getPendingPurchaseInvoices(partyAccountId) {

        return await PurchaseOrder.findAll({

            where: {
                party_account_id: partyAccountId,
                status: {
                    [Op.in]: ["Pending"],
                },
            },

            include: [
                {
                    model: Voucher,
                    as: "voucher",
                    attributes: [
                        "voucher_number",
                        "voucher_date",
                    ],
                    where: {
                        status: "active",
                    },
                    required: true,
                },
            ],

            order: [
                [
                    {
                        model: Voucher,
                        as: "voucher",
                    },
                    "voucher_date",
                    "DESC",
                ],
            ],

        });

    }























    static async createPurchaseInvoice(voucherType, purchaseOrderId) {
        if (!voucherType) {
            throw new Error("Voucher Type is required.");
        }

        if (!purchaseOrderId) {
            throw new Error("Purchase Order ID is required.");
        }

        const purchaseOrder = await PurchaseOrder.findOne({
            where: {
                id: purchaseOrderId,
            },
        });

        if (!purchaseOrder) {
            throw new Error("Purchase Order not found.");
        }

        if (purchaseOrder.status !== "pending") {
            throw new Error("Purchase Order is not available for Purchase Invoice.");
        }

        const [findledger, purchaseLedgerData, purchaseOrderItems, companyConfig] =
            await Promise.all([
                Ledger.findOne({
                    where: {
                        id: purchaseOrder.party_account_id,
                        is_active: true,
                    },
                }),

                Ledger.findOne({
                    where: {
                        id: purchaseOrder.purchase_ledger_id,
                        is_active: true,
                    },
                }),

                PurchaseOrderItem.findAll({
                    where: {
                        purchase_order_id: purchaseOrder.id,
                    },
                    include: [
                        {
                            model: StockItem,
                            as: "product",
                        },
                        {
                            model: UomList,
                            as: "uom",
                        },
                    ],
                }),

                ClientConfiguration.findOne({
                    attributes: ["state_id"],
                    raw: true,
                }),
            ]);

        if (!findledger) {
            throw new Error("Party ledger not found or inactive.");
        }

        if (!purchaseLedgerData) {
            throw new Error("Purchase ledger not found or inactive.");
        }

        if (!purchaseOrderItems.length) {
            throw new Error("Purchase Order has no items.");
        }

        const invoices = await PurchaseInvoice.findAll({
            attributes: ["id"],
            where: {
                purchase_order_id: purchaseOrder.id,
                status: {
                    [Op.ne]: "cancelled",
                },
            },
            raw: true,
        });

        const invoiceIds = invoices.map((invoice) => invoice.id);

        const invoicedItems = invoiceIds.length
            ? await PurchaseInvoiceItem.findAll({
                attributes: [
                    "purchase_order_item_id",
                    [
                        Sequelize.fn("SUM", Sequelize.col("quantity")),
                        "invoiced_qty",
                    ],
                ],
                where: {
                    purchase_invoice_id: {
                        [Op.in]: invoiceIds,
                    },
                },
                group: ["purchase_order_item_id"],
                raw: true,
            })
            : [];

        const invoicedQtyMap = new Map(
            invoicedItems.map((item) => [
                Number(item.purchase_order_item_id),
                Number(item.invoiced_qty || 0),
            ])
        );

        // Calculate remaining quantity against already invoiced quantity.
        const remainingItems = purchaseOrderItems
            .map((item) => {
                const orderedQty = Number(item.quantity || 0);
                const invoicedQty =
                    invoicedQtyMap.get(Number(item.id)) || 0;

                const remainingQty = Math.max(
                    orderedQty - invoicedQty,
                    0
                );

                return {
                    ...item.toJSON(),
                    quantity: remainingQty,
                };
            })
            .filter((item) => item.quantity > 0);

        if (!remainingItems.length) {
            throw new Error(
                "This Purchase Order has already been fully invoiced."
            );
        }

        const nextVoucherNumber =
            await VoucherNumberUtil.generate(voucherType);

        return {
            voucherType,
            nextVoucherNumber,
            purchaseOrder,
            findledger,
            purchaseOrderItems: remainingItems,
            purchaseLedgerData,
            mycompanyStateId: companyConfig?.state_id ?? null,
        };
    }




}

module.exports = PurchaseInvoiceOperation;