const {
    sequelize,
    Sequelize,
    Invoice,
    Lead,
    Product,
    UomList,
    VoucherType,
    Ledger,
    LedgerGroup,

    ReceiptNote,
    ReceiptNoteItem,
    PurchaseOrder,
    PurchaseOrderItem,
    ClientConfiguration,
    PurchaseInvoice,
    BankTransactionDetail,
    PurchaseInvoiceItem
} = require("../../../models");
const DocumentNumberUtil = require("../../../utils/document-number.util");
const { Op } = require("sequelize");
const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");

const PurchaseInvoiceCalculator = require("./purchaseInvoice/purchaseInvoice.calculator");
const PurchaseInvoiceRepository = require("./purchaseInvoice/purchaseInvoice.repository");
const StockRepository =
    require("./purchaseInvoice/stock.repository"); // adjust path to your actual structure




class PurchaseInvoiceOperation {





    static async SavePurchaseInvoiceData(getAllPurchaseInvoiceData) {


        const {
            voucher_type_id,
            purchase_order_id,
            party_account_id,
            supplier_invoice_no,
            supplier_invoice_date,
            invoice_date,
            remarks,
            mycompanyStateId,
            items,
        } = getAllPurchaseInvoiceData;

        const companyStateId = Number(mycompanyStateId);
        const partyAccountId = Number(party_account_id);
        const purchaseOrderId = Number(purchase_order_id);


        if (!Array.isArray(items) || !items.length) {
            throw new Error("Purchase invoice items are required.");
        }

        return await sequelize.transaction(async (transaction) => {

            const supplierLedger = await Ledger.findOne({
                where: {
                    id: partyAccountId,
                },
                attributes: ["id", "state_id", "is_active"],
                transaction,
            });

            if (!supplierLedger) {
                throw new Error("Supplier ledger not found.");
            }

            if (!supplierLedger.is_active) {
                throw new Error("Supplier ledger is inactive.");
            }

            const supplierStateId = Number(
                supplierLedger.state_id
            );

            if (
                !Number.isInteger(supplierStateId) ||
                supplierStateId <= 0
            ) {
                throw new Error(
                    "Supplier state is not configured."
                );
            }

            const isIntraState =
                supplierStateId === companyStateId;

            const stockItemIds = [
                ...new Set(
                    items.map(
                        (item) =>
                            Number(item.stock_item_id)
                    )
                ),
            ];

            if (
                stockItemIds.some(
                    (id) =>
                        !Number.isInteger(id) ||
                        id <= 0
                )
            ) {
                throw new Error(
                    "Invalid stock item."
                );
            }

            const stockItems =
                await Product.findAll({
                    where: {
                        id: stockItemIds,
                    },
                    attributes: [
                        "id",
                        "gst_rate",
                        "product_stock_name",

                    ],
                    transaction,
                });

            if (
                stockItems.length !==
                stockItemIds.length
            ) {
                const existingIds =
                    new Set(
                        stockItems.map(
                            (item) =>
                                Number(item.id)
                        )
                    );

                const missingIds =
                    stockItemIds.filter(
                        (id) =>
                            !existingIds.has(id)
                    );

                throw new Error(
                    `Stock item(s) not found: ${missingIds.join(", ")}`
                );
            }

            const stockItemMap =
                new Map(
                    stockItems.map(
                        (item) => [
                            Number(item.id),
                            item,
                        ]
                    )
                );

            const calculatedInvoice =
                PurchaseInvoiceCalculator.calculateInvoice(
                    items,
                    stockItemMap,
                    isIntraState
                );

            const purchaseInvoiceNo =
                await PurchaseInvoiceRepository.generateInvoiceNumber(
                    transaction
                );

            const invoiceData = {
                purchase_order_id: purchaseOrderId,
                party_account_id: partyAccountId,
                supplier_invoice_no:
                    supplier_invoice_no || null,
                purchase_invoice_no:
                    purchaseInvoiceNo,
                supplier_invoice_date:
                    supplier_invoice_date || null,
                invoice_date,
                status: "UNPAID",

                total_qty:
                    calculatedInvoice.totalQty,

                taxable_amount:
                    calculatedInvoice.taxableAmount,

                sub_total:
                    calculatedInvoice.subTotal,

                cgst:
                    calculatedInvoice.cgst,

                sgst:
                    calculatedInvoice.sgst,

                igst:
                    calculatedInvoice.igst,

                gst_amount_total:
                    calculatedInvoice.gstAmountTotal,

                round_off:
                    calculatedInvoice.roundOff,

                grand_total:
                    calculatedInvoice.grandTotal,

                remarks: remarks || null,
            };

            const result =
                await PurchaseInvoiceRepository.create(

                    invoiceData,
                    calculatedInvoice.invoiceItems,
                    transaction
                );

            await StockRepository.increaseStockFromPurchaseInvoice(
                calculatedInvoice.invoiceItems,
                transaction
            );

            await PurchaseInvoiceRepository.updatePurchaseOrderStatus(
                purchaseOrderId,
                transaction
            );

            return result;
        });
    }






















