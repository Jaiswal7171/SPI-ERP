const {
  Product,
  QuotationItemHeading,
  UomList,
  Formula,
  ProductCalculationRule,
  Thickness,
  ProductColor,
  ProductUom,
  ProductThickness,
} = require("../../models");
const { Op } = require("sequelize");
class ConfigurationService {



  static async getConfigurationPageData() {
    const [
      products,
      thicknesses,
      formulas,
      productCalculationRules,
      productColors,
      quotationItemHeadings,
      uomList,
    ] = await Promise.all([


      Product.findAll({
        where: {
          status: true,
        },
        order: [["id", "DESC"]],

      }),

      Thickness.findAll({
        order: [["id", "DESC"]],

      }),

      Formula.findAll({
        order: [["id", "DESC"]],

      }),

      ProductCalculationRule.findAll({
        order: [["id", "DESC"]],

      }),

      ProductColor.findAll({
        order: [["id", "DESC"]],

      }),

      QuotationItemHeading.findAll({
        order: [["id", "DESC"]],
      }),

      UomList.findAll({
        order: [["id", "DESC"]],

      }),
    ]);

    return {
      title: "Configuration",
      products,
      thicknesses,
      formulas,
      productCalculationRules,
      productColors,
      quotationItemHeadings,
      uomList,
    };
  }



  static async getFormulaPageData() {


    const [productThickness, productUom] = await Promise.all([
      ProductThickness.findAll({
        attributes: [
          "id",
          "product_id",
          "thickness_id",
          "created_at",
        ],
        include: [
          {
            association: "product",
            attributes: [
              "id",
              "product_name",
            ],
          },
          {
            association: "thickness",
            attributes: [
              "id",
              "value",
            ],
          },
        ],
        order: [
          [{ association: "product" }, "product_name", "ASC"],
          [{ association: "thickness" }, "value", "ASC"],
        ],
      }),

      ProductUom.findAll({
        attributes: [
          "id",
          "product_id",
        ],
        include: [
          {
            association: "uom",
            attributes: [
              "id",
              "name",
            ],
          },
        ],
      }),
    ]);

    const productMap = new Map();

    for (const item of productThickness) {
      const productId = item.product_id;

      if (!productMap.has(productId)) {
        productMap.set(productId, {
          id: productId,
          product_name: item.product.product_name,
          created_at: item.created_at,
          thicknesses: [],
          uoms: [],
        });
      }

      productMap.get(productId).thicknesses.push(item.thickness.value);
    }

    for (const item of productUom) {
      const product = productMap.get(item.product_id);

      if (!product) continue;

      if (!product.uoms.includes(item.uom.name)) {
        product.uoms.push(item.uom.name);
      }
    }

    return {
      title: "Configuration",
      products: [...productMap.values()],
    };
  }







  static async checkUnique(model, field, value, id = null) {

    const where = {
      [field]: value.trim(),
    };

    if (id) {
      where.id = {
        [Op.ne]: id,
      };
    }

    const record = await model.findOne({
      where,
    });

    return !!record;
  }





  // ========================================================================================== quotationheading ==================================================================================================================


  static async saveQuotationItemHeading(data) {
    return await QuotationItemHeading.create({
      quotation_heading: data.quotation_heading
        ? data.quotation_heading.trim().toUpperCase()
        : null,

      hsn_sac_code: data.hsn_sac_code
        ? data.hsn_sac_code.trim().toUpperCase()
        : null,
    });
  }





  static async getQuotationHeadingById(id) {

    const heading = await QuotationItemHeading.findByPk(id);

    if (!heading) {
      throw new ApiError(404, "Quotation heading not found.");
    }

    return heading;
  }

  static async updateQuotationHeading(id, payload) {
    const heading = await QuotationItemHeading.findByPk(id);

    if (!heading) {
      throw new ApiError(404, "Quotation heading not found.");
    }

    await heading.update({
      quotation_heading: payload.quotation_heading
        ? payload.quotation_heading.trim().toUpperCase()
        : null,

      hsn_sac_code: payload.hsn_sac_code
        ? payload.hsn_sac_code.trim().toUpperCase()
        : null,
    });

    return heading;
  }


  // ========================================================================================== Save Product ==================================================================================================================


  static async saveProduct(data) {
    return await Product.create({
      product_name: data.product_name?.toUpperCase(),
      hsn_sac_code: data.hsn_sac_code?.toUpperCase(),
    });
  }


  static async getProductById(id) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new ApiError(404, "Product not found.");
    }
    return product;

  }


  static async updateProduct(id, payload) {
    const product = await Product.findByPk(id);

    if (!product) {
      throw new ApiError(404, "Product not found.");
    }

    await product.update({
      product_name: payload.product_name?.toUpperCase(),
      product_name: payload.product_name?.toUpperCase(),
      product_stock_name: payload.product_stock_name?.toUpperCase(),
    });

    return product;
  }




  // ========================================================================================== Save Uom ==================================================================================================================




  static async saveUom(data) {
    const name = data.name.trim();
    const code = data.code.trim().toUpperCase();

    const exists = await UomList.findOne({
      where: {
        [Op.or]: [
          { name },
          { code }
        ]
      }
    });

    if (exists) {
      throw new ApiError(400, "UOM Code or UOM Name already exists.");
    }

    return await UomList.create({
      name,
      code,
    });
  }


  // ========================================================================================== Save Thickenss ==================================================================================================================



  static async saveThickness(data) {
    return await Thickness.create({
      value: data.value.trim(),
    });
  }


  // ========================================================================================== Save Product colour  ==================================================================================================================


  static async saveProductColor(data) {
    return await ProductColor.create({
      color_name: data.color_name
        ? data.color_name.trim().toUpperCase()
        : null,
    });
  }





}

module.exports = ConfigurationService;