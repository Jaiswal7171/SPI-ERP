const { Op, fn, col } = require("sequelize");
const moment = require("moment");
const {
  Lead,
  Quotation,
  DeliveryChallan,
  Invoice,
  Staff,
  LeadFollowUp,
  totalProduction,
  quotationCount,
  challanCount,
  invoiceCount,
  pendingCount,
  processingCount,
  completedCount,
  cancelledCount,
  latestProductions,
  ProductRate,
  Product,
  PurchaseInvoice,
  Ledger,
  PurchaseOrder,
  BankTransactionDetail,
  Sequelize


} = require("../../models");


class DashboardService {





  static async accountDashboard() {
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

    const invoiceData = invoices.map((invoice) => {
      const invoiceAmount = Number(
        invoice.grand_total_amount || 0
      );

      const paidAmount =
        paidMap.get(String(invoice.id)) || 0;

      const outstandingAmount = Math.max(
        invoiceAmount - paidAmount,
        0
      );

      return {
        ...invoice.toJSON(),

        invoiceAmount,
        paidAmount,
        outstandingAmount,
      };
    });

    return {
      invoices: invoiceData,
    };
  }
































  static async salesDashboard(loginUserId) {
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    const endOfYear = new Date(currentYear, 11, 31, 23, 59, 59, 999);

    const leadFilter = {
      added_by: loginUserId,
    };

    const dateFilter = {
      created_at: {
        [Op.between]: [startOfYear, endOfYear],
      },
    };

    const followUpInclude = [
      {
        model: Lead,
        as: "lead",
        required: true,
        where: leadFilter,
        attributes: [],
      },
    ];

    const [
      latestLeads,
      latestFollowUps,
      leadCount,
      followUpCount,
      completedFollowups,
      canceledFollowups,
      convertedLead,
      // For rate 
      getProducts,
    ] = await Promise.all([

      Lead.findAll({
        where: {
          ...leadFilter,
          ...dateFilter,
        },
        attributes: [
          "id",
          "uuid",
          "lead_name",
          "contact_person_name",
          "lead_status",
          "industry",
          "created_at",
        ],
        order: [["created_at", "DESC"]],
        limit: 15,
      }),

      LeadFollowUp.findAll({
        where: dateFilter,
        include: [
          {
            model: Lead,
            as: "lead",
            required: true,
            where: leadFilter,
            attributes: [
              "id",
              "uuid",
              "lead_name",
              "contact_person_name",
              "lead_status",
            ],
          },
        ],
        attributes: [
          "id",
          "uuid",
          "status",
          "followup_date",
          "remarks",
          "created_at",
        ],
        order: [["created_at", "DESC"]],
        limit: 15,
      }),

      // Total Leads
      Lead.count({
        where: {
          ...leadFilter,
          ...dateFilter,
        },
      }),

      // Total Follow-ups
      LeadFollowUp.count({
        include: followUpInclude,
        where: dateFilter,
      }),

      // Completed Follow-ups
      LeadFollowUp.count({
        include: followUpInclude,
        where: {
          ...dateFilter,
          status: "completed",
        },
      }),

      // Canceled Follow-ups
      LeadFollowUp.count({
        include: followUpInclude,
        where: {
          ...dateFilter,
          status: "canceled",
        },
      }),

      // Converted Leads
      LeadFollowUp.count({
        include: followUpInclude,
        where: {
          ...dateFilter,
          status: "converted_to_client",
        },
      }),



      ProductRate.findAll({
        attributes: ["product_id"],

        include: [
          {
            model: Product,
            as: "product",

            attributes: [
              "id",
              "product_name",
            ],

            required: true,
          },
        ],

        order: [["product_id", "ASC"]],
        group: [
          "ProductRate.product_id",
          "product.id",
          "product.product_name",
        ],
      }),
    ]);


    return {
      latestLeads,
      latestFollowUps,
      leadCount,
      followUpCount,
      completedFollowups,
      canceledFollowups,
      convertedLead,

      // for rates
      getProducts
    };
  }












