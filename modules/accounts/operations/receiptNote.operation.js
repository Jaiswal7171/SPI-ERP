const {
    StockItem,
    UomList,
    PurchaseOrder,
    PurchaseOrderItem,
    Ledger,
    LedgerGroup,
    Voucher, ReceiptNoteItem,
    ReceiptNote,
} = require("../../../models");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");
const ReceiptRepository = require("../repo/po-receipt.repository");


class ReceiptNoteOperatation {



    static async saveReceipt(data) {
        const {
            financial_year_id,
            voucher_type_id,
            purchase_order_id,
            party_account_id,
            supplier_reference_no,
            supplier_invoice_date,
            receipt_date,
            purchase_ledger_id,
            remarks,
            items,
        } = data;

        if (!voucher_type_id) {
            throw new Error("Voucher Type is required.");
        }

        if (!purchase_order_id) {
            throw new Error("Purchase Order is required.");
        }

        if (!party_account_id) {
            throw new Error("Supplier account is required.");
        }

        if (!Array.isArray(items) || items.length === 0) {
            throw new Error("Receipt items are required.");
        }


        const productIds = [
            ...new Set(items.map(i => Number(i.product_id)))
        ];


        const products = await StockItem.findAll({
            where: {
                id: productIds,
            },
            attributes: ["id", "gst_rate"],
        });


        const productMap = new Map(
            products.map(product => [
                Number(product.id),
                product
            ])
        );


        const receiptItems = [];


        let total_qty = 0;
        let sub_total = 0;
        let cgst = 0;
        let sgst = 0;
        let igst = 0;
        let gst_amount_total = 0;


        for (const item of items) {

            const product_id = Number(item.product_id);
            const received_quantity = Number(item.received_quantity);
            const rate = Number(item.rate);


            if (!product_id) {
                throw new Error("Product is required.");
            }


            if (received_quantity <= 0) {
                throw new Error("Invalid received quantity.");
            }


            if (rate < 0) {
                throw new Error("Invalid rate.");
            }


            const product = productMap.get(product_id);


            if (!product) {
                throw new Error(`Stock item ${product_id} not found.`);
            }


            const gst_rate = Number(product.gst_rate || 0);


            const amount = Number(
                (received_quantity * rate).toFixed(2)
            );


            const gst_amount = Number(
                ((amount * gst_rate) / 100).toFixed(2)
            );


            // Totals
            total_qty += received_quantity;
            sub_total += amount;
            gst_amount_total += gst_amount;


            // CGST + SGST split
            cgst += gst_amount / 2;
            sgst += gst_amount / 2;


            receiptItems.push({
                product_id,
                received_quantity,
                rate,
                amount,
                gst_rate,
                gst_amount,
                remarks: item.remarks || null,
            });
        }


        total_qty = Number(total_qty.toFixed(3));
        sub_total = Number(sub_total.toFixed(2));
        cgst = Number(cgst.toFixed(2));
        sgst = Number(sgst.toFixed(2));
        igst = Number(igst.toFixed(2));
        gst_amount_total = Number(gst_amount_total.toFixed(2));


        let taxable_total = sub_total + gst_amount_total;


        let round_off = Number(
            (Math.round(taxable_total) - taxable_total).toFixed(2)
        );


        let grand_total = Number(
            (taxable_total + round_off).toFixed(2)
        );


        const voucherData = {
            financial_year_id: financial_year_id || 1,

            voucher_type_id,

            voucher_date: receipt_date,

            party_ledger_id: party_account_id,

            supplier_reference_no,

            reference_date: supplier_invoice_date,

            narration: remarks || null,

            status: "active",
        };


        const receiptData = {

            purchase_order_id,

            party_account_id,
            purchase_ledger_id,

            supplier_reference_no,

            supplier_invoice_date,

            receipt_date,


            total_qty,

            sub_total,

            cgst,

            sgst,

            igst,

            gst_amount_total,

            round_off,

            grand_total,


            remarks,
        };


        return await ReceiptRepository.create(
            voucherData,
            receiptData,
            receiptItems
        );
    }








    static async getAllReceipt() {

        return await ReceiptNote.findAll({


            include: [

                {
                    model: Voucher,
                    as: "voucher",
                    attributes: [
                        "voucher_number",
                        "voucher_date"
                    ]
                },

                {
                    model: Ledger,
                    as: "partyAccount",
                    attributes: [
                        "ledger_name"
                    ]
                },

                {
                    model: PurchaseOrder,
                    as: "purchaseOrder",
                    attributes: [
                        "purchase_order_no"
                    ]
                },

                {
                    model: ReceiptNoteItem,
                    as: "items",
                    attributes: [],
                    required: false
                }

            ],

            group: [
                "ReceiptNote.id",
                "voucher.id",
                "partyAccount.id",
                "purchaseOrder.id"
            ],

            order: [
                ["id", "DESC"]
            ],

            raw: true,
            nest: true

        });

    }






















































































    static async createPage(voucherType, uuid) {


        const nextVoucherNumber = await VoucherNumberUtil.generate(voucherType);




        const purchaseOrder = await PurchaseOrder.findOne({
            where: { uuid }
        });



        if (!purchaseOrder) {
            throw new Error("Purchase Order not found.");
        }


        const findledger = await Ledger.findOne({
            where: {
                id: purchaseOrder.party_account_id,
                is_active: true,
            },
            include: [
                {
                    model: LedgerGroup,
                    as: "ledgerGroup",
                },
            ],
        });


        const purchaseLedgerData = await Ledger.findOne({
            where: {
                id: purchaseOrder.purchase_ledger_id,
                is_active: true,
            },
            include: [
                {
                    model: LedgerGroup,
                    as: "ledgerGroup",
                },
            ],
        });




        const purchaseOrderItems = await PurchaseOrderItem.findAll({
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
        });


        const uomData = await UomList.findAll({
            order: [["name", "ASC"]],
        });

        return {
            voucherType,
            nextVoucherNumber,
            purchaseOrder,
            findledger,
            purchaseLedgerData,
            purchaseOrderItems,
            uomData,
        };
    }










}

module.exports = ReceiptNoteOperatation;