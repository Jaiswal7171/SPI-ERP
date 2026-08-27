const DocumentNumberUtil = require("../../utils/document-number.util");
const {
    Invoice,
    InvoiceItem,
    DeliveryChallanItem,
    QuotationItemHeading,
    StockItem, Lead,
} = require("../../models");
const ApiError = require("../../utils/ApiError");

const HTTP_STATUS = require("../../constants/httpStatus");
class InvoiceRepository {


    static async createInvoice(
        deliveryChallan,
        payload,
        staffId,
        transaction
    ) {
        if (!deliveryChallan) {
            throw new ApiError(
                HTTP_STATUS.BAD_REQUEST,
                "Delivery Challan not found"
            );
        }

        if (!deliveryChallan.lead_id) {
            throw new ApiError(
                HTTP_STATUS.BAD_REQUEST,
                "Delivery Challan does not have a lead_id"
            );
        }

        const gstin =
            payload?.gstin !== null &&
                payload?.gstin !== undefined
                ? String(payload.gstin).trim()
                : null;


        if (gstin) {
            await Lead.update(
                {
                    gst_no: gstin,
                },
                {
                    where: {
                        id: deliveryChallan.lead_id,
                    },
                    transaction,
                }
            );
        }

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

                consignee_name: payload.consignee_name ?? null,
                consignee_address: payload.consignee_address ?? null,
                consignee_gstin: gstin,

                terms_of_delivery: payload.terms_of_delivery ?? null,
            },
            {
                transaction,
            }
        );
    }





    static async finalizeInvoice(invoice, payload, deliveryChallan, transaction) {
        const items = payload.items || [];

        if (!invoice) {
            throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invoice not found");
        }

        if (!deliveryChallan) {
            throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Delivery Challan not found");
        }

        if (!items.length) {
            throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invoice items are required");
        }

        const deliveryChallanItems = await DeliveryChallanItem.findAll({
            where: {
                delivery_challan_id: deliveryChallan.id
            },
            include: [
                {
                    model: QuotationItemHeading,
                    as: "quotationItemHeading",
                    attributes: ["id", "show_items_in_invoice"]
                }
            ],
            transaction
        });

        const dcItemMap = new Map(
            deliveryChallanItems.map((item) => [
                Number(item.id),
                item
            ])
        );

        const CGST = Number(process.env.CGST_PERCENTAGE || 9);
        const SGST = Number(process.env.SGST_PERCENTAGE || 9);
        const IGST = Number(process.env.APPLIED_GST || 18);
        const isInterState = invoice.gst_mode === "inter";
        const invoiceItems = [];
        let totalAmount = 0;

        for (const category of items) {
            const categoryItems =
                Array.isArray(category.products) && category.products.length > 0
                    ? category.products
                    : [category];

            for (const item of categoryItems) {
                const dcItemId = Number(item.delivery_challan_item_id);

                if (!dcItemId) {
                    throw new ApiError(
                        HTTP_STATUS.BAD_REQUEST,
                        "Delivery Challan item ID is required"
                    );
                }

                const dcItem = dcItemMap.get(dcItemId);

                if (!dcItem) {
                    throw new ApiError(
                        HTTP_STATUS.BAD_REQUEST,
                        `Invalid Delivery Challan item: ${dcItemId}`
                    );
                }

                const heading = dcItem.quotationItemHeading;

                if (!heading) {
                    throw new ApiError(
                        HTTP_STATUS.BAD_REQUEST,
                        `Quotation item heading not found for Delivery Challan item: ${dcItemId}`
                    );
                }

                const headingId = Number(heading.id);
                const showItems = Boolean(heading.show_items_in_invoice);

                let productId = null;

                if (
                    item.product_id !== undefined &&
                    item.product_id !== null &&
                    item.product_id !== ""
                ) {
                    productId = Number(item.product_id);

                    if (!Number.isInteger(productId) || productId <= 0) {
                        throw new ApiError(
                            HTTP_STATUS.BAD_REQUEST,
                            `Invalid product ID: ${item.product_id}`
                        );
                    }

                    if (Number(dcItem.product_id) !== productId) {
                        throw new ApiError(
                            HTTP_STATUS.BAD_REQUEST,
                            `Product ${productId} does not belong to Delivery Challan item ${dcItemId}`
                        );
                    }
                }

                if (showItems && !productId) {
                    throw new ApiError(
                        HTTP_STATUS.BAD_REQUEST,
                        `Product ID is required for Delivery Challan item: ${dcItemId}`
                    );
                }

                const weight =
                    item.weight !== "" &&
                        item.weight !== null &&
                        item.weight !== undefined
                        ? Number(item.weight)
                        : null;

                if (weight !== null && weight < 0) {
                    throw new ApiError(
                        HTTP_STATUS.BAD_REQUEST,
                        "Weight cannot be negative"
                    );
                }

                const rmtQty =
                    item.rmt_qty !== "" &&
                        item.rmt_qty !== null &&
                        item.rmt_qty !== undefined
                        ? Number(item.rmt_qty)
                        : null;

                if (rmtQty !== null && rmtQty < 0) {
                    throw new ApiError(
                        HTTP_STATUS.BAD_REQUEST,
                        "RMT quantity cannot be negative"
                    );
                }

                const qty = Number(item.qty || 0);

                if (qty < 0) {
                    throw new ApiError(
                        HTTP_STATUS.BAD_REQUEST,
                        "Quantity cannot be negative"
                    );
                }

                const rate = Number(item.rate || 0);

                if (rate < 0) {
                    throw new ApiError(
                        HTTP_STATUS.BAD_REQUEST,
                        "Rate cannot be negative"
                    );
                }

                const billableQty =
                    rmtQty !== null && rmtQty > 0
                        ? rmtQty
                        : weight !== null && weight > 0
                            ? weight
                            : qty;

                const amount = Number((billableQty * rate).toFixed(2));

                let cgstAmount = 0;
                let sgstAmount = 0;
                let igstAmount = 0;

                if (isInterState) {
                    igstAmount = Number((amount * IGST / 100).toFixed(2));
                } else {
                    cgstAmount = Number((amount * CGST / 100).toFixed(2));
                    sgstAmount = Number((amount * SGST / 100).toFixed(2));
                }

                const gstAmount = Number(
                    (cgstAmount + sgstAmount + igstAmount).toFixed(2)
                );

                const grandTotalAmount = Number(
                    (amount + gstAmount).toFixed(2)
                );

                invoiceItems.push({
                    invoice_id: invoice.id,
                    delivery_challan_id: deliveryChallan.id,
                    delivery_challan_item_id: dcItem.id,
                    quotation_item_heading_id: headingId,
                    product_id: productId,
                    quotation_item_unit: dcItem.quotation_item_unit || "PCS",
                    total_weight:
                        weight !== null
                            ? Number(weight.toFixed(2))
                            : null,
                    rmt_qty:
                        rmtQty !== null
                            ? Number(rmtQty.toFixed(2))
                            : null,
                    total_qty: Math.trunc(qty),
                    rate: Number(rate.toFixed(2)),
                    total_amount: amount,
                    applied_cgst: isInterState ? 0 : CGST,
                    cgst_total_amount: cgstAmount,
                    applied_sgst: isInterState ? 0 : SGST,
                    sgst_total_amount: sgstAmount,
                    applied_igst: isInterState ? IGST : 0,
                    igst_total_amount: igstAmount,
                    gst_total_amount: gstAmount,
                    grand_total_amount: grandTotalAmount,
                    uom_id: dcItem.uom_id
                });

                totalAmount += amount;
            }
        }

        if (!invoiceItems.length) {
            throw new ApiError(
                HTTP_STATUS.BAD_REQUEST,
                "No invoice items to save"
            );
        }

        totalAmount = Number(totalAmount.toFixed(2));

        await InvoiceItem.bulkCreate(invoiceItems, {
            transaction
        });

        const transportCharges = Number(invoice.transport_charges || 0);
        const taxableAmount = Number(
            (totalAmount + transportCharges).toFixed(2)
        );

        let cgst = 0;
        let sgst = 0;
        let igst = 0;

        if (isInterState) {
            igst = Number((taxableAmount * IGST / 100).toFixed(2));
        } else {
            cgst = Number((taxableAmount * CGST / 100).toFixed(2));
            sgst = Number((taxableAmount * SGST / 100).toFixed(2));
        }

        const gst = Number((cgst + sgst + igst).toFixed(2));
        const grand = Number((taxableAmount + gst).toFixed(2));

        await invoice.update(
            {
                applied_cgst: isInterState ? 0 : CGST,
                cgst_total_amount: cgst,
                applied_sgst: isInterState ? 0 : SGST,
                sgst_total_amount: sgst,
                applied_igst: isInterState ? IGST : 0,
                igst_total_amount: igst,
                gst_total_amount: gst,
                total_amount: totalAmount,
                grand_total_amount: grand
            },
            {
                transaction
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
            item_count: invoiceItems.length
        };
    }




    static async deductInvoiceStock(invoiceId, transaction) {
        const invoiceItems = await InvoiceItem.findAll({
            where: {
                invoice_id: invoiceId
            },
            transaction
        });

        for (const item of invoiceItems) {
            const productId = Number(item.product_id);

            if (!Number.isInteger(productId) || productId <= 0) {
                continue;
            }

            const unit = String(
                item.quotation_item_unit || ""
            ).trim().toUpperCase();

            let deductQuantity = 0;

            switch (unit) {
                case "NOS":
                case "PCS":
                    deductQuantity = Number(item.total_qty || 0);
                    break;

                case "KG":
                    deductQuantity = Number(item.total_weight || 0);
                    break;

                case "G":
                    deductQuantity =
                        Number(item.total_weight || 0) / 1000;
                    break;

                case "TON":
                    deductQuantity =
                        Number(item.total_weight || 0) * 1000;
                    break;

                case "RMT":
                case "M":
                    deductQuantity = Number(item.rmt_qty || 0);
                    break;

                case "MM":
                    deductQuantity =
                        Number(item.rmt_qty || 0) / 1000;
                    break;

                case "CM":
                    deductQuantity =
                        Number(item.rmt_qty || 0) / 100;
                    break;

                case "FT":
                    deductQuantity =
                        Number(item.rmt_qty || 0) * 0.3048;
                    break;

                case "IN":
                    deductQuantity =
                        Number(item.rmt_qty || 0) * 0.0254;
                    break;

                case "SQM":
                    deductQuantity = Number(item.total_qty || 0);
                    break;

                case "SQFT":
                    deductQuantity =
                        Number(item.total_qty || 0) * 0.092903;
                    break;

                case "NA":
                    continue;

                default:
                    throw new ApiError(
                        HTTP_STATUS.BAD_REQUEST,
                        `Unsupported stock unit: ${unit} for product ${productId}`
                    );
            }

            if (
                !Number.isFinite(deductQuantity) ||
                deductQuantity <= 0
            ) {
                continue;
            }

            const stockItem = await StockItem.findOne({
                where: {
                    stock_product_id: productId
                },
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (!stockItem) {
                throw new ApiError(
                    HTTP_STATUS.BAD_REQUEST,
                    `Stock item not found for product ${productId}`
                );
            }

            const currentStock = Number(
                stockItem.current_quantity || 0
            );

            if (currentStock < deductQuantity) {
                throw new ApiError(
                    HTTP_STATUS.BAD_REQUEST,
                    `Insufficient stock for product ${productId}. ` +
                    `Available: ${currentStock}, Required: ${deductQuantity}`
                );
            }

            stockItem.current_quantity = Number(
                (currentStock - deductQuantity).toFixed(3)
            );

            stockItem.outward_quantity = Number(
                (
                    Number(stockItem.outward_quantity || 0) +
                    deductQuantity
                ).toFixed(3)
            );

            await stockItem.save({
                transaction
            });
        }
    }
}

module.exports = InvoiceRepository;