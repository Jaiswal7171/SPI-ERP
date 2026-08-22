const { Product, DeliveryChallanItem, QuotationItemHeading, DeliveryChallan, ProductUom, UomList, Formula, ProductFormulaMapping, Uom, ProductCalculationRule, Thickness, ProductColor, Lead, ProductCategoryHeading, QuotationItem, sequelize, Quotation, Staff } = require("../../models");
const ApiError = require("../../utils/ApiError");
const HTTP_STATUS = require("../../constants/httpStatus");
const DocumentNumberUtil = require("../../utils/document-number.util");
const DeliveryChallanCalculationService = require("./delivery-challan-calculation.service");

class DeliveryChallanService {




  static async getChallanByIdPdf(id, uuid) {
    const deliveryChallan = await DeliveryChallan.findOne({
      where: {
        id,
        uuid,
      },
      include: [
        {
          model: DeliveryChallanItem,
          as: "items",
          required: false,
          include: [
            {
              model: QuotationItemHeading,
              as: "quotationItemHeading",
              attributes: [
                "id",
                "uuid",
                "quotation_heading",
              ],
            },
            {
              model: Product,
              as: "product",
              attributes: [
                "id",
                "uuid",
                "product_name",
              ],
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
              attributes: [
                "id",
                "uuid",
                "color_name",
              ],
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
          { model: DeliveryChallanItem, as: "items" },
          "quotation_item_heading_id",
          "ASC",
        ],
        [
          { model: DeliveryChallanItem, as: "items" },
          "product_id",
          "ASC",
        ],
        [
          { model: DeliveryChallanItem, as: "items" },
          "id",
          "ASC",
        ],
      ],
    });

    if (!deliveryChallan) {
      throw new ApiError(
        HTTP_STATUS.NOT_FOUND,
        "Delivery Challan not found."
      );
    }

    return deliveryChallan;
  }






  static async deliveryChallanList(userId) {

    const deliveryChallanList = await DeliveryChallan.findAll({

      where: {
        staff_id: userId
      },

      attributes: [
        "id",
        "uuid",
        "challan_no",
        "challan_date",
        "lead_id",
        "created_at",
        "destination_to",
        "destination_through"


      ],

      include: [
        {
          model: Lead,
          as: "lead",
          attributes: [
            "id",
            "uuid",
            "lead_name",
            "industry",
            "phone_number",
            "country_code",
            "added_by"
          ],

          include: [
            {
              model: Staff,
              as: "creator",
              attributes: [
                "id",
                "uuid",
                "first_name",
                "last_name",
                "avatar"
              ],
              required: false
            }
          ],

          required: false
        }
      ],

      order: [
        ["id", "DESC"]
      ]
    });


    return {
      deliveryChallanList
    };
  }




  static async createPage(quotationId, quotationUuid) {
    const quotation = await Quotation.findOne({
      where: {
        id: quotationId,
        uuid: quotationUuid,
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
                "quotation_heading",
              ],
            },
            {
              model: Product,
              as: "product",
              attributes: [
                "id",
                "uuid",
                "product_name",
              ],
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
              attributes: [
                "id",
                "uuid",
                "color_name",
              ],
            },
          ],
        },
        {
          model: Lead,
          as: "lead",
          required: false,
          attributes: [
            "id",
            "uuid",
            "lead_name",
            "address",
            "country_code",
            "phone_number",
            "contact_person_name",
            "alternate_phone_number",
          ],
        },
      ],

      order: [
        [
          { model: QuotationItem, as: "items" },
          "quotation_item_heading_id",
          "ASC",
        ],
        [
          { model: QuotationItem, as: "items" },
          "product_id",
          "ASC",
        ],
        [
          { model: QuotationItem, as: "items" },
          "id",
          "ASC",
        ],
      ],
    });

    if (!quotation) {
      throw new ApiError(
        HTTP_STATUS.NOT_FOUND,
        "Quotation not found."
      );
    }

    if (!quotation.lead) {
      throw new ApiError(
        HTTP_STATUS.NOT_FOUND,
        "Lead not found."
      );
    }

    return {
      quotation,
      lead: quotation.lead,
    };
  }








  static async saveChallandata(data, staffId) {
    const transaction = await DeliveryChallan.sequelize.transaction();

    try {
      const items =
        typeof data.items === "string"
          ? JSON.parse(data.items)
          : data.items;

      if (!Array.isArray(items) || items.length === 0) {
        throw new Error("At least one delivery challan item is required.");
      }

      const challanNo = await DocumentNumberUtil.generate({
        model: DeliveryChallan,
        fieldName: "challan_no",
        prefix: "DH",
        transaction,
      });

      const deliveryChallan = await DeliveryChallan.create(
        {
          lead_id: data.lead_id ? Number(data.lead_id) : null,
          quotation_id: Number(data.quotation_id),
          staff_id: Number(staffId),
          challan_no: challanNo,
          po_no: data.po_no?.trim() || null,
          vehicle_no: data.vehicle_no?.trim() || null,
          challan_date: data.challan_date || new Date(),
          destination_through: data.destination_through?.trim() || null,
          destination_to: data.destination_to?.trim() || null,
          total_amount: 0,
          gst_total_amount: 0,
          grand_total_amount: 0,
        },
        { transaction }
      );

      /*
       * IMPORTANT:
       * Get the calculation already saved in quotation_item.
       */
      const quotationItemIds = items.map((item) =>
        Number(item.quotation_item_id)
      );

      const quotationItems = await QuotationItem.findAll({
        where: {
          id: quotationItemIds,
        },
        transaction,
      });

      const quotationItemMap = {};

      for (const quotationItem of quotationItems) {
        quotationItemMap[quotationItem.id] = quotationItem;
      }

      const challanItems = items.map((item) => {
        const quotationItemId = Number(item.quotation_item_id);

        const quotationItem = quotationItemMap[quotationItemId];

        if (!quotationItem) {
          throw new Error(
            `Quotation item ${quotationItemId} not found.`
          );
        }

        /*
         * Use the calculation already saved in quotation.
         */
        const qty = Number(item.qty || 0);
        const rate = Number(quotationItem.rate || item.rate || 0);

        const weight =
          quotationItem.weight !== null &&
            quotationItem.weight !== undefined
            ? Number(quotationItem.weight)
            : null;

        const rmtQty =
          quotationItem.rmt_qty !== null &&
            quotationItem.rmt_qty !== undefined
            ? Number(quotationItem.rmt_qty)
            : null;

        /*
         * DO NOT calculate:
         *
         * qty * rate
         *
         * because quotation calculation may be:
         * - RMT
         * - weight based
         * - rule based
         * - other calculation formula
         *
         * The quotation already contains the final calculated amount.
         */
        const amount = Number(quotationItem.amount || 0);

        return {
          delivery_challan_id: deliveryChallan.id,

          quotation_item_id: quotationItemId,

          quotation_item_heading_id: Number(
            quotationItem.quotation_item_heading_id
          ),

          quotation_item_des:
            quotationItem.quotation_item_des?.trim() || null,

          quotation_item_unit:
            quotationItem.quotation_item_unit?.trim() || null,

          product_id: Number(quotationItem.product_id),

          color_id:
            quotationItem.color_id
              ? Number(quotationItem.color_id)
              : null,

          thickness_id:
            quotationItem.thickness_id
              ? Number(quotationItem.thickness_id)
              : null,

          uom_id: Number(quotationItem.uom_id),

          length: Number(quotationItem.length || 0),

          width: Number(quotationItem.width || 0),

          qty,

          weight,

          rmt_qty: rmtQty,

          rate,

          amount,
        };
      });

      const calculation =
        await DeliveryChallanCalculationService.finalizeDeliveryChallan(
          deliveryChallan,
          challanItems,
          transaction
        );

      await transaction.commit();

      return {
        id: deliveryChallan.id,
        uuid: deliveryChallan.uuid,
        challan_no: deliveryChallan.challan_no,
        summary: calculation,
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }





  static async viewDeliveryChallan({ id, uuid }) {
    const deliveryChallan = await DeliveryChallan.findOne({
      where: {
        id,
        uuid,
      },
      include: [
        {
          model: DeliveryChallanItem,
          as: "items",
          required: false,
          include: [
            {
              model: QuotationItemHeading,
              as: "quotationItemHeading",
              attributes: [
                "id",
                "uuid",
                "quotation_heading",
              ],
            },
            {
              model: Product,
              as: "product",
              attributes: [
                "id",
                "uuid",
                "product_name",
              ],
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
              attributes: [
                "id",
                "uuid",
                "color_name",
              ],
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
          { model: DeliveryChallanItem, as: "items" },
          "quotation_item_heading_id",
          "ASC",
        ],
        [
          { model: DeliveryChallanItem, as: "items" },
          "product_id",
          "ASC",
        ],
        [
          { model: DeliveryChallanItem, as: "items" },
          "id",
          "ASC",
        ],
      ],
    });

    if (!deliveryChallan) {
      throw new ApiError(
        HTTP_STATUS.NOT_FOUND,
        "Delivery Challan not found."
      );
    }

    return {
      deliveryChallan,
    };
  }















}

module.exports = DeliveryChallanService;