const { Product, QuotationItemHeading, LeadsProject, Department, ProductThickness, ProductUom, UomList, Formula, ProductFormulaMapping, Uom, ProductCalculationRule, Thickness, ProductColor, Lead, QuotationItem, sequelize, Quotation, Staff } = require("../../models");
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


  static async getQuotationForEdit({ id, uuid }) {

    const quotation = await Quotation.findOne({
      where: {
        id,
        uuid,
      },
    });

    if (!quotation) {
      return null;
    }

    const leadinfo = await Lead.findOne({
      where: {
        id: quotation.lead_id,
      },
    });

    const getleadProject = await LeadsProject.findAll({
      attributes: [
        "id",
        "project_name",
        "uuid",
        "lead_id",
      ],
      where: {
        lead_id: quotation.lead_id,
      },
      order: [["project_name", "ASC"]],
    });

    const quotationItemHeading =
      await QuotationItemHeading.findAll({
        attributes: [
          "id",
          "quotation_heading",
        ],
        where: {
          status: true,
        },
        order: [
          ["quotation_heading", "ASC"],
        ],
      });

    const quotationItems = await QuotationItem.findAll({
      where: {
        quotation_id: quotation.id,
      },
      include: [
        {
          model: QuotationItemHeading,
          as: "quotationItemHeading",
          attributes: [
            "id",
            "quotation_heading",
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
        {
          model: Thickness,
          as: "thickness",
          attributes: [
            "id",
            "value",
          ],
        },
        {
          model: UomList,
          as: "uom",
        },
      ],
      order: [["id", "ASC"]],
    });

    const products = await Product.findAll({
      attributes: [
        "id",
        "product_name",
      ],
      where: {
        status: true,
      },
      order: [
        ["product_name", "ASC"],
      ],
    });

    const productColors = await ProductColor.findAll({
      attributes: [
        "id",
        "color_name",
      ],
      order: [
        ["color_name", "ASC"],
      ],
    });

    const productUom = await ProductUom.findAll({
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
    });

    const thicknesses = await ProductThickness.findAll({
      attributes: [
        "product_id",
        "thickness_id",
      ],
      include: [
        {
          model: Thickness,
          as: "thickness",
          attributes: [
            "id",
            "value",
          ],
        },
      ],
      order: [
        [
          {
            model: Thickness,
            as: "thickness",
          },
          "value",
          "ASC",
        ],
      ],
    });

    const calculationRules =
      await ProductCalculationRule.findAll({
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
            attributes: [
              "formula_role",
            ],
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
      });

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

      rule.formulaMappings?.forEach((map) => {

        const role = map.formula_role
          ?.trim()
          .toUpperCase();

        const formulaCode =
          map.formula?.formula_code;

        if (role && formulaCode) {
          ruleMap[productId][uomId][thicknessId]
            .formulas[role] = formulaCode;
        }
      });
    });

    return {
      quotation,
      leadinfo,
      getleadProject,
      quotationItemHeading,
      quotationItems,
      products,
      productColors,
      productUom,
      thicknesses,
      ruleMap,
    };
  }







  static async updateQuotation(payload, staffId) {
    const transaction = await sequelize.transaction();

    try {
      const quotation = await Quotation.findOne({
        where: {
          id: payload.id,
          uuid: payload.uuid,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!quotation) {
        throw new Error("Quotation not found.");
      }

      const ruleMap = await RuleService.getNestedRuleMap();

      const productIds = [
        ...new Set(
          (payload.product_id || [])
            .map(id => Number(id))
            .filter(Boolean)
        ),
      ];

      const thicknessIds = [
        ...new Set(
          (payload.thickness_id || [])
            .map(id => Number(id))
            .filter(Boolean)
        ),
      ];

      const existingItemIds = [
        ...new Set(
          (payload.quotation_item_id || [])
            .map(id => Number(id))
            .filter(Boolean)
        ),
      ];

      const thicknesses = thicknessIds.length
        ? await Thickness.findAll({
          where: {
            id: thicknessIds,
          },
          transaction,
        })
        : [];

      const thicknessMap = {};

      for (const item of thicknesses) {
        thicknessMap[item.id] = Number(item.value);
      }

      const existingItems = existingItemIds.length
        ? await QuotationItem.findAll({
          where: {
            id: existingItemIds,
            quotation_id: quotation.id,
          },
          transaction,
        })
        : [];

      const existingItemMap = {};

      for (const item of existingItems) {
        existingItemMap[item.id] = item;
      }

      const deleteIds = [
        ...new Set(
          (payload.delete_quotation_item_id || [])
            .map(id => Number(id))
            .filter(Boolean)
        ),
      ];

      if (deleteIds.length) {
        const deleteItems = await QuotationItem.findAll({
          where: {
            id: deleteIds,
            quotation_id: quotation.id,
          },
          transaction,
        });

        if (deleteItems.length !== deleteIds.length) {
          throw new Error("One or more quotation items to delete were not found.");
        }

        await QuotationItem.destroy({
          where: {
            id: deleteIds,
            quotation_id: quotation.id,
          },
          transaction,
        });
      }

      const rows = payload.product_id?.length || 0;

      for (let i = 0; i < rows; i++) {
        const rawItemId = payload.quotation_item_id?.[i];
        const quotationItemId = rawItemId
          ? Number(rawItemId)
          : null;

        const productId = Number(payload.product_id?.[i]);
        const uomId = Number(payload.uom_id?.[i]);
        const thicknessId = Number(payload.thickness_id?.[i]);

        if (!productId) {
          throw new Error(`Product is missing for row ${i + 1}.`);
        }

        if (!uomId) {
          throw new Error(`UOM is missing for row ${i + 1}.`);
        }

        if (!thicknessId) {
          throw new Error(`Thickness is missing for row ${i + 1}.`);
        }

        if (quotationItemId && deleteIds.includes(quotationItemId)) {
          throw new Error(
            `Quotation item ${quotationItemId} is marked for deletion and cannot be updated.`
          );
        }

        const productUom = await ProductUom.findOne({
          where: {
            product_id: productId,
            uom_list_id: uomId,
          },
          attributes: ["input_type"],
          transaction,
        });

        if (!productUom) {
          throw new Error(
            `Invalid UOM ${uomId} for product ${productId} on row ${i + 1}.`
          );
        }

        const thicknessValue = thicknessMap[thicknessId] || 0;

        const rule =
          ruleMap?.[productId]?.[uomId]?.[thicknessId] || null;

        const input = {
          LENGTH: Number(payload.length?.[i] || 0),
          WIDTH: Number(payload.width?.[i] || 0),
          QTY: Number(payload.qty?.[i] || 0),
          RATE: Number(payload.rate?.[i] || 0),
          THICKNESS: thicknessValue,
          QuotationItemDes:
            payload.quotation_item_des?.[i]?.trim() || null,
        };

        let result;

        if (productUom.input_type === "QUANTITY") {
          const rmtQty =
            input.LENGTH * input.QTY;

          const amount =
            rmtQty * input.RATE;

          result = {
            weight: null,
            rmt_qty: rmtQty,
            amount,
          };
        } else {
          result = QuotationEngineService.calculate(
            rule,
            input
          );
        }

        const quotationItemHeadingId = Number(
          payload.quotation_item_heading_id?.[i]
        );

        const quotationItemUnit =
          payload.quotation_item_unit?.[i] || null;

        const itemData = {
          quotation_item_heading_id:
            quotationItemHeadingId || null,

          quotation_item_unit:
            quotationItemUnit,

          product_id:
            productId,

          uom_id:
            uomId,

          thickness_id:
            thicknessId,

          color_id:
            payload.color_id?.[i]
              ? Number(payload.color_id[i])
              : null,

          length:
            input.LENGTH,

          width:
            input.WIDTH,

          qty:
            input.QTY,

          rate:
            input.RATE,

          quotation_item_des:
            input.QuotationItemDes,

          weight:
            result.weight ?? null,

          rmt_qty:
            result.rmt_qty ?? null,

          amount:
            result.amount ?? null,

          product_calculation_rule_id:
            rule?.rule_id || null,
        };

        if (quotationItemId) {
          const quotationItem =
            existingItemMap[quotationItemId];

          if (!quotationItem) {
            throw new Error(
              `Quotation item ${quotationItemId} does not belong to quotation ${quotation.id}.`
            );
          }

          await quotationItem.update(
            itemData,
            {
              transaction,
            }
          );
        } else {
          await QuotationItem.create(
            {
              quotation_id:
                quotation.id,

              ...itemData,
            },
            {
              transaction,
            }
          );
        }
      }

      if (staffId) {
        await quotation.update(
          {
            updated_by: staffId,
          },
          {
            transaction,
          }
        );
      }

      await transaction.commit();

      return quotation;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }




















  static async getQuotationList(getloginuserid, getloginuserRole) {
    const roles = Array.isArray(getloginuserRole)
      ? getloginuserRole
      : [getloginuserRole];

    const isSuperAdmin = roles.includes("SUPER_ADMIN");
    const isAccountant = roles.includes("ACCOUNTANT");

    const where = {};

    if (!isSuperAdmin && !isAccountant) {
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
      getleadProject,
      quotationItemHeading,
      products,
      productColors,
      productUom,
      thicknesses,
      leadinfo,
      calculationRules,
    ] = await Promise.all([

      LeadsProject.findAll({
        attributes: [
          "id",
          "project_name",
          "uuid",
          "lead_id",
        ],
        where: {
          lead_id: leadId,
        },
        order: [["project_name", "ASC"]],
      }),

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
        order: [
          ["id", "ASC"],
          ["color_name", "ASC"],
        ],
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
      getleadProject,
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


    const quotation =
      await QuotationRepository.createQuotation(payload, staffId);


    const ruleMap =
      await RuleService.getNestedRuleMap();

    const items = [];

    const rows = payload.product_id?.length || 0;

    const thicknessIds = [
      ...new Set(
        (payload.thickness_id || []).map(id => Number(id))
      ),
    ];

    const thicknesses = await Thickness.findAll({
      where: {
        id: thicknessIds,
      },
    });

    const thicknessMap = {};

    for (const item of thicknesses) {
      thicknessMap[item.id] = Number(item.value);
    }

    for (let i = 0; i < rows; i++) {
      const productId = Number(payload.product_id[i]);
      const uomId = Number(payload.uom_id[i]);
      const thicknessId = Number(payload.thickness_id[i]);

      const productUom = await ProductUom.findOne({
        where: {
          product_id: productId,
          uom_list_id: uomId,
        },
        attributes: ["input_type"],
      });

      const thicknessValue = thicknessMap[thicknessId] || 0;

      const rule =
        ruleMap?.[productId]?.[uomId]?.[thicknessId] || null;

      const input = {
        LENGTH: Number(payload.length?.[i] || 0),
        WIDTH: Number(payload.width?.[i] || 0),
        QTY: Number(payload.qty?.[i] || 0),
        RATE: Number(payload.rate?.[i] || 0),
        THICKNESS: thicknessValue,
        QuotationItemDes:
          payload.quotation_item_des?.[i]?.trim() || null,
      };

      let result;


      if (productUom?.input_type === "QUANTITY") {
        const rmtQty = input.LENGTH * input.QTY;
        const amount = rmtQty * input.RATE;

        result = {
          weight: null,
          rmt_qty: rmtQty,
          amount: amount,
        };
      } else {
        result =
          QuotationEngineService.calculate(rule, input);
      }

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
        color_id:
          payload.color_id?.[i] || null,
        length: input.LENGTH,
        quotation_item_des:
          input.QuotationItemDes,
        width: input.WIDTH,

        qty: input.QTY,

        rate: input.RATE,

        weight: result.weight,

        rmt_qty: result.rmt_qty || null,

        amount: result.amount,

        product_calculation_rule_id:
          rule?.rule_id || null,
      });
    }

    return await QuotationRepository.finalizeQuotation(
      quotation,
      items
    );
  }














  static async getQuotationByIdAndUuid(quotationId, uuid) {
    const quotation = await Quotation.findOne({
      where: {
        id: quotationId,
        uuid,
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
        },
        {
          model: Staff,
          as: "creator",
          required: false,
          attributes: ["id", "first_name", "last_name"],
        },
        {
          model: LeadsProject,
          as: "project",
          required: false,
          attributes: [
            "id",
            "uuid",
            "project_name",
            "lead_id",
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








  static async getQuotationByIdPdf(quotationId, uuid) {
    const quotation = await Quotation.findOne({
      where: {
        id: quotationId,
        uuid,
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
        },
        {
          model: Staff,
          as: "creator",
          required: false,
          attributes: ["id", "first_name", "last_name"],
        },
        {
          model: LeadsProject,
          as: "project",
          required: false,
          attributes: [
            "id",
            "uuid",
            "project_name",
            "lead_id",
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
        "Quotation not found"
      );
    }

    return quotation;
  }









}
module.exports = QuotationService;
