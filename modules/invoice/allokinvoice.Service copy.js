
const { Quotation, UomList, StockGroup, StockItem, State, QuotationItem, DeliveryChallan, DeliveryChallanItem, Lead, InvoiceItem, Staff, Product, Invoice, ProductColor, sequelize, QuotationItemHeading } = require("../../models");
const Money = require("../../utils/moneycalculation");
const DocumentNumberUtil = require("../../utils/document-number.util");
const HTTP_STATUS = require("../../constants/httpStatus");
const ApiError = require("../../utils/ApiError");
const InvoiceRepository = require("./invoice.repository");


const CGST_PERCENTAGE = Number(
    process.env.CGST_PERCENTAGE || 0
);
const SGST_PERCENTAGE = Number(
    process.env.SGST_PERCENTAGE || 0
);


class InvoiceService {

    static async getInvoiceItemById(invoiceId) {
        const invoiceItems = await InvoiceItem.findAll({
            where: {
                invoice_id: invoiceId
            },
            include: [
                {
                    model: Invoice,
                    as: "invoice",
                    required: true,
                    include: [
                        {
                            model: Lead,
                            as: "lead",
                            required: false
                        },
                        {
                            model: Staff,
                            as: "staff",
                            required: false
                        },
                        {
                            model: DeliveryChallan,
                            as: "deliveryChallan",
                            required: false
                        }
                    ]
                },
                {
                    model: Product,
                    as: "product",
                    required: false
                },
                {
                    model: QuotationItemHeading,
                    as: "quotationItemHeading",
                    required: false
                },
                {
                    model: DeliveryChallan,
                    as: "deliveryChallan",
                    required: false
                },
                {
                    model: DeliveryChallanItem,
                    as: "deliveryChallanItem",
                    required: false
                },
                {
                    model: UomList,
                    as: "uom",
                    required: false
                }
            ],
            order: [
                ["quotation_item_heading_id", "ASC"],
                ["id", "ASC"]
            ]
        });

        if (!invoiceItems || invoiceItems.length === 0) {
            throw new AppError("Invoice item not found", 404);
        }

        const categoryMap = new Map();

        for (const item of invoiceItems) {
            const heading = item.quotationItemHeading;
            const headingId = item.quotation_item_heading_id;
            const unit = item.quotation_item_unit || "PCS";
            const categoryKey = `${headingId}_${unit}`;

            if (!categoryMap.has(categoryKey)) {
                categoryMap.set(categoryKey, {
                    quotation_item_heading_id: headingId,
                    quotation_item_unit: unit,
                    name: heading?.quotation_heading || "",
                    show_items_in_invoice: Boolean(
                        heading?.show_items_in_invoice
                    ),
                    items: []
                });
            }

            categoryMap.get(categoryKey).items.push(item);
        }

        return {
            invoice: invoiceItems[0].invoice,
            categorySummary: Array.from(categoryMap.values())
        };
    }