  static async getProductRates(req, res) {
    try {
      const { productId } = req.params;


      if (!productId || !/^\d+$/.test(productId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID.",
        });
      }

      const productRates = await ProductRate.findAll({
        where: {
          product_id: productId,
        },

        attributes: [
          "id",
          "uuid",
          "product_id",
          "material_name",
          "unit",
          "rate",
          "summary",
        ],

        include: [
          {
            model: Product,
            as: "product",

            attributes: [
              "id",
              "product_name",
            ],

            required: true,
          },
        ],

        order: [
          ["id", "ASC"],
        ],
      });

      return res.status(200).json({
        success: true,
        data: productRates,
      });

    } catch (error) {
      console.error(
        "getProductRates error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Unable to fetch product rates.",
      });
    }
  }




































































  static async productionDashboard(loginUserId) {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const [
        totalProduction,
        pendingCount,
        processingCount,
        completedCount,
        cancelledCount,
        latestProductions,
      ] = await Promise.all([
        Quotation.count({
          where: {
            is_approved: true,
          },
        }),

        Quotation.count({
          where: {
            is_approved: true,
            processing_status: "pending",
          },
        }),

        Quotation.count({
          where: {
            is_approved: true,
            processing_status: "processing",
          },
        }),

        Quotation.count({
          where: {
            is_approved: true,
            processing_status: "completed",
          },
        }),

        Quotation.count({
          where: {
            is_approved: true,
            processing_status: "cancelled",
          },
        }),

        Quotation.findAll({
          where: {
            is_approved: true,
            created_at: {
              [Op.gte]: thirtyDaysAgo,
            },
          },

          attributes: [
            "id",
            "uuid",
            "quotation_no",
            "processing_status",
            "quotation_date",
            "created_at",
          ],

          include: [
            {
              model: Lead,
              as: "lead",
              required: false,
              attributes: [
                "id",
                "uuid",
                "lead_name",
                "industry",
              ],
            },
          ],

          order: [["created_at", "DESC"]],
          limit: 10,
        }),
      ]);

      return {
        title: "Production Dashboard",
        totalProduction,
        pendingCount,
        processingCount,
        completedCount,
        cancelledCount,
        latestProductions,
      };
    } catch (error) {
      console.error("Production Dashboard Error:", error);
      throw error;
    }
  }







  static async adminDashboard() {
    const LIMIT = 15;

    const currentYear = new Date().getFullYear();

    const yearStart = new Date(`${currentYear}-01-01`);
    const yearEnd = new Date(`${currentYear + 1}-01-01`);

    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - 15);

    const creatorInclude = {
      model: Staff,
      as: "creator",
      attributes: ["first_name", "last_name"],
    };

    const leadInclude = {
      model: Lead,
      as: "lead",
      attributes: ["lead_name", "contact_person_name"],
      include: [creatorInclude],
    };

    const recentWhere = {
      created_at: {
        [Op.gte]: fromDate,
      },
    };

    const currentYearWhere = {
      created_at: {
        [Op.gte]: yearStart,
        [Op.lt]: yearEnd,
      },
    };

    const [
      orderProcessingTimeline,
      leads,
      quotations,
      challans,
      invoices,

      totalLeadCount,
      manualLeadCount,
      quotationCount,
      pendingQuotationcount,
      uniqueQuotationLeadCount,

    ] = await Promise.all([
      Quotation.findAll({
        where: {
          created_at: {
            [Op.gte]: new Date(
              Date.now() - 30 * 24 * 60 * 60 * 1000
            ),
          },
        },
        include: [
          {
            model: Lead,
            as: "lead",
            include: [creatorInclude],
          },
        ],
        order: [["created_at", "DESC"]],
        limit: 30,
      }),

      Lead.findAll({
        where: recentWhere,
        attributes: [
          "id",
          "uuid",
          "lead_name",
          "contact_person_name",
          "created_at",
        ],
        include: [creatorInclude],
        order: [["created_at", "DESC"]],
        limit: LIMIT,
      }),

      Quotation.findAll({
        where: recentWhere,
        attributes: [
          "id",
          "uuid",
          "lead_id",
          "quotation_no",
          "created_at",
        ],
        include: [leadInclude],
        order: [["created_at", "DESC"]],
        limit: LIMIT,
      }),
      DeliveryChallan.findAll({
        where: recentWhere,

        attributes: [
          "id",
          "uuid",
          "lead_id",
          "challan_no",
          "vehicle_no",
          "created_at",
          "challan_date",
        ],

        include: [
          {
            model: Lead,
            as: "lead",
            attributes: [
              "id",
              "lead_name",
              "contact_person_name",
            ],
          },
        ],

        order: [["created_at", "DESC"]],
        limit: LIMIT,
      }),

      Invoice.findAll({
        where: recentWhere,
        attributes: [
          "id",
          "uuid",
          "lead_id",
          "invoice_no",
          "created_at",
        ],
        include: [leadInclude],
        order: [["created_at", "DESC"]],
        limit: LIMIT,
      }),


      // Current year lead count
      Lead.count({
        where: currentYearWhere,
      }),


      // Current year manual leads
      Lead.count({
        where: {
          ...currentYearWhere,
          lead_status: "fresh",
        },
      }),


      // Current year quotation count
      Quotation.count({
        where: currentYearWhere,
      }),

      // Current year pending quotation count
      Quotation.count({
        where: {
          ...currentYearWhere,
          processing_status: "pending",
        },
      }),



      // Current year unique quotation leads
      Quotation.count({
        where: currentYearWhere,
        distinct: true,
        col: "lead_id",
      }),



    ]);


    const getCreatorName = (creator) =>
      creator
        ? `${creator.first_name} ${creator.last_name}`
        : "Unknown";


    const formatTimeline = ({
      item,
      type,
      icon,
      color,
      url,
      referenceNo,
      leadData,
      creator,
    }) => ({
      id: item.id,
      uuid: item.uuid,

      type,
      icon,
      color,

      view_url: `${url}/${item.id}/${item.uuid}`,

      lead_id: leadData?.id || item.lead_id,
      lead_name: leadData?.lead_name,
      contact_person_name:
        leadData?.contact_person_name,

      reference_no: referenceNo,

      created_by: getCreatorName(creator),

      created_at: item.created_at,
      created_at_human:
        moment(item.created_at).fromNow(),
    });


    const leadsTimeline = [

      ...leads.map((item) =>
        formatTimeline({
          item,
          type: "Lead Created",
          icon: "ti ti-user-plus",
          color: "text-bg-primary",
          url: "/leads/profile",
          leadData: item,
          creator: item.creator,
        })
      ),


      ...quotations.map((item) =>
        formatTimeline({
          item,
          type: "Quotation Created",
          icon: "ti ti-file-invoice",
          color: "text-bg-success",
          url: "/quotation/view",
          referenceNo: item.quotation_no,
          leadData: item.lead,
          creator: item.lead?.creator,
        })
      ),


      ...challans.map((item) =>
        formatTimeline({
          item,
          type: "Challan Created",
          icon: "ti ti-truck-delivery",
          color: "text-bg-warning",
          url: "/deliveryChallan/view",
          referenceNo: item.challan_no,
          leadData: item.lead,
          creator: item.lead?.creator,
        })
      ),


      ...invoices.map((item) =>
        formatTimeline({
          item,
          type: "Invoice Created",
          icon: "ti ti-receipt-2",
          color: "text-bg-info",
          url: "/invoice/view",
          referenceNo: item.invoice_no,
          leadData: item.lead,
          creator: item.lead?.creator,
        })
      ),

    ];


    leadsTimeline.sort(
      (a, b) =>
        new Date(b.created_at) -
        new Date(a.created_at)
    );


    return {

      summary: {
        current_year: currentYear,

        leads: {
          total: totalLeadCount,
          manual: manualLeadCount,
        },


        quotations: {
          pendingQuotationcount: pendingQuotationcount,
          uniqueQuotationLeadCount: uniqueQuotationLeadCount,
        },
      },

      leadsTimeline:
        leadsTimeline.slice(0, 20),

      orderProcessingTimeline,
      challans,
      invoices
    };
  }






  static async accountdashboardPage() {


  }






}

module.exports = DashboardService;