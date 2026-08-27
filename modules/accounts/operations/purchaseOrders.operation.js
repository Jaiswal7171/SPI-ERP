"use strict";


const {
    State,
    PurchaseOrder,
    Product, Ledger,
    PurchaseOrderItem,
    UomList,
} = require("../../../models");


const PurchaseOrderRepository = require("../repo/purchase-order.repository");

class PurchaseOrderesOperation {






    static async getPurchaseOrdersByIdForPDf(id) {
        return await PurchaseOrder.findOne({
            where: {
                id,
            },
            include: [

                {
                    model: Ledger,
                    as: "partyAccount",
                },
                {
                    model: PurchaseOrderItem,
                    as: "items",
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
                },
            ],
            order: [["id", "DESC"]],
        });
    }




    static async SavePurchaseOrders(purchaserOrderData) {
        const {
            financial_year_id = 1,
            order_date,
            narration,
            party_account_id,
            items,
            expected_delivery_date,
            remarks,
        } = purchaserOrderData || {};

        const COMPANY_STATE_ID = Number(process.env.COMPANY_STATE_ID);
        const CGST_PERCENTAGE = Number(process.env.CGST_PERCENTAGE || 0);
        const SGST_PERCENTAGE = Number(process.env.SGST_PERCENTAGE || 0);
        const IGST_PERCENTAGE = Number(process.env.IGST_PERCENTAGE || 0);

        if (!COMPANY_STATE_ID) {
            throw new Error("COMPANY_STATE_ID is not configured.");
        }


        if (!order_date) {
            throw new Error("Order date is required.");
        }

        if (!Array.isArray(items) || items.length === 0) {
            throw new Error("At least one purchase item is required.");
        }

        const supplierLedger = await Ledger.findByPk(party_account_id, {
            attributes: ["id", "state_id"],
        });

        if (!supplierLedger) {
            throw new Error("Supplier ledger not found.");
        }

        const supplierStateId = Number(supplierLedger.state_id);

        const productIds = [
            ...new Set(items.map((item) => Number(item.product_id))),
        ];

        const products = await Product.findAll({
            where: {
                id: productIds,
            },
            attributes: ["id", "gst_rate"],
        });

        const productMap = new Map(
            products.map((product) => [
                Number(product.id),
                product,
            ]),
        );

        let sub_total = 0;
        let taxable_amount = 0;
        let cgst = 0;
        let sgst = 0;
        let igst = 0;
        let gst_amount_total = 0;
        let total_qty = 0;

        const purchaseItems = [];

        for (const item of items) {
            const product_id = Number(item.product_id);
            const quantity = Number(item.quantity);
            const uom_id = Number(item.uom_id);
            const rate = Number(item.rate);

            if (!Number.isInteger(product_id) || product_id <= 0) {
                throw new Error("Invalid product.");
            }

            if (!Number.isInteger(uom_id) || uom_id <= 0) {
                throw new Error("Invalid UOM.");
            }

            if (!Number.isFinite(quantity) || quantity <= 0) {
                throw new Error("Invalid quantity.");
            }

            if (!Number.isFinite(rate) || rate < 0) {
                throw new Error("Invalid rate.");
            }

            const product = productMap.get(product_id);

            if (!product) {
                throw new Error(`Stock item ${product_id} not found.`);
            }

            const gst_rate = Number(product.gst_rate || 0);

            const amount = Number(
                (quantity * rate).toFixed(2),
            );

            const gst_amount = Number(
                ((amount * gst_rate) / 100).toFixed(2),
            );

            let itemCGST = 0;
            let itemSGST = 0;
            let itemIGST = 0;

            if (supplierStateId === COMPANY_STATE_ID) {
                itemCGST = Number(
                    (gst_amount / 2).toFixed(2),
                );

                itemSGST = Number(
                    (gst_amount / 2).toFixed(2),
                );

                cgst += itemCGST;
                sgst += itemSGST;
            } else {
                itemIGST = gst_amount;
                igst += itemIGST;
            }

            total_qty += quantity;
            taxable_amount += amount;
            sub_total += amount;
            gst_amount_total += gst_amount;

            purchaseItems.push({
                product_id,
                quantity,
                uom_id,
                rate,
                amount,
                gst_rate,
                cgst: itemCGST,
                sgst: itemSGST,
                igst: itemIGST,
                gst_amount,
            });
        }

        total_qty = Number(total_qty.toFixed(3));
        taxable_amount = Number(taxable_amount.toFixed(2));
        sub_total = Number(sub_total.toFixed(2));
        cgst = Number(cgst.toFixed(2));
        sgst = Number(sgst.toFixed(2));
        igst = Number(igst.toFixed(2));
        gst_amount_total = Number(gst_amount_total.toFixed(2));

        const total_before_rounding = Number(
            (sub_total + gst_amount_total).toFixed(2),
        );

        const grand_total = Math.round(total_before_rounding);

        const round_off = Number(
            (grand_total - total_before_rounding).toFixed(2),
        );

        const purchaseOrderData = {
            financial_year_id,
            party_account_id,
            order_date,
            purchase_order_no: null,
            status: "pending",
            narration: narration || null,
            remarks: remarks || null,
            expected_delivery_date: expected_delivery_date || null,
            taxable_amount,
            total_qty,
            sub_total,
            cgst,
            sgst,
            igst,
            cgst_percentage: CGST_PERCENTAGE,
            sgst_percentage: SGST_PERCENTAGE,
            igst_percentage: IGST_PERCENTAGE,
            gst_amount_total,
            round_off,
            grand_total,
        };

        return await PurchaseOrderRepository.create(
            purchaseOrderData,
            purchaseItems,
        );
    }




    static async getPurchaseOrders() {
        return await PurchaseOrder.findAll({
            attributes: [
                "id",
                "uuid",
                "purchase_order_no",
                "supplier_reference_no",
                "expected_delivery_date",
                "grand_total",
                "status",
                "order_date",
                "created_at"
            ],
            include: [

                {
                    model: Ledger,
                    as: "partyAccount",
                    attributes: [
                        "id",
                        "ledger_name"
                    ]
                }
            ],
            order: [["id", "DESC"]]
        });
    }





    static async getPurchaseOrdersById(id) {
        return await PurchaseOrder.findOne({
            where: {
                id,
            },
            include: [


                {
                    model: Ledger,
                    as: "partyAccount",
                    attributes: [
                        "id",
                        "ledger_name",
                        "gst_no",
                        "pan_no",
                        "country_code",
                        "mobile",
                        "address",
                        "state_id",
                    ],
                    include: [
                        {
                            model: State,
                            as: "state",
                            attributes: ["id"],
                        },
                    ],
                },

                {
                    model: PurchaseOrderItem,
                    as: "items",
                    attributes: [
                        "id",
                        "product_id",
                        "uom_id",
                        "quantity",
                        "rate",
                        "amount",
                    ],
                    include: [
                        {
                            model: Product,
                            as: "product",
                            attributes: [
                                "id",
                                "product_stock_name",
                                "product_item_code",
                                "description",
                                "product_name"
                            ],
                        },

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
                [{ model: PurchaseOrderItem, as: "items" }, "id", "ASC"],
            ],
        });
    }





}

module.exports = PurchaseOrderesOperation;