    static async getPendingPurchaseInvoices(partyAccountId) {
        return await PurchaseOrder.findAll({
            where: {
                party_account_id: partyAccountId,
                status: "pending",
            },

            order: [
                ["order_date", "DESC"],
            ],
        });
    }




























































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
                    attributes: [
                        "id",
                        "purchase_order_no",
                        "grand_total",
                    ],
                },
            ],
            order: [["created_at", "DESC"]],
        });

        const invoiceIds = invoices.map((invoice) => invoice.id);

        const payments = invoiceIds.length
            ? await BankTransactionDetail.findAll({
                attributes: [
                    "purchase_invoice_id",
                    [
                        Sequelize.fn("SUM", Sequelize.col("amount")),
                        "paid_amount",
                    ],
                ],
                where: {
                    purchase_invoice_id: {
                        [Op.in]: invoiceIds,
                    },
                    transaction_type: "BANK_PAYMENT",
                    reconciliation_status: {
                        [Op.ne]: "CANCELLED",
                    },
                },
                group: ["purchase_invoice_id"],
                raw: true,
            })
            : [];

        const paidMap = new Map(
            payments.map((payment) => [
                String(payment.purchase_invoice_id),
                Number(payment.paid_amount || 0),
            ])
        );

        return invoices.map((invoice) => {
            const invoiceAmount = Number(invoice.grand_total || 0);

            const paidAmount =
                paidMap.get(String(invoice.id)) || 0;

            const outstandingAmount = Math.max(
                invoiceAmount - paidAmount,
                0
            );

            return {
                ...invoice.toJSON(),

                poAmount: Number(
                    invoice.purchaseOrder?.grand_total || 0
                ),

                invoiceAmount,
                paidAmount,
                outstandingAmount,
            };
        });
    }




    static async getAllSalesInvoice() {
        const invoices = await Invoice.findAll({
            include: [
                {
                    model: Lead,
                    as: "lead",
                    required: false,
                    attributes: [
                        "id",
                        "lead_name",
                        "contact_person_name",
                    ],
                },
            ],
            order: [["created_at", "DESC"]],
        });

        const invoiceIds = invoices.map((invoice) => invoice.id);

        const payments = invoiceIds.length
            ? await BankTransactionDetail.findAll({
                attributes: [
                    "sales_invoice_id",
                    [
                        Sequelize.fn("SUM", Sequelize.col("amount")),
                        "paid_amount",
                    ],
                ],
                where: {
                    sales_invoice_id: {
                        [Op.in]: invoiceIds,
                    },
                    transaction_type: "BANK_RECEIPT",
                    reconciliation_status: {
                        [Op.ne]: "CANCELLED",
                    },
                },
                group: ["sales_invoice_id"],
                raw: true,
            })
            : [];

        const paidMap = new Map(
            payments.map((payment) => [
                String(payment.sales_invoice_id),
                Number(payment.paid_amount || 0),
            ])
        );

        return invoices.map((invoice) => {
            const invoiceAmount = Number(
                invoice.grand_total_amount || 0
            );

            const paidAmount =
                paidMap.get(String(invoice.id)) || 0;

            const outstandingAmount =
                invoiceAmount - paidAmount;

            return {
                ...invoice.toJSON(),

                invoiceAmount,
                paidAmount,
                outstandingAmount,
            };
        });
    }











    static async createPurchaseInvoice(voucherType, purchaseOrderId) {
        const purchaseOrder = await PurchaseOrder.findOne({
            where: { id: purchaseOrderId },
        });

        if (!purchaseOrder) {
            throw new Error("Purchase Order not found.");
        }

        if (purchaseOrder.status !== "pending") {
            throw new Error(
                "Purchase Order is not available for Purchase Invoice."
            );
        }

        const partyLedger = await Ledger.findOne({
            where: {
                id: purchaseOrder.party_account_id,
                is_active: true,
            },
        });

        if (!partyLedger) {
            throw new Error("Party ledger not found or inactive.");
        }

        const purchaseOrderItems = await PurchaseOrderItem.findAll({
            where: {
                purchase_order_id: purchaseOrder.id,
            },
            include: [
                {
                    model: Product,
                    as: "product",
                    attributes: [
                        "product_stock_name",
                        "product_name",
                        "id",
                        "uuid",
                        "gst_rate",
                    ],
                },

                {
                    model: UomList,
                    as: "uom",
                },
            ],
        });

        if (!purchaseOrderItems.length) {
            throw new Error("Purchase Order has no items.");
        }

        const companyConfig = await ClientConfiguration.findOne({
            attributes: ["state_id"],
            raw: true,
        });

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

        const invoiceIds = invoices.map(({ id }) => id);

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

        const remainingItems = purchaseOrderItems
            .map((item) => {
                const invoicedItem = invoicedItems.find(
                    (invoice) =>
                        Number(invoice.purchase_order_item_id) ===
                        Number(item.id)
                );

                const remainingQty =
                    Number(item.quantity || 0) -
                    Number(invoicedItem?.invoiced_qty || 0);

                return {
                    ...item.toJSON(),
                    quantity: Math.max(remainingQty, 0),
                };
            })
            .filter((item) => item.quantity > 0);

        if (!remainingItems.length) {
            throw new Error(
                "This Purchase Order has already been fully invoiced."
            );
        }



        return {
            voucherType,

            purchaseOrder,
            findledger: partyLedger,
            purchaseOrderItems: remainingItems,
            mycompanyStateId: companyConfig?.state_id ?? null,
        };
    }








    static async getPendingPurchaseInvoices(partyAccountId) {
        return await PurchaseOrder.findAll({
            where: {
                party_account_id: partyAccountId,
                status: "pending",
            },

            order: [
                ["order_date", "DESC"],
            ],
        });
    }





    static async purchaseInvoicesById(id, uuid) {
        return await PurchaseInvoice.findOne({
            where: {
                id,
                uuid,
            },

            attributes: [
                "id",
                "uuid",
                "purchase_order_id",
                "supplier_invoice_no",
                "purchase_invoice_no",
                "supplier_invoice_date",
                "party_account_id",
                "invoice_date",
                "status",
                "total_qty",
                "cgst_percentage",
                "sgst_percentage",
                "igst_percentage",
                "taxable_amount",
                "sub_total",
                "cgst",
                "sgst",
                "igst",
                "gst_amount_total",
                "round_off",
                "grand_total",
                "remarks"

            ],

            include: [
                {
                    model: PurchaseOrder,
                    as: "purchaseOrder",
                    attributes: [
                        "id",
                        "purchase_order_no",
                        "order_date",
                        "expected_delivery_date",
                    ],
                },

                // Party Account
                {
                    model: Ledger,
                    as: "partyAccount",
                    attributes: [
                        "id",
                        "ledger_name",
                        "gst_no",
                        "mobile",
                        "address",
                        "state_id",
                        "country_code",
                        "pan_no",
                    ],
                },

                // Purchase Invoice Items
                {
                    model: PurchaseInvoiceItem,
                    as: "items",
                    attributes: [
                        "id",
                        "uuid",
                        "purchase_invoice_id",
                        "purchase_order_item_id",
                        "stock_item_id",
                        "uom_id",
                        "description",
                        "quantity",
                        "rate",
                        "discount_percentage",
                        "discount_amount",
                        "taxable_amount",
                        "cgst_percentage",
                        "cgst",
                        "sgst_percentage",
                        "sgst",
                        "igst_percentage",
                        "igst",
                        "gst_amount",
                        "total_amount",
                    ],

                    include: [
                        // Product / Stock Item
                        {
                            model: Product,
                            as: "stockItem",
                            attributes: [
                                "id",
                                "product_stock_name",
                                "product_item_code",
                                "description",
                                "product_name",
                            ],
                        },

                        // UOM
                        {
                            model: UomList,
                            as: "uom",
                            attributes: [
                                "id",
                                "name",
                                "code",
                            ],
                        },
                    ],
                },
            ],

            order: [
                [
                    { model: PurchaseInvoiceItem, as: "items" },
                    "id",
                    "ASC",
                ],
            ],
        });
    }






}

module.exports = PurchaseInvoiceOperation;