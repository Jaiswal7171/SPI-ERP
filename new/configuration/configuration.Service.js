const {
  Product,
  QuotationItemHeading,
  UomList,
  Formula,
  ProductCalculationRule,
  Thickness,
  ProductColor,
} = require("../../models");

class ConfigurationService {

  static async getConfigurationPageData() {
    const [
      products,
      thicknesses,
      formulas,
      productCalculationRules,
      productColors,
      quotationItemHeadings,
      uomList
    ] = await Promise.all([

      Product.findAll({
        where: {
          status: true, // Ensure your column name is actually 'status'
        },
        order: [["product_name", "ASC"]],
      }),



      Thickness.findAll({
        order: [["id", "ASC"]],
      }),

      Formula.findAll({
        order: [["id", "ASC"]],
      }),

      ProductCalculationRule.findAll({
        order: [["id", "ASC"]],
      }),

      ProductColor.findAll({
        order: [["id", "ASC"]],
      }),

      QuotationItemHeading.findAll({
        order: [["id", "ASC"]],
      }),

      UomList.findAll({
        order: [["id", "ASC"]],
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
      uomList
    };
  }
}

module.exports = ConfigurationService;