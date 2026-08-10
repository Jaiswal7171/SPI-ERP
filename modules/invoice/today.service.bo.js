
const { Quotation, QuotationItem, Lead, InvoiceItem, ProductCategoryHeading, Staff, Product, Invoice, ProductColor, sequelize } = require("../../models");
const Money = require("../../utils/moneycalculation");
const DocumentNumberUtil = require("../../utils/document-number.util");


const HTTP_STATUS = require("../../constants/httpStatus");
const ApiError = require("../../utils/ApiError");
const CGST_PERCENTAGE = Number(
    process.env.CGST_PERCENTAGE || 0
);

const SGST_PERCENTAGE = Number(
    process.env.SGST_PERCENTAGE || 0
);


class InvoiceService {

    static async getAllInvoiceRecords() {
        const invoices = await Invoice.findAll({
            attributes: [
                "id",
                "uuid",
                "invoice_no",
                "lead_id",
                "invoice_date",
                "grand_total_amount",
                "created_at",
            ],

            include: [
                {
                    model: Staff,
                    as: "staff",
                    attributes: ["id", "first_name", "last_name"],
                    required: false,
                },
                {
                    model: Lead,
                    as: "lead",
                    attributes: ["id", "lead_name"],
                    required: false,
                },
            ],

            order: [["created_at", "DESC"]],
        });

        return invoices;
    }



    static async saveInvoice(payload, staffId) {
        const { quotation_uuid } = payload;

        const quotation = await Quotation.findOne({
            where: {
                uuid: quotation_uuid,
            },

            include: [
                {
                    model: Staff,
                    as: "staff",
                    attributes: ["id", "first_name", "last_name"],
                    required: false,
                },
                {
                    model: Lead,
                    as: "lead",
                    attributes: ["id", "lead_name"],
                    required: false,
                },
            ],

            order: [["created_at", "DESC"]],
        });

        return invoices;
    }


    static async getInvoiceById(id) {
        try {
            const invoice = await Invoice.findOne({
                where: {
                    uuid: id,
                    deleted_at: null,
                },

            });

            return invoice;
        } catch (error) {
            console.error("Invoice Service Error:", error);
            throw error;
        }
    }














    static async getCreatePage(uuid) {
        const quotation = await Quotation.findOne({
            where: { uuid },

        });

        if (!quotation) {
            throw new ApiError(HTTP_STATUS.NOT_FOUND, "Quotation not found");
        }


        const quotationItems = await QuotationItem.findAll({
            where: {
                quotation_id: quotation.id,
            },
            order: [
                ["quotation_item_heading_id", "ASC"],
                ["id", "ASC"],
            ],
        });

        if (!quotationItems.length) {
            throw new ApiError(
                HTTP_STATUS.BAD_REQUEST,
                "Quotation items not found"
            );
        }

        const invoiceNo =
            await DocumentNumberUtil.generate({
                model: Invoice,
                fieldName: "invoice_no",
                prefix: "INV",
            });

        const invoice = await Invoice.create({
            lead_id: quotation.lead_id,
            staff_id: staffId,
            quotation_id: quotation.id,

            invoice_no: invoiceNo,

            invoice_date:
                payload.invoice_date || new Date(),

            eway_bill_no: payload.eway_bill_no,
            reference_no: payload.reference_no,
            other_references: payload.other_references,
            delivery_note: payload.delivery_note,

            buyers_order_no:
                payload.buyers_order_no,

            buyers_order_date:
                payload.buyers_order_date || null,

            dispatch_doc_no:
                payload.dispatch_doc_no,

            delivery_note_date:
                payload.delivery_note_date || null,

            payment_terms:
                payload.payment_terms,

            dispatched_through:
                payload.dispatched_through,

            bill_of_lading_no:
                payload.bill_of_lading_no,

            motor_vehicle_no:
                payload.motor_vehicle_no,

            transport_charges:
                payload.transport_charges || 0,

            address: payload.address,
            gstin: payload.gstin,

            buyer_lead_name:
                payload.buyer_lead_name,

            buyer_address:
                payload.buyer_address,

            applied_cgst:
                quotation.applied_cgst,

            cgst_total_amount:
                quotation.cgst_total_amount,

            applied_sgst:
                quotation.applied_sgst,

            sgst_total_amount:
                quotation.sgst_total_amount,

            gst_total_amount:
                quotation.gst_total_amount,

            total_amount:
                quotation.total_amount,

            grand_total_amount:
                quotation.grand_total_amount,

            terms_of_delivery:
                payload.terms_of_delivery,
        });

        const summaryMap = {};

        for (const item of quotationItems) {
            const headingId =
                item.quotation_item_heading_id;

            if (!summaryMap[headingId]) {
                summaryMap[headingId] = {
                    invoice_id: invoice.id,
                    quotation_id: quotation.id,

                    quotation_item_heading_id:
                        headingId,

                    total_weight: 0,
                    total_amount: 0,
                    total_qty: 0,
                    total_rate: 0,

                    applied_cgst: 0,
                    cgst_total_amount: 0,

                    applied_sgst: 0,
                    sgst_total_amount: 0,

                    gst_total_amount: 0,
                    grand_total_amount: 0,

                    uom: item.uom || null,
                };
            }

            summaryMap[headingId].total_weight +=
                Number(item.weight || 0);

            summaryMap[headingId].total_amount +=
                Number(item.amount || 0);

            summaryMap[headingId].total_qty +=
                Number(item.qty || 0);
        }

        const invoiceItems =
            Object.values(summaryMap);

        for (const item of invoiceItems) {
            item.total_rate =
                item.total_qty > 0
                    ? Number(item.total_amount) /
                    Number(item.total_qty)
                    : 0;

            item.applied_cgst =
                CGST_PERCENTAGE;

            item.cgst_total_amount = Number(
                (
                    Number(item.total_amount) *
                    CGST_PERCENTAGE /
                    100
                ).toFixed(2)
            );

            item.applied_sgst =
                SGST_PERCENTAGE;

            item.sgst_total_amount = Number(
                (
                    Number(item.total_amount) *
                    SGST_PERCENTAGE /
                    100
                ).toFixed(2)
            );

            item.gst_total_amount = Number(
                (
                    item.cgst_total_amount +
                    item.sgst_total_amount
                ).toFixed(2)
            );

            item.grand_total_amount = Number(
                (
                    Number(item.total_amount) +
                    item.gst_total_amount
                ).toFixed(2)
            );
        }

        await InvoiceItem.bulkCreate(
            invoiceItems
        );

        return {
            invoice_id: invoice.id,
            invoice_uuid: invoice.uuid,
            invoice_no: invoice.invoice_no,
            item_count: invoiceItems.length,
            grand_total_amount:
                invoice.grand_total_amount,
        };
    }






