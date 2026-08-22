const {
  Product,
  QuotationItemHeading,
  ProductUom,
  UomList,

  Formula,
  ProductFormulaMapping,
  Uom,
  ProductCalculationRule,
  Thickness,
  ProductColor,
  Lead,
  QuotationItem,
  sequelize,
  Quotation,
  StockGroup,
  StockItem,
  Staff,
} = require("../../models");
const { Op } = require("sequelize");
class ProductionOrdersService {


  static async getProductionOrderByIdPdf(orderId, uuid) {

    const productionOrder = await Quotation.findOne({
      where: {
        id: orderId,
        uuid
      },

      include: [
        {
          model: QuotationItem,
          as: "items",
          required: false,

          include: [
            {
              model: QuotationItemHeading,
              as: "quotationItemHeading",
              attributes: [
                "id",
                "uuid",
                "quotation_heading"
              ]
            },
            {
              model: Product,
              as: "product",
              attributes: [
                "id",
                "uuid",
                "product_name"
              ]
            },
            {
              model: Thickness,
              as: "thickness"
            },
            {
              model: UomList,
              as: "uom"
            },
            {
              model: ProductColor,
              as: "color",
              attributes: [
                "id",
                "uuid",
                "color_name"
              ]
            }
          ]
        },
        {
          model: Lead,
          as: "lead",
          required: false
        }
      ],

      order: [
        [
          { model: QuotationItem, as: "items" },
          "quotation_item_heading_id",
          "ASC"
        ],
        [
          { model: QuotationItem, as: "items" },
          "product_id",
          "ASC"
        ],
        [
          { model: QuotationItem, as: "items" },
          "id",
          "ASC"
        ]
      ]
    });

    if (!productionOrder) {
      throw new ApiError(
        HTTP_STATUS.NOT_FOUND,
        "Production order not found"
      );
    }

    return productionOrder;
  }















  static async productionorderView(id, uuid) {


    const quotation = await Quotation.findOne({
      where: { id, uuid },

      include: [
        {
          model: QuotationItem,
          as: "items",
          required: false,

          include: [
            {
              model: QuotationItemHeading,
              as: "quotationItemHeading",
              attributes: ["id", "uuid", "quotation_heading"],
            },

            {
              model: Product,
              as: "product",
              attributes: ["id", "uuid", "product_name"],
            },

            {
              model: Thickness,
              as: "thickness",
            },
            {
              model: UomList,
              as: "uom",
            },
            {
              model: ProductColor,
              as: "color",
              attributes: ["id", "uuid", "color_name"],
            },
          ],
        },

        {
          model: Lead,
          as: "lead",
          required: false,
        },
      ],

      order: [
        [
          { model: QuotationItem, as: "items" },
          "quotation_item_heading_id",
          "ASC",
        ],
        [{ model: QuotationItem, as: "items" }, "product_id", "ASC"],
        [{ model: QuotationItem, as: "items" }, "id", "ASC"],
      ],
    });

    if (!quotation) {
      throw new Error("Quotation not found");
    }

    return quotation;
  }































  static async productionOrdersList(
    getLoginUserId,
    getLoginUserRole,
    filters = {}
  ) {
    const where = {
      is_approved: true,
    };

    const roles = Array.isArray(getLoginUserRole)
      ? getLoginUserRole
      : [getLoginUserRole];

    const canViewAll =
      roles.includes("SUPER_ADMIN") ||
      roles.includes("PRODUCTION");

    // Restrict normal users to their own records
    if (!canViewAll) {
      if (!getLoginUserId) {
        throw new Error("Invalid login user.");
      }

      where.added_by = getLoginUserId;
    }

    if (filters.processing_status) {
      where.processing_status = filters.processing_status;
    }

    if (filters.start_date && filters.end_date) {
      where.quotation_date = {
        [Op.between]: [
          `${filters.start_date} 00:00:00`,
          `${filters.end_date} 23:59:59`,
        ],
      };
    } else if (filters.start_date) {
      where.quotation_date = {
        [Op.gte]: `${filters.start_date} 00:00:00`,
      };
    } else if (filters.end_date) {
      where.quotation_date = {
        [Op.lte]: `${filters.end_date} 23:59:59`,
      };
    }

    return await Quotation.findAll({
      where,

      attributes: [
        "id",
        "uuid",
        "quotation_no",
        "processing_status",
        "production_start_date",
        "quotation_date",
        "production_completed_date",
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
            "phone_number",
            "alternate_country_code",
          ],
        },
        {
          model: Staff,
          as: "creator",
          required: false,
          attributes: [
            "id",
            "uuid",
            "first_name",
            "last_name",
          ],
        },
      ],

      order: [["id", "DESC"]],
    });
  }





















  static async updateProductionStatus(id, uuid, status) {
    const allowedStatuses = [
      "pending",
      "processing",
      "completed",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      throw new Error("Invalid production status");
    }

    const productionOrder = await Quotation.findOne({
      where: {
        id,
        uuid,
      },
    });

    if (!productionOrder) {
      throw new Error("Production order not found");
    }

  
    if (
      productionOrder.processing_status === "pending" &&
      status === "processing"
    ) {
      await this.deduct(id, uuid);
    }

    const updateData = {
      processing_status: status,
    };

    if (
      status === "processing" &&
      !productionOrder.production_start_date
    ) {
      updateData.production_start_date = new Date();
    }

    if (
      status === "completed" &&
      !productionOrder.production_completed_date
    ) {
      updateData.production_completed_date = new Date();
    }

    await productionOrder.update(updateData);

    return productionOrder;
  }

  static async deduct(id, uuid) {
    const quotation = await Quotation.findOne({
      where: {
        id,
        uuid,
      },
      include: [
        {
          model: QuotationItem,
          as: "items",
        },
      ],
    });

    if (!quotation) {
      throw new Error("Quotation not found");
    }

    for (const item of quotation.items || []) {
      const productId = Number(item.product_id);
      const unit = String(item.quotation_item_unit || "").toUpperCase();

      let deductQuantity = 0;

      switch (unit) {
        case "NOS":
        case "PCS":
          deductQuantity = Number(item.qty || 0);
          break;

        case "KG":
        case "G":
        case "TON":
          deductQuantity = Number(item.weight || 0);
          break;

        case "RMT":
        case "M":
        case "MM":
        case "CM":
        case "FT":
        case "IN":
          deductQuantity = Number(item.length || 0);
          break;

        case "SQFT":
        case "SQM":
          deductQuantity =
            Number(item.length || 0) *
            Number(item.width || 0);
          break;

        default:
          console.log(`Unknown UOM: ${unit}`);
          continue;
      }

      const stockItem = await StockItem.findOne({
        where: {
          stock_product_id: productId,
        },
      });

      if (!stockItem) {
        console.log(`Stock not found for product: ${productId}`);
        continue;
      }

      const currentStock = Number(stockItem.current_quantity || 0);

      stockItem.current_quantity =
        currentStock - deductQuantity;

      stockItem.outward_quantity =
        Number(stockItem.outward_quantity || 0) + deductQuantity;

      await stockItem.save();

      console.log(
        `Product ${productId} | ${unit} | ` +
        `${currentStock} - ${deductQuantity} = ` +
        `${stockItem.current_quantity}`
      );
    }

    return quotation;
  }



}

module.exports = ProductionOrdersService;
