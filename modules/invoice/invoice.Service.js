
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


    //ye karle lala 

    // static async invoiceCreatePage(id) {
    //     const deliveryChallan = await DeliveryChallan.findOne({
    //         where: { id },
    //         include: [
    //             {
    //                 model: Lead,
    //                 as: "lead",
    //                 required: false,
    //                 attributes: [
    //                     "id",
    //                     "lead_name",
    //                     "gst_no",
    //                     "address",
    //                     "city",
    //                     "state_id"
    //                 ],
    //                 include: [
    //                     {
    //                         model: State,
    //                         as: "state",
    //                         required: false,
    //                         attributes: [
    //                             "id",
    //                             "name"
    //                         ]
    //                     }
    //                 ]
    //             },
    //         ],
    //     });



    //     if (!deliveryChallan) {
    //         throw new ApiError(
    //             HTTP_STATUS.NOT_FOUND,
    //             "Delivery Challan not found"
    //         );
    //     }

    //     const deliveryChallanItems = await DeliveryChallanItem.findAll({
    //         where: {
    //             delivery_challan_id: deliveryChallan.id,
    //         },
    //         include: [
    //             {
    //                 model: QuotationItemHeading,
    //                 as: "quotationItemHeading",
    //                 required: false,
    //             },
    //             {
    //                 model: Product,
    //                 as: "product",
    //                 required: false,
    //             },
    //             {
    //                 model: ProductColor,
    //                 as: "color",
    //                 required: false,
    //             },
    //             {
    //                 model: UomList,
    //                 as: "uom",
    //             }
    //         ],
    //         order: [
    //             ["quotation_item_heading_id", "ASC"],
    //             ["id", "ASC"],
    //         ],
    //     });

    //     const categorySummaryMap = {};

    //     for (const item of deliveryChallanItems) {
    //         const headingId = item.quotation_item_heading_id;

    //         if (!categorySummaryMap[headingId]) {
    //             categorySummaryMap[headingId] = {
    //                 quotation_item_heading_id: headingId,
    //                 name: item.quotationItemHeading?.quotation_heading || "",
    //                 uom: item.uom?.name || "",
    //                 quotation_item_unit: item.quotation_item_unit || "",
    //                 totalWeight: 0,
    //                 totalAmount: 0,
    //                 totalQty: 0,
    //                 rate: Number(item.rate) || 0,
    //             };
    //         }

    //         const summary = categorySummaryMap[headingId];

    //         summary.totalWeight += Number(item.weight) || 0;
    //         summary.totalAmount += Number(item.amount) || 0;
    //         summary.totalQty += Number(item.qty) || 0;
    //     }

    //     const getState = await State.findAll({
    //         attributes: ["id", "name"],
    //         order: [["name", "ASC"]],
    //     });


    //     return {
    //         deliveryChallan,
    //         lead: deliveryChallan.lead,
    //         deliveryChallanItems,
    //         categorySummary: Object.values(categorySummaryMap),
    //         getState,
    //     };
    // }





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

        /*
         * Check whether any item has RMT.
         */
        const showRmt = deliveryChallanItems.some(
            (item) =>
                item.rmt_qty !== null &&
                item.rmt_qty !== undefined
        );

        /*
         * Category grouping.
         *
         * Same quotation_item_heading_id + same unit
         * will be treated as one category.
         */
        const categoryMap = new Map();

        for (const item of deliveryChallanItems) {

            const heading = item.quotationItemHeading;
            const headingId = item.quotation_item_heading_id;

            const unit = item.quotation_item_unit || "PCS";

            const categoryKey = `${headingId}_${unit}`;

            /*
             * Create category only once.
             */
            if (!categoryMap.has(categoryKey)) {

                categoryMap.set(categoryKey, {

                    quotation_item_heading_id: headingId,

                    quotation_item_unit: unit,

                    name: heading?.quotation_heading || "",

                    show_items_in_invoice: Boolean(
                        heading?.show_items_in_invoice
                    ),

                    total_weight: 0,

                    total_rmt_qty: 0,

                    total_qty: 0,

                    /*
                     * IMPORTANT:
                     * Do NOT sum rates.
                     *
                     * This will contain the rate from
                     * DeliveryChallanItem for this heading.
                     */
                    total_rate: Number(item.rate || 0),

                    total_amount: 0,

                    items: [],
                });
            }

            const category = categoryMap.get(categoryKey);

            /*
             * TOTAL WEIGHT
             */
            category.total_weight +=
                Number(item.weight || 0);

            /*
             * TOTAL RMT
             */
            category.total_rmt_qty +=
                Number(item.rmt_qty || 0);

            /*
             * TOTAL QTY
             */
            category.total_qty +=
                Number(item.qty || 0);

            /*
             * RATE
             *
             * IMPORTANT:
             * We do NOT do:
             *
             * category.total_rate += item.rate
             *
             * Instead, the category rate remains the
             * rate from the DeliveryChallanItem.
             *
             * If the first item has no rate, use the
             * next available item's rate.
             */
            if (
                (!category.total_rate ||
                    category.total_rate === 0) &&
                item.rate !== null &&
                item.rate !== undefined
            ) {
                category.total_rate = Number(item.rate);
            }

            /*
             * TOTAL AMOUNT
             */
            category.total_amount +=
                Number(item.amount || 0);

            /*
             * PRODUCTS
             */
            if (category.show_items_in_invoice) {

                category.items.push({

                    id: item.id,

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

                    /*
                     * Product's own rate.
                     */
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

            categorySummary:
                Array.from(categoryMap.values()),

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
                            model: UomList,
                            as: "uom",
                            required: false,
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

        const deliveryChallanItems = await DeliveryChallanItem.findAll({
            where: {
                delivery_challan_id: invoice.delivery_challan_id,
            },
            include: [
                {
                    model: Product,
                    as: "product",
                    attributes: ["id", "product_name", "amount_calculation_type"],
                },
                {
                    model: ProductColor,
                    as: "color",
                    attributes: ["id", "color_name"],
                },
            ],
            order: [
                ["quotation_item_heading_id", "ASC"],
                ["id", "ASC"],
            ],
        });

        const categorySummary = invoice.items.map((item) => {
            const heading = item.quotationItemHeading;
            const showItems = Boolean(
                heading?.show_items_in_invoice
            );

            const items = showItems
                ? deliveryChallanItems
                    .filter(
                        (challanItem) =>
                            Number(
                                challanItem.quotation_item_heading_id
                            ) ===
                            Number(
                                item.quotation_item_heading_id
                            )
                    )
                    .map((challanItem) => ({
                        product_name:
                            challanItem.product?.product_name || "",

                        color_name:
                            challanItem.color?.color_name || "",

                        quotation_item_unit:
                            challanItem.quotation_item_unit || "",

                        qty:
                            Number(challanItem.qty) || 0,

                        rate:
                            Number(challanItem.rate) || 0,

                        amount:
                            Number(challanItem.amount) || 0,
                    }))
                : [];

            return {
                quotation_item_heading_id:
                    item.quotation_item_heading_id,

                name:
                    heading?.quotation_heading || "",

                hsn_sac_code:
                    heading?.hsn_sac_code || "",

                show_items_in_invoice:
                    showItems,

                quotation_item_unit:
                    item.quotation_item_unit || "",

                totalQty:
                    Number(item.total_qty) || 0,

                rate:
                    Number(item.rate) || 0,

                totalAmount:
                    Number(item.total_amount) || 0,

                items,
            };
        });

        invoice.categorySummary = categorySummary;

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