"use strict";


const {
    sequelize,
    Voucher,
    VoucherType,
    SalesOrder,
    StockItem, Ledger,
    SalesOrderItem,
    UomList,
} = require("../../../models");


const SalesOrderRepository = require("../repo/sales-order.repository");

class SalesOrderesOperation {








    static async SaveSalesOrder(data) {
        const {
            financial_year_id,
            voucher_type_id,
            sales_order_date,
            narration,
            party_account_id,
            sales_ledger_id,
            customer_reference_no,
            items,
            expected_delivery_date,
            remarks,
        } = data;

        const COMPANY_STATE_ID = Number(process.env.COMPANY_STATE_ID);

        if (!COMPANY_STATE_ID) {
            throw new Error("COMPANY_STATE_ID is not configured.");
        }

        if (!voucher_type_id) {
            throw new Error("Voucher Type is required.");
        }

        if (!party_account_id) {
            throw new Error("Customer account is required.");
        }

        if (!sales_ledger_id) {
            throw new Error("Sales ledger is required.");
        }

        if (!Array.isArray(items) || items.length === 0) {
            throw new Error("At least one sales item is required.");
        }

        // Customer Ledger
        const customerLedger = await Ledger.findByPk(party_account_id, {
            attributes: ["id", "state_id"],
        });

        if (!customerLedger) {
            throw new Error("Customer ledger not found.");
        }

        const customerStateId = Number(customerLedger.state_id);

        const productIds = [...new Set(items.map(item => Number(item.product_id)))];

        const products = await StockItem.findAll({
            where: { id: productIds },
            attributes: ["id", "gst_rate"],
        });

        const productMap = new Map(
            products.map(product => [Number(product.id), product])
        );

        let total_qty = 0;
        let taxable_amount = 0;
        let sub_total = 0;
        let cgst = 0;
        let sgst = 0;
        let igst = 0;
        let gst_amount_total = 0;

        const salesItems = [];

        for (const item of items) {
            const product_id = Number(item.product_id);
            const quantity = Number(item.quantity);
            const uom_id = Number(item.uom_id);
            const rate = Number(item.rate);

            if (!product_id) throw new Error("Product is required.");
            if (!uom_id) throw new Error("UOM is required.");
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

            const amount = Number((quantity * rate).toFixed(2));
            const gst_amount = Number(((amount * gst_rate) / 100).toFixed(2));

            let itemCGST = 0;
            let itemSGST = 0;
            let itemIGST = 0;

            if (customerStateId === COMPANY_STATE_ID) {
                itemCGST = Number((gst_amount / 2).toFixed(2));
                itemSGST = Number((gst_amount / 2).toFixed(2));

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

            salesItems.push({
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

        const grand_total = Number((sub_total + gst_amount_total).toFixed(2));

        const round_off = Number(
            (grand_total - (sub_total + gst_amount_total)).toFixed(2)
        );

        const voucherData = {
            financial_year_id: financial_year_id || 1,
            voucher_type_id,
            voucher_date: sales_order_date,
            party_ledger_id: party_account_id,
            customer_reference_no,
            reference_date: sales_order_date,
            narration: narration || null,
            status: "active",
        };

        const salesOrderData = {
            party_account_id,
            sales_ledger_id,
            sales_order_date,
            customer_reference_no,
            sales_order_no: null,
            status: "Pending",
            remarks: remarks || null,
            expected_delivery_date,
            total_qty,
            taxable_amount,
            sub_total,
            cgst,
            sgst,
            igst,
            gst_amount_total,
            round_off,
            grand_total,
        };

        return await SalesOrderRepository.create(
            voucherData,
            salesOrderData,
            salesItems
        );
    }













    static async getAllSalesOrders() {

        return await SalesOrder.findAll({

            attributes: [
                "id",
                "uuid",
                "sales_order_no",
                "customer_reference_no",
                "expected_delivery_date",
                "grand_total",
                "status",
                "sales_order_date",
                "created_at",
            ],

            include: [

                {
                    model: Voucher,
                    as: "voucher",
                    attributes: [
                        "voucher_date",
                    ],
                },

                {
                    model: Ledger,
                    as: "partyAccount",
                    attributes: [
                        "id",
                        "ledger_name",
                    ],
                },

            ],

            order: [
                ["id", "DESC"],
            ],
        });
    }










}

module.exports = SalesOrderesOperation;
