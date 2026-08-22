const DocumentNumberUtil = require("../../utils/document-number.util");
const {
    Invoice,
    InvoiceItem,
    DeliveryChallanItem
} = require("../../models");

class InvoiceRepository {








    static async createInvoice(
        deliveryChallan,
        payload,
        staffId,
        transaction
    ) {
        const invoiceNo =
            await DocumentNumberUtil.yearMonthNumberGenerate({
                model: Invoice,
                fieldName: "invoice_no",
                prefix: "INV",
            });

        return await Invoice.create(
            {
                lead_id: deliveryChallan.lead_id,
                staff_id: staffId,
                delivery_challan_id: deliveryChallan.id,
                invoice_no: invoiceNo,
                invoice_date: payload.invoice_date || new Date(),

                eway_bill_no: payload.eway_bill_no ?? null,
                reference_no: payload.reference_no ?? null,
                other_references: payload.other_references ?? null,
                delivery_note: payload.delivery_note ?? null,
                buyers_order_no: payload.buyers_order_no ?? null,
                buyers_order_date: payload.buyers_order_date ?? null,
                dispatch_doc_no: payload.dispatch_doc_no ?? null,
                delivery_note_date: payload.delivery_note_date ?? null,
                payment_terms: payload.payment_terms ?? null,
                dispatched_through: payload.dispatched_through ?? null,
                bill_of_lading_no: payload.bill_of_lading_no ?? null,
                motor_vehicle_no: payload.motor_vehicle_no ?? null,
                gst_mode: payload.gst_mode || "intra",
                transport_charges: Number(payload.transport_charges || 0),
                address: payload.address ?? null,
                gstin: payload.gstin ?? null,
                buyer_lead_name: payload.buyer_lead_name ?? null,
                buyer_address: payload.buyer_address ?? null,

                terms_of_delivery: payload.terms_of_delivery ?? null,
            },
            {
                transaction,
            }
        );
    }



    static async finalizeInvoice(
        invoice,
        payload,
        deliveryChallan,
        transaction
    ) {
        const categories = payload.items || [];

        if (!invoice) {
            throw new ApiError(
                HTTP_STATUS.BAD_REQUEST,
                "Invoice not found"
            );
        }

        if (!deliveryChallan) {
            throw new ApiError(
                HTTP_STATUS.BAD_REQUEST,
                "Delivery Challan not found"
            );
        }

        if (!categories.length) {
            throw new ApiError(
                HTTP_STATUS.BAD_REQUEST,
                "Invoice items are required"
            );
        }

        const payloadItems = [];

        for (const category of categories) {
            const products = category.products || [];

            for (const product of products) {
                payloadItems.push({
                    ...product,
                    quotation_item_heading_id:
                        Number(category.quotation_item_heading_id),
                    quotation_item_unit:
                        category.quotation_item_unit ||
                        product.quotation_item_unit ||
                        null,
                });
            }
        }

        if (!payloadItems.length) {
            throw new ApiError(
                HTTP_STATUS.BAD_REQUEST,
                "Invoice products are required"
            );
        }

        const deliveryChallanItems =
            await DeliveryChallanItem.findAll({
                where: {
                    delivery_challan_id: deliveryChallan.id,
                },
                transaction,
            });

        if (!deliveryChallanItems.length) {
            throw new ApiError(
                HTTP_STATUS.BAD_REQUEST,
                "Delivery Challan items not found"
            );
        }

        const dcItemMap = new Map();

        for (const dcItem of deliveryChallanItems) {
            dcItemMap.set(Number(dcItem.id), dcItem);
        }

        const CGST = Number(
            process.env.CGST_PERCENTAGE || 9
        );

        const SGST = Number(
            process.env.SGST_PERCENTAGE || 9
        );

        const IGST = Number(
            process.env.APPLIED_GST || 18
        );

        const isInterState =
            invoice.gst_mode === "inter";

        const invoiceItems = [];
        let totalAmount = 0;

        for (const item of payloadItems) {
            const dcItemId = Number(
                item.delivery_challan_item_id
            );

            if (!Number.isInteger(dcItemId) || dcItemId <= 0) {
                throw new ApiError(
                    HTTP_STATUS.BAD_REQUEST,
                    "Invalid Delivery Challan item ID"
                );
            }

            const dcItem = dcItemMap.get(dcItemId);

            if (!dcItem) {
                throw new ApiError(
                    HTTP_STATUS.BAD_REQUEST,
                    `Invalid Delivery Challan item: ${dcItemId}`
                );
            }

            const weight = Number(item.weight || 0);

            const rmtQty =
                item.rmt_qty !== null &&
                    item.rmt_qty !== undefined &&
                    item.rmt_qty !== ""
                    ? Number(item.rmt_qty)
                    : null;

            const qty = Number(item.qty || 0);
            const rate = Number(item.rate || 0);

            let billableQty = 0;

            if (rmtQty !== null && rmtQty > 0) {
                billableQty = rmtQty;
            } else if (weight > 0) {
                billableQty = weight;
            } else {
                billableQty = qty;
            }

            const amount = Number(
                (billableQty * rate).toFixed(2)
            );

            const invoiceItem = {
                invoice_id: invoice.id,
                delivery_challan_id: deliveryChallan.id,
                delivery_challan_item_id: dcItem.id,
                quotation_item_heading_id:
                    Number(item.quotation_item_heading_id),
                quotation_item_unit:
                    item.quotation_item_unit ||
                    dcItem.quotation_item_unit ||
                    "PCS",
                total_weight: weight,
                rmt_qty: rmtQty,
                total_qty: qty,
                rate: rate,
                total_amount: amount,
                applied_cgst: 0,
                cgst_total_amount: 0,
                applied_sgst: 0,
                sgst_total_amount: 0,
                applied_igst: 0,
                igst_total_amount: 0,
                gst_total_amount: 0,
                grand_total_amount: 0,
                uom_id: dcItem.uom_id,
            };

            if (isInterState) {
                invoiceItem.applied_igst = IGST;

                invoiceItem.igst_total_amount = Number(
                    (amount * IGST / 100).toFixed(2)
                );

                invoiceItem.gst_total_amount =
                    invoiceItem.igst_total_amount;
            } else {
                invoiceItem.applied_cgst = CGST;
                invoiceItem.applied_sgst = SGST;

                invoiceItem.cgst_total_amount = Number(
                    (amount * CGST / 100).toFixed(2)
                );

                invoiceItem.sgst_total_amount = Number(
                    (amount * SGST / 100).toFixed(2)
                );

                invoiceItem.gst_total_amount = Number(
                    (
                        invoiceItem.cgst_total_amount +
                        invoiceItem.sgst_total_amount
                    ).toFixed(2)
                );
            }

            invoiceItem.grand_total_amount = Number(
                (
                    amount +
                    invoiceItem.gst_total_amount
                ).toFixed(2)
            );

            invoiceItems.push(invoiceItem);
            totalAmount += amount;
        }

        totalAmount = Number(
            totalAmount.toFixed(2)
        );

        await InvoiceItem.bulkCreate(
            invoiceItems,
            {
                transaction,
            }
        );

        const transportCharges = Number(
            invoice.transport_charges || 0
        );

        const taxableAmount = Number(
            (
                totalAmount +
                transportCharges
            ).toFixed(2)
        );

        let cgst = 0;
        let sgst = 0;
        let igst = 0;

        if (isInterState) {
            igst = Number(
                (
                    taxableAmount * IGST / 100
                ).toFixed(2)
            );
        } else {
            cgst = Number(
                (
                    taxableAmount * CGST / 100
                ).toFixed(2)
            );

            sgst = Number(
                (
                    taxableAmount * SGST / 100
                ).toFixed(2)
            );
        }

        const gst = Number(
            (
                cgst +
                sgst +
                igst
            ).toFixed(2)
        );

        const grand = Number(
            (
                taxableAmount +
                gst
            ).toFixed(2)
        );

        await invoice.update(
            {
                applied_cgst:
                    isInterState ? 0 : CGST,
                cgst_total_amount:
                    cgst,
                applied_sgst:
                    isInterState ? 0 : SGST,
                sgst_total_amount:
                    sgst,
                applied_igst:
                    isInterState ? IGST : 0,
                igst_total_amount:
                    igst,
                gst_total_amount:
                    gst,
                total_amount:
                    totalAmount,
                grand_total_amount:
                    grand,
            },
            {
                transaction,
            }
        );

        return {
            invoice_id: invoice.id,
            invoice_uuid: invoice.uuid,
            invoice_no: invoice.invoice_no,
            total_amount: totalAmount,
            transport_charges: transportCharges,
            taxable_amount: taxableAmount,
            cgst,
            sgst,
            igst,
            gst,
            grand_total: grand,
            item_count: invoiceItems.length,
        };
    }
}

module.exports = InvoiceRepository;