    static async updateInvoiceItems(invoiceId, payload) {
        const transaction = await sequelize.transaction();
        try {
            const invoice = await Invoice.findByPk(invoiceId, { transaction });
            if (!invoice) {
                throw new ApiError(HTTP_STATUS.NOT_FOUND, "Invoice not found");
            }
            await invoice.update({
                invoice_date: payload.invoice_date || invoice.invoice_date,
                eway_bill_no: payload.eway_bill_no || null,
                reference_no: payload.reference_no || null,
                buyers_order_no: payload.buyers_order_no || null,
                buyers_order_date: payload.buyers_order_date || null,
                dispatch_doc_no: payload.dispatch_doc_no || null,
                delivery_note_date: payload.delivery_note_date || null,
                payment_terms: payload.payment_terms || null,
                dispatched_through: payload.dispatched_through || null,
                bill_of_lading_no: payload.bill_of_lading_no || null,
                motor_vehicle_no: payload.motor_vehicle_no || null,
                transport_charges: payload.transport_charges !== undefined && payload.transport_charges !== "" ? Number(payload.transport_charges) : 0,
                gst_mode: payload.gst_mode === "inter" ? "inter" : "intra",
                delivery_note: payload.delivery_note || null,
                other_references: payload.other_references || null,
                address: payload.address || null,
                terms_of_delivery: payload.terms_of_delivery || null,
                buyer_lead_name: payload.buyer_lead_name || null,
                gstin: payload.gstin || null,
                buyer_address: payload.buyer_address || null
            }, { transaction });
            const items = payload.items || [];
            if (!items.length) {
                throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invoice items are required");
            }
            const CGST = Number(process.env.CGST_PERCENTAGE || 9);
            const SGST = Number(process.env.SGST_PERCENTAGE || 9);
            const IGST = Number(process.env.APPLIED_GST || 18);
            const isInterState = payload.gst_mode === "inter";
            let totalAmount = 0;
            for (const category of items) {
                const categoryItems = Array.isArray(category.products) && category.products.length > 0 ? category.products : [category];
                for (const item of categoryItems) {
                    const invoiceItemId = Number(item.invoice_item_id);
                    if (!invoiceItemId || !Number.isInteger(invoiceItemId)) {
                        throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid invoice item ID");
                    }
                    const invoiceItem = await InvoiceItem.findOne({
                        where: { id: invoiceItemId, invoice_id: invoice.id },
                        transaction
                    });
                    if (!invoiceItem) {
                        throw new ApiError(HTTP_STATUS.BAD_REQUEST, `Invoice item not found: ${invoiceItemId}`);
                    }
                    const deliveryChallanItemId = Number(item.delivery_challan_item_id);
                    if (!deliveryChallanItemId || !Number.isInteger(deliveryChallanItemId)) {
                        throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid delivery challan item ID");
                    }
                    const dcItem = await DeliveryChallanItem.findOne({
                        where: {
                            id: deliveryChallanItemId,
                            delivery_challan_id: invoice.delivery_challan_id
                        },
                        transaction
                    });
                    if (!dcItem) {
                        throw new ApiError(HTTP_STATUS.BAD_REQUEST, `Invalid delivery challan item: ${deliveryChallanItemId}`);
                    }
                    const weight = item.weight !== "" && item.weight !== null && item.weight !== undefined ? Number(item.weight) : null;
                    const rmtQty = item.rmt_qty !== "" && item.rmt_qty !== null && item.rmt_qty !== undefined ? Number(item.rmt_qty) : null;
                    const qty = Number(item.qty || 0);
                    const rate = Number(item.rate || 0);
                    if (weight !== null && (!Number.isFinite(weight) || weight < 0)) {
                        throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid weight");
                    }
                    if (rmtQty !== null && (!Number.isFinite(rmtQty) || rmtQty < 0)) {
                        throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid RMT quantity");
                    }
                    if (!Number.isFinite(qty) || qty < 0) {
                        throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid quantity");
                    }
                    if (!Number.isFinite(rate) || rate < 0) {
                        throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid rate");
                    }
                    const billableQty = rmtQty !== null && rmtQty > 0 ? rmtQty : weight !== null && weight > 0 ? weight : qty;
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
                    const gstAmount = Number((cgstAmount + sgstAmount + igstAmount).toFixed(2));
                    const grandTotalAmount = Number((amount + gstAmount).toFixed(2));
                    await invoiceItem.update({
                        delivery_challan_id: invoice.delivery_challan_id,
                        delivery_challan_item_id: dcItem.id,
                        quotation_item_heading_id: item.quotation_item_heading_id ? Number(item.quotation_item_heading_id) : invoiceItem.quotation_item_heading_id,
                        product_id: item.product_id ? Number(item.product_id) : null,
                        uom_id: item.uom_id ? Number(item.uom_id) : invoiceItem.uom_id,
                        quotation_item_unit: item.quotation_item_unit || invoiceItem.quotation_item_unit || "PCS",
                        total_weight: weight !== null ? Number(weight.toFixed(2)) : null,
                        rmt_qty: rmtQty !== null ? Number(rmtQty.toFixed(2)) : null,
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
                        grand_total_amount: grandTotalAmount
                    }, { transaction });
                    totalAmount += amount;
                }
            }
            totalAmount = Number(totalAmount.toFixed(2));
            const transportCharges = payload.transport_charges !== undefined && payload.transport_charges !== "" ? Number(payload.transport_charges) : 0;
            const taxableAmount = Number((totalAmount + transportCharges).toFixed(2));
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
            await invoice.update({
                applied_cgst: isInterState ? 0 : CGST,
                cgst_total_amount: cgst,
                applied_sgst: isInterState ? 0 : SGST,
                sgst_total_amount: sgst,
                applied_igst: isInterState ? IGST : 0,
                igst_total_amount: igst,
                gst_total_amount: gst,
                total_amount: totalAmount,
                grand_total_amount: grand
            }, { transaction });
            await transaction.commit();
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
                grand_total: grand
            };
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }





