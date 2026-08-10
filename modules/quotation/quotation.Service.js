const { Product, QuotationItemHeading, Department, ProductThickness, ProductUom, UomList, Formula, ProductFormulaMapping, Uom, ProductCalculationRule, Thickness, ProductColor, Lead, QuotationItem, sequelize, Quotation, Staff } = require("../../models");
const Money = require("../../utils/moneycalculation");
const { Op } = require("sequelize");
const DocumentNumberUtil = require("../../utils/document-number.util");
const ApiError = require("../../utils/ApiError");
const HTTP_STATUS = require("../../constants/httpStatus");

const RuleService = require("./rule.service");
const QuotationEngine = require("./quotation-engine.service");
const QuotationRepository = require("./quotation.repository");
const QuotationCalculationService = require("./quotationCalculation.service");
const QuotationEngineService = require("./quotation-engine.service");


class QuotationService {





  static async editQuotationPage(quotationId, uuid) {

    const [
      quotationItemHeading,
      products,
      productColors,
      productUom,
      thicknesses,
      calculationRules,
    ] = await Promise.all([

      QuotationItemHeading.findAll({
        attributes: ["id", "quotation_heading"],
        where: {
          status: true,
        },
        order: [["quotation_heading", "ASC"]],
      }),

      Product.findAll({
        attributes: [
          "id",
          "product_name",
        ],
        where: {
          status: true,
        },
        order: [["product_name", "ASC"]],
      }),

      ProductColor.findAll({
        attributes: ["id", "color_name"],
        order: [["color_name", "ASC"]],
      }),

      ProductUom.findAll({
        include: [
          {
            model: Product,
            as: "product",
          },
          {
            model: UomList,
            as: "uom",
          },
        ],
      }),

      ProductThickness.findAll({
        attributes: ["product_id", "thickness_id"],
        include: [
          {
            model: Thickness,
            as: "thickness",
            attributes: ["id", "value"],
          },
        ],
        order: [
          [
            { model: Thickness, as: "thickness" },
            "value",
            "ASC",
          ],
        ],
      }),

      ProductCalculationRule.findAll({
        attributes: [
          "id",
          "product_id",
          "uom_id",
          "thickness_id",
          "constant_value",
          "formula_type",
        ],
        include: [
          {
            model: ProductFormulaMapping,
            as: "formulaMappings",
            attributes: ["formula_role"],
            include: [
              {
                model: Formula,
                as: "formula",
                attributes: [
                  "id",
                  "formula_code",
                  "formula_name",
                ],
              },
            ],
          },
        ],
      }),

    ]);

    // -----------------------------
    // Build Rule Map
    // -----------------------------

    const ruleMap = {};

    calculationRules.forEach((rule) => {

      const productId = rule.product_id || 0;
      const uomId = rule.uom_id || 0;
      const thicknessId = rule.thickness_id || 0;

      ruleMap[productId] ??= {};
      ruleMap[productId][uomId] ??= {};

      ruleMap[productId][uomId][thicknessId] = {
        rule_id: rule.id,
        constant_value: rule.constant_value,
        formula_type: rule.formula_type,
        formulas: {},
      };

      const targetRule = ruleMap[productId][uomId][thicknessId];

      rule.formulaMappings?.forEach((map) => {

        const role = map.formula_role?.trim().toUpperCase();
        const formulaCode = map.formula?.formula_code;

        if (role && formulaCode) {
          targetRule.formulas[role] = formulaCode;
        }

      });

    });

    // -----------------------------
    // Fetch Quotation
    // -----------------------------
    const quotationForEdit = await Quotation.findOne({
      where: {
        id: quotationId,
        uuid,
      },
      include: [
        {
          model: Lead,
          as: "lead",
        },
        {
          model: QuotationItem,
          as: "items",
        },
      ],
      order: [
        [{ model: QuotationItem, as: "items" }, "id", "ASC"],
      ],
    });

    if (!quotationForEdit) {
      throw new Error("Quotation not found.");
    }

    const quotation = quotationForEdit.get({ plain: true });

    const groupedQuotationItems = {};

    quotation.items.forEach(item => {
      const headingId = item.quotation_item_heading_id;

      if (!groupedQuotationItems[headingId]) {
        groupedQuotationItems[headingId] = [];
      }

      groupedQuotationItems[headingId].push(item);
    });
    return {
      quotationForEdit: quotation,
      groupedQuotationItems,
      quotationItemHeading,
      products,
      productColors,
      productUom,
      thicknesses,
      ruleMap,
    };

  }















  static async getQuotationByIdPdf(quotationId, uuid) {

    const quotation = await Quotation.findOne({
      where: {
        id: quotationId,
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
                "uuid",
                "quotation_heading"
              ]
            },
            {
              model: Product,
              as: "product",
              attributes: [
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

    if (!quotation) {
      throw new ApiError(
        HTTP_STATUS.NOT_FOUND,
        "Quotation not found"
      );
    }

    return quotation;
  }










  static async getQuotationList(getloginuserid, getloginuserRole) {
    const roles = Array.isArray(getloginuserRole)
      ? getloginuserRole
      : [getloginuserRole];

    const isSuperAdmin = roles.includes("SUPER_ADMIN");

    const where = {};

    if (!isSuperAdmin) {
      if (!getloginuserid) {
        throw new Error("Invalid login user.");
      }

      where.added_by = getloginuserid;
    }

    const quotations = await Quotation.findAll({
      where,
      attributes: [
        "id",
        "uuid",
        "quotation_no",
        "quotation_date",
        "is_approved",
        "grand_total_amount",
        "lead_id",
        "created_at",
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
          ],
          required: false,
        },
        {
          model: Staff,
          as: "creator",
          attributes: [
            "id",
            "uuid",
            "first_name",
            "last_name",
            "avatar",
            "department_id",
          ],
          required: false,
          include: [
            {
              model: Department,
              as: "department",
              attributes: ["id", "department_name"],
              required: false,
            },
          ],
        },
      ],
      order: [["id", "DESC"]],
    });

    return quotations;
  }





  static async createQuotationPage(leadId, leadUuid) {
    const [
      quotationItemHeading,
      products,
      productColors,
      productUom,
      thicknesses,
      leadinfo,
      calculationRules,
    ] = await Promise.all([

      QuotationItemHeading.findAll({
        attributes: ["id", "quotation_heading"],
        where: {
          status: true,
        },
        order: [["quotation_heading", "ASC"]],
      }),

      Product.findAll({
        attributes: [
          "id",
          "product_name",
        ],
        where: {
          status: true,
        },
        order: [["product_name", "ASC"]],
      }),



      ProductColor.findAll({
        attributes: ["id", "color_name"],
        order: [["color_name", "ASC"]],
      }),

      ProductUom.findAll({
        include: [
          {
            model: Product,
            as: "product",
          },
          {
            model: UomList,
            as: "uom",
          },
        ],


      }),

      ProductThickness.findAll({
        attributes: ["product_id", "thickness_id"],
        include: [
          {
            model: Thickness,
            as: "thickness",
            attributes: ["id", "value"],
          },
        ],
        order: [
          [
            { model: Thickness, as: "thickness" },
            "value",
            "ASC"
          ]
        ]
      }),

      Lead.findOne({
        where: {
          id: leadId,
          uuid: leadUuid,
        },
      }),


      ProductCalculationRule.findAll({
        attributes: [
          "id",
          "product_id",
          "uom_id",
          "thickness_id",
          "constant_value",
          "formula_type",

        ],
        include: [
          {
            model: ProductFormulaMapping,
            as: "formulaMappings",
            attributes: ["formula_role"],
            include: [
              {
                model: Formula,
                as: "formula",
                attributes: ["id", "formula_code", "formula_name"],
              },
            ],
          },
        ],
      }),
    ]);

    const ruleMap = {};

    calculationRules.forEach((rule) => {

      const productId = rule.product_id || 0;
      const uomId = rule.uom_id || 0;
      const thicknessId = rule.thickness_id || 0;

      ruleMap[productId] ??= {};
      ruleMap[productId][uomId] ??= {};
      ruleMap[productId][uomId][thicknessId] = {
        rule_id: rule.id,
        constant_value: rule.constant_value,
        formula_type: rule.formula_type,
        formulas: {}
      };

      const targetRule =
        ruleMap[productId][uomId][thicknessId];

      rule.formulaMappings?.forEach((map) => {
        const role = map.formula_role?.trim().toUpperCase();
        const formulaCode = map.formula?.formula_code;

        if (role && formulaCode) {
          targetRule.formulas[role] = formulaCode;
        }
      });
    });

    return {
      quotationItemHeading,
      products,
      productColors,
      productUom,
      thicknesses,
      leadinfo,
      ruleMap,
    };
  }







  static async saveQuotation(payload, staffId) {

    let displayName = "";

    if (payload.display_name_type === "company") {
      displayName = payload.lead_name?.trim();
    } else {
      displayName = payload.contact_person_name?.trim();
    }

    if (!displayName) {
      throw new Error("Display name is required.");
    }

    payload.display_name = displayName;

    const quotation =
      await QuotationRepository.createQuotation(payload, staffId);

    await Lead.update(
      {
        gst_no: payload.gst_no,
      },
      {
        where: {
          id: payload.lead_id,
        },
      }
    );

    const ruleMap =
      await RuleService.getNestedRuleMap();

    const items = [];

    const rows = payload.product_id?.length || 0;

    const thicknessIds = [
      ...new Set(
        (payload.thickness_id || []).map(id => Number(id))
      )
    ];

    const thicknesses = await Thickness.findAll({
      where: {
        id: thicknessIds
      }
    });

    const thicknessMap = {};

    for (const item of thicknesses) {
      thicknessMap[item.id] = Number(item.value);
    }

    for (let i = 0; i < rows; i++) {

      const productId = Number(payload.product_id[i]);
      const uomId = Number(payload.uom_id[i]);
      const thicknessId = Number(payload.thickness_id[i]);

      const thicknessValue = thicknessMap[thicknessId] || 0;

      const rule =
        ruleMap?.[productId]?.[uomId]?.[thicknessId];

      if (!rule) {
        throw new Error(`Rule not found for row ${i + 1}`);
      }

      const input = {
        LENGTH: Number(payload.length?.[i] || 0),
        WIDTH: Number(payload.width?.[i] || 0),
        QTY: Number(payload.qty?.[i] || 0),
        RATE: Number(payload.rate?.[i] || 0),
        THICKNESS: thicknessValue,
        QuotationItemDes: payload.quotation_item_des?.[i]?.trim() || null,
      };

      const result =
        QuotationEngineService.calculate(rule, input);

      items.push({
        quotation_id: quotation.id,
        quotation_item_heading_id: Number(
          payload.quotation_item_heading_id[i]
        ),
        quotation_item_unit:
          payload.quotation_item_unit?.[i] || null,
        product_id: productId,
        uom_id: uomId,
        thickness_id: thicknessId,
        color_id: payload.color_id?.[i] || null,
        length: input.LENGTH,
        quotation_item_des: input.QuotationItemDes,
        width: input.WIDTH,
        qty: input.QTY,
        rate: input.RATE,
        weight: result.weight,
        amount: result.amount,
        product_calculation_rule_id: rule.rule_id
      });
    }

    return await QuotationRepository.finalizeQuotation(
      quotation,
      items
    );
  }









  static async getQuotationByIdAndUuid(quotationId, uuid) {


    const quotation = await Quotation.findOne({
      where: { id: quotationId, uuid },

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

    if (!quotation) {
      throw new ApiError(
        HTTP_STATUS.NOT_FOUND,
        "Quotation not found"
      );
    }

    return quotation;
  }







  static async pdfDownloadService(id, uuid) {

    const quotation = await this.getQuotationByIdAndUuid(id, uuid);

    return quotation;
  }



  static async toggleQuotationApproval(quotationId, uuid) {
    const quotation = await Quotation.findOne({
      where: {
        id: quotationId,
        uuid,
      },
    });

    if (!quotation) {
      throw new Error("Quotation not found");
    }

    await quotation.update({
      is_approved: !quotation.is_approved,
    });

    return quotation;
  }



}
module.exports = QuotationService;