    static async getAllInvoiceRecords() {
        const invoices = await Invoice.findAll({
            attributes: [
                "id",
                "uuid",
                "invoice_no",
                "lead_id",
                "invoice_date",
                "grand_total_amount",
                "created_at",
            ],

            include: [
                {
                    model: Staff,
                    as: "staff",
                    attributes: ["id", "first_name", "last_name"],
                    required: false,
                },
                {
                    model: Lead,
                    as: "lead",
                    attributes: ["id", "lead_name"],
                    required: false,
                },
            ],

            order: [["created_at", "DESC"]],
        });

        return invoices;
    }


    static async invoiceCreatePage(uuid) {
        const quotation = await Quotation.findOne({
            where: { uuid },
            include: [
                {
                    model: Lead,
                    as: "lead",
                    required: false,
                },
            ],
        });

        if (!quotation) {
            throw new ApiError(
                HTTP_STATUS.NOT_FOUND,
                "Quotation not found"
            );
        }


        const quotationItems = await QuotationItem.findAll({
            where: {
                quotation_id: quotation.id,
            },
            include: [
                {
                    model: ProductCategoryHeading,
                    as: "productCategoryHeading",
                    required: false,
                },
                {
                    model: Product,
                    as: "product",
                    required: false,

                },
                {
                    model: ProductColor,
                    as: "color",
                    required: false,

                },
            ],
            order: [
                ["quotation_item_heading_id", "ASC"],
                ["id", "ASC"],
            ],
        });

        const categorySummaryMap = {};

        for (const item of quotationItems) {
            const headingId = item.quotation_item_heading_id;

            if (!categorySummaryMap[headingId]) {
                categorySummaryMap[headingId] = {
                    headingId,
                    name: item.productCategoryHeading?.name || "",
                    uom: item.uom || "",
                    totalWeight: 0,
                    totalAmount: 0,
                    totalQty: 0,
                    totalRate: 0,
                };
            }

            const summary = categorySummaryMap[headingId];

            summary.totalWeight += Number(item.weight) || 0;
            summary.totalAmount += Number(item.amount) || 0;
            summary.totalQty += Number(item.qty) || 0;
            summary.totalRate += Number(item.rate) || 0;
        }

        return {
            quotation,

            lead: quotation.lead,
            quotationItems,
            categorySummary: Object.values(categorySummaryMap),
        };
    }













    static async getInvoicebyId(uuid, id) {
        const invoice = await Invoice.findOne({
            where: {
                uuid,
                id,
            },
            include: [
                {
                    model: Lead,
                    as: "lead",
                    required: false,
                },
                {
                    model: Quotation,
                    as: "quotation",
                    required: false,
                },
                {
                    model: InvoiceItem,
                    as: "items",
                    required: false,
                    include: [
                        {
                            model: ProductCategoryHeading,
                            as: "productCategoryHeading",
                        },
                    ],
                },
            ],
            order: [
                [
                    {
                        model: InvoiceItem,
                        as: "items",
                    },
                    "id",
                    "ASC",
                ],
            ],
        });

        if (!invoice) {
            throw new ApiError(
                HTTP_STATUS.NOT_FOUND,
                "Invoice not found"
            );
        }

        return invoice;
    }




}

module.exports = InvoiceService;