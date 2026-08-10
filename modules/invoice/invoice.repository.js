const DocumentNumberUtil = require("../../utils/document-number.util");
const {
    Invoice,
    InvoiceItem,
} = require("../../models");

class InvoiceRepository {








    static async createInvoice(
        deliveryChallan,
        payload,
        staffId,
        transaction
    ) {


        return await Invoice.create(
            {
                lead_id: deliveryChallan.lead_id,
                staff_id: staffId,
                delivery_challan_id: deliveryChallan.id,

                invoice_no: payload.invoice_no,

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
        deliveryChallanItems,
        transaction
    ) {
        const payloadItems = {};

        for (const item of (payload.items || [])) {
            payloadItems[Number(item.quotation_item_heading_id)] = item;
        }

        const summaryMap = {};

        for (const item of deliveryChallanItems) {

            const finalItem =
                payloadItems[Number(item.quotation_item_heading_id)] || {};

            const finalRate = Number(finalItem.rate ?? item.rate ?? 0);
            const finalWeight = Number(finalItem.weight ?? item.weight ?? 0);
            const finalQty = Number(finalItem.qty ?? item.qty ?? 0);

            // Amount = Weight × Rate
            const finalAmount = +(finalWeight * finalRate).toFixed(2);

            const headingId = Number(item.quotation_item_heading_id);

            if (!summaryMap[headingId]) {

                summaryMap[headingId] = {

                    invoice_id: invoice.id,
                    delivery_challan_id: deliveryChallan.id,

                    quotation_item_heading_id: headingId,
                    quotation_item_unit: item.quotation_item_unit,

                    total_weight: 0,
                    total_qty: 0,
                    total_amount: 0,

                    rate: finalRate,

                    applied_cgst: 0,
                    cgst_total_amount: 0,

                    applied_sgst: 0,
                    sgst_total_amount: 0,

                    applied_igst: 0,
                    igst_total_amount: 0,

                    gst_total_amount: 0,
                    grand_total_amount: 0,

                    uom_id: item.uom_id,
                };
            }

            summaryMap[headingId].total_weight += finalWeight;
            summaryMap[headingId].total_qty += finalQty;
            summaryMap[headingId].total_amount += finalAmount;

            summaryMap[headingId].rate = finalRate;
        }

        const invoiceItems = Object.values(summaryMap);

        const CGST = Number(process.env.CGST_PERCENTAGE || 9);
        const SGST = Number(process.env.SGST_PERCENTAGE || 9);
        const IGST = Number(process.env.APPLIED_GST || 18);

        const isInterState = invoice.gst_mode === "inter";

        let totalAmount = 0;

        // -------------------------------------------------------
        // Item Level GST (Transport not included here)
        // -------------------------------------------------------

        for (const item of invoiceItems) {

            item.total_amount = +item.total_amount.toFixed(2);

            if (isInterState) {

                item.applied_cgst = 0;
                item.cgst_total_amount = 0;

                item.applied_sgst = 0;
                item.sgst_total_amount = 0;

                item.applied_igst = IGST;
                item.igst_total_amount = +(
                    item.total_amount * IGST / 100
                ).toFixed(2);

                item.gst_total_amount = item.igst_total_amount;

            } else {

                item.applied_cgst = CGST;
                item.cgst_total_amount = +(
                    item.total_amount * CGST / 100
                ).toFixed(2);

                item.applied_sgst = SGST;
                item.sgst_total_amount = +(
                    item.total_amount * SGST / 100
                ).toFixed(2);

                item.applied_igst = 0;
                item.igst_total_amount = 0;

                item.gst_total_amount = +(
                    item.cgst_total_amount +
                    item.sgst_total_amount
                ).toFixed(2);
            }

            item.grand_total_amount = +(
                item.total_amount +
                item.gst_total_amount
            ).toFixed(2);

            totalAmount += item.total_amount;
        }

        totalAmount = +totalAmount.toFixed(2);

        await InvoiceItem.bulkCreate(invoiceItems, {
            transaction,
        });

        // -------------------------------------------------------
        // Invoice Level GST (INCLUDING TRANSPORT CHARGES)
        // -------------------------------------------------------

        const transportCharges = Number(invoice.transport_charges || 0);

        const taxableAmount = +(
            totalAmount +
            transportCharges
        ).toFixed(2);

        let cgst = 0;
        let sgst = 0;
        let igst = 0;

        if (isInterState) {

            igst = +(
                taxableAmount * IGST / 100
            ).toFixed(2);

        } else {

            cgst = +(
                taxableAmount * CGST / 100
            ).toFixed(2);

            sgst = +(
                taxableAmount * SGST / 100
            ).toFixed(2);
        }

        const gst = +(
            cgst +
            sgst +
            igst
        ).toFixed(2);

        const grand = +(
            taxableAmount +
            gst
        ).toFixed(2);

        await invoice.update(
            {
                applied_cgst: isInterState ? 0 : CGST,
                cgst_total_amount: cgst,

                applied_sgst: isInterState ? 0 : SGST,
                sgst_total_amount: sgst,

                applied_igst: isInterState ? IGST : 0,
                igst_total_amount: igst,

                gst_total_amount: gst,

                // Product total only
                total_amount: totalAmount,

                grand_total_amount: grand,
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