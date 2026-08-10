const {
  Product,
  QuotationItemHeading,
  UomList,
  Formula,
  ProductCalculationRule,
  Thickness,
  ProductColor,
} = require("../../../models");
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

  static async quotationheading(data) {
    return await QuotationItemHeading.create({
      quotation_heading: data.quotation_heading,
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
      quotation_heading: payload.quotation_heading.trim(),
    });

    return heading;

  }


  static async saveProduct(data) {
    return await Product.create({
      product_name: data.product_name,
      hsn_sac_code: data.hsn_sac_code,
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
      product_name: payload.product_name.trim(),
      hsn_sac_code: payload.hsn_sac_code,
    });

    return product;
  }





  static async saveUom(data) {
    return await UomList.create({
      name: data.name,
      code: data.code,
    });
  }

  static async saveThickness(data) {
    return await Thickness.create({
      value: data.value,
    });
  }

  static async saveProductColor(data) {
    return await ProductColor.create({
      color_name: data.color_name,
    });
  }



  static async saveQuotationItemHeading(data) {
    return await QuotationItemHeading.create(data);
  }

  static async saveFormula(data) {
    return await Formula.create(data);
  }

  static async saveProductCalculationRule(data) {
    return await ProductCalculationRule.create(data);
  }
}

module.exports = ConfigurationService;