    static async invoiceCreatePage(id) {
        const deliveryChallan = await DeliveryChallan.findOne({
            where: { id },
            include: [
                {
                    model: Lead,
                    as: "lead",
                    attributes: [
                        "id",
                        "lead_name",
                        "gst_no",
                        "address",
                        "city",
                        "state_id",
                    ],
                    include: [
                        {
                            model: State,
                            as: "state",
                            attributes: ["id", "name"],
                        },
                    ],
                },
            ],
        });

        if (!deliveryChallan) {
            throw new ApiError(
                HTTP_STATUS.NOT_FOUND,
                "Delivery Challan not found"
            );
        }

        const deliveryChallanItems = await DeliveryChallanItem.findAll({
            where: {
                delivery_challan_id: deliveryChallan.id,
            },
            attributes: [
                "id",
                "quotation_item_heading_id",
                "quotation_item_des",
                "product_id",
                "color_id",
                "weight",
                "rmt_qty",
                "qty",
                "quotation_item_unit",
                "rate",
                "amount",
            ],
            include: [
                {
                    model: QuotationItemHeading,
                    as: "quotationItemHeading",
                    attributes: [
                        "id",
                        "quotation_heading",
                        "show_items_in_invoice",
                    ],
                },
                {
                    model: Product,
                    as: "product",
                    attributes: [
                        "id",
                        "product_name",
                    ],
                },
                {
                    model: ProductColor,
                    as: "color",
                    attributes: [
                        "id",
                        "color_name",
                    ],
                },
            ],
            order: [
                ["quotation_item_heading_id", "ASC"],
                ["id", "ASC"],
            ],
        });

        const showRmt = deliveryChallanItems.some(
            (item) =>
                item.rmt_qty !== null &&
                item.rmt_qty !== undefined
        );

        const categoryMap = new Map();

        for (const item of deliveryChallanItems) {
            const heading = item.quotationItemHeading;
            const headingId = item.quotation_item_heading_id;
            const unit = item.quotation_item_unit || "PCS";
            const categoryKey = `${headingId}_${unit}`;

            if (!categoryMap.has(categoryKey)) {
                categoryMap.set(categoryKey, {
                    quotation_item_heading_id: headingId,
                    quotation_item_unit: unit,
                    name: heading?.quotation_heading || "",
                    show_items_in_invoice: Boolean(
                        heading?.show_items_in_invoice
                    ),
                    delivery_challan_item_id: item.id,
                    product_id: item.product_id || null,
                    total_weight: 0,
                    total_rmt_qty: 0,
                    total_qty: 0,
                    total_rate: Number(item.rate || 0),
                    total_amount: 0,
                    items: [],
                });
            }

            const category = categoryMap.get(categoryKey);

            category.total_weight += Number(item.weight || 0);

            category.total_rmt_qty += Number(item.rmt_qty || 0);

            category.total_qty += Number(item.qty || 0);

            if (
                (!category.total_rate ||
                    category.total_rate === 0) &&
                item.rate !== null &&
                item.rate !== undefined
            ) {
                category.total_rate = Number(item.rate);
            }

            category.total_amount += Number(item.amount || 0);

            if (category.show_items_in_invoice) {
                category.items.push({
                    id: item.id,
                    delivery_challan_item_id: item.id,
                    quotation_item_heading_id: item.quotation_item_heading_id,
                    product_id: item.product_id,
                    product_name:
                        item.product?.product_name || "",
                    color_id: item.color_id,
                    color_name:
                        item.color?.color_name || "",
                    quotation_item_des:
                        item.quotation_item_des || "",
                    quotation_item_unit:
                        item.quotation_item_unit || "",
                    weight:
                        Number(item.weight || 0),
                    rmt_qty:
                        item.rmt_qty !== null &&
                            item.rmt_qty !== undefined
                            ? Number(item.rmt_qty)
                            : null,
                    qty:
                        Number(item.qty || 0),
                    rate:
                        Number(item.rate || 0),
                    amount:
                        Number(item.amount || 0),
                });
            }
        }

        const getState = await State.findAll({
            attributes: [
                "id",
                "name",
            ],
            order: [
                ["name", "ASC"],
            ],
        });

        return {
            deliveryChallan,
            lead: deliveryChallan.lead,
            categorySummary: Array.from(categoryMap.values()),
            showRmt,
            getState,
        };
    }













    static async saveInvoice(payload, staffId) {
        const transaction = await sequelize.transaction();

        try {
            const deliveryChallan = await DeliveryChallan.findOne({
                where: {
                    id: payload.id,
                },
                transaction,
            });

            if (!deliveryChallan) {
                throw new ApiError(
                    HTTP_STATUS.NOT_FOUND,
                    "Delivery Challan not found"
                );
            }

            const invoice = await InvoiceRepository.createInvoice(
                deliveryChallan,
                payload,
                staffId,
                transaction
            );

            const result = await InvoiceRepository.finalizeInvoice(
                invoice,
                payload,
                deliveryChallan,
                transaction
            );

            await transaction.commit();

            return result;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

















































































    // static async getAllInvoiceRecords() {
    //     const invoices = await Invoice.findAll({
    //         attributes: [
    //             "id",
    //             "uuid",
    //             "invoice_no",
    //             "lead_id",
    //             "invoice_date",
    //             "grand_total_amount",
    //             "created_at",
    //         ],

    //         include: [
    //             {
    //                 model: Staff,
    //                 as: "staff",
    //                 attributes: ["id", "first_name", "last_name"],
    //                 required: false,
    //             },
    //             {
    //                 model: Lead,
    //                 as: "lead",
    //                 attributes: ["id", "lead_name"],
    //                 required: false,
    //             },
    //         ],

    //         order: [["created_at", "DESC"]],
    //     });

    //     return invoices;
    // }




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
                    attributes: ["id", "first_name", "last_name", "avatar"],
                    required: false,
                },
                {
                    model: Lead,
                    as: "lead",
                    attributes: ["id", "lead_name", "industry", "phone_number"],
                    required: false,
                },
            ],

            order: [["created_at", "DESC"]],
        });

        return invoices;
    }




    static async getInvoicebyId(uuid, id) {
        const invoice = await Invoice.findOne({
            where: { uuid, id },
            include: [
                {
                    model: Lead,
                    as: "lead",
                    required: false,
                },
                {
                    model: InvoiceItem,
                    as: "items",
                    required: false,
                    include: [
                        {
                            model: QuotationItemHeading,
                            as: "quotationItemHeading",
                            required: false,
                        },
                        {
                            model: Product,
                            as: "product",
                            attributes: [
                                "id",
                                "product_name",
                                "amount_calculation_type",
                            ],
                            required: false,
                        },
                        {
                            model: UomList,
                            as: "uom",
                            required: false,
                        },
                    ],
                },
            ],
            order: [[{ model: InvoiceItem, as: "items" }, "id", "ASC"]],
        });

        if (!invoice) {
            throw new ApiError(
                HTTP_STATUS.NOT_FOUND,
                "Invoice not found"
            );
        }

        return invoice;
    }












    static async issuedMaterialView(id, uuid) {
        const [stockGroups, invoice] = await Promise.all([
            StockGroup.findAll({
                where: {
                    is_production_material: true
                },
                include: [{
                    model: StockItem,
                    as: "stockItems",
                    required: false,
                    attributes: [
                        "id",
                        "uuid",
                        "stock_group_id",
                        "item_code",
                        "item_name",
                        "uom_id"
                    ]
                }],
                order: [["id", "ASC"]]
            }),
            Invoice.findOne({
                where: { id, uuid },
                include: [
                    {
                        model: Lead,
                        as: "lead",
                        required: false
                    },
                    {
                        model: DeliveryChallan,
                        as: "deliveryChallan",
                        required: false,
                        include: [{
                            model: DeliveryChallanItem,
                            as: "items",
                            required: false,
                            include: [
                                {
                                    model: UomList,
                                    as: "uom",
                                    required: false
                                },
                                {
                                    model: QuotationItemHeading,
                                    as: "quotationItemHeading",
                                    required: false,
                                    attributes: [
                                        "id",
                                        "quotation_heading"
                                    ]
                                }
                            ]
                        }]
                    }
                ]
            })
        ]);

        if (!invoice) {
            throw new Error("Invoice not found");
        }

        const items = invoice.deliveryChallan?.items || [];

        const itemTotals = items.reduce((acc, item) => {
            const itemId = item.stock_item_id;

            if (!itemId) {
                return acc;
            }

            if (!acc[itemId]) {
                acc[itemId] = {
                    stock_item_id: itemId,
                    totalQty: 0,
                    totalWeight: 0,
                    totalAmount: 0
                };
            }

            acc[itemId].totalQty += Number(item.qty || 0);
            acc[itemId].totalWeight += Number(item.weight || 0);
            acc[itemId].totalAmount += Number(item.amount || 0);

            return acc;
        }, {});

        const issuedItems = Object.values(itemTotals);

        stockGroups.forEach(group => {
            group.stockItems.forEach(item => {
                const issued = itemTotals[item.id];

                item.setDataValue(
                    "opening_quantity",
                    issued?.totalQty || 0
                );
            });
        });

        const grandTotals = issuedItems.reduce(
            (totals, item) => {
                totals.totalQty += item.totalQty;
                totals.totalWeight += item.totalWeight;
                totals.totalAmount += item.totalAmount;

                return totals;
            },
            {
                totalQty: 0,
                totalWeight: 0,
                totalAmount: 0
            }
        );

        const headingTotals = items.reduce((acc, item) => {
            const headingId = item.quotation_item_heading_id;

            if (!headingId) {
                return acc;
            }

            if (!acc[headingId]) {
                acc[headingId] = {
                    quotation_item_heading_id: headingId,
                    quotationItemHeading: item.quotationItemHeading,
                    quotation_item_unit: item.quotation_item_unit || "NA",
                    totalQty: 0,
                    totalWeight: 0,
                    totalAmount: 0
                };
            }

            acc[headingId].totalQty += Number(item.qty || 0);
            acc[headingId].totalWeight += Number(item.weight || 0);
            acc[headingId].totalAmount += Number(item.amount || 0);

            return acc;
        }, {});

        return {
            invoice,
            lead: invoice.lead,
            deliveryChallan: invoice.deliveryChallan,
            stockGroups,
            issuedItems,
            grandTotals,
            headingTotals: Object.values(headingTotals)
        };
    }

}

module.exports = InvoiceService;