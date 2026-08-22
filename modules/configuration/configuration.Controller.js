const ConfigurationService = require("./configuration.Service");
const ApiResponse = require("../../utils/ApiResponse");
const asyncHandler = require("../../utils/AsyncHandler");
const HTTP_STATUS = require("../../constants/httpStatus");
const {
  Product,
  QuotationItemHeading,
  UomList,
  Formula,
  ProductCalculationRule,
  Thickness,
  ProductColor,
} = require("../../models");

class ConfigurationController {

  static checkUnique = asyncHandler(async (req, res) => {
    const { type, value, id } = req.body;

    const models = {
      quotation_heading: {
        model: QuotationItemHeading,
        field: "quotation_heading",
      },
      product_color: {
        model: ProductColor,
        field: "color_name",
      },
      thickness: {
        model: Thickness,
        field: "value",
      },
      formula: {
        model: Formula,
        field: "formula_name",
      },
      uom_name: {
        model: UomList,
        field: "name",
      },

      uom_code: {
        model: UomList,
        field: "code",
      },
      product_name: {
        model: Product,
        field: "product_name",
      },
      hsn_sac_code: {
        model: Product,
        field: "hsn_sac_code",
      },
    };

    if (!models[type]) {
      return res.status(400).json({
        message: "Invalid type",
      });
    }

    const exists = await ConfigurationService.checkUnique(
      models[type].model,
      models[type].field,
      value,
      id,
    );

    return res.json({ exists });
  });



  static configurationPage = asyncHandler(async (req, res) => {
    const pageData = await ConfigurationService.getConfigurationPageData();
    return res.render("configuration/configuration-view.ejs", pageData);
  });




  static formulapage = asyncHandler(async (req, res) => {
    const pageData = await ConfigurationService.getFormulaPageData();
    return res.render("configuration/formulaPage-view.ejs", pageData);
  });







  // ========================================================================================== Product ==================================================================================================================




  static saveProduct = asyncHandler(async (req, res) => {
    await ConfigurationService.saveProduct(req.body);
    return res.redirect("/configuration");
  });

  static async getProductById(req, res, next) {
    try {
      const { id } = req.params;
      const product = await ConfigurationService.getProductById(id);
      return res.json({
        success: true,
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateProduct(req, res, next) {
    try {
      const { id } = req.params;

      await ConfigurationService.updateProduct(id, req.body);

      return res.redirect("/configuration");
    } catch (error) {
      next(error);
    }
  }




  // ================================================================================= Quotation Heading =================================================================






  static quotationheading = asyncHandler(async (req, res) => {
    console.log("Quotation Body:", req.body);

    await ConfigurationService.saveQuotationItemHeading(req.body);

    return res.redirect("/configuration");
  });


  static async getQuotationHeadingById(req, res, next) {
    try {
      const heading = await ConfigurationService.getQuotationHeadingById(
        req.params.id,
      );

      return res.json({
        success: true,
        data: heading,
      });
    } catch (error) {
      next(error);
    }
  }

  static updateQuotationHeading = asyncHandler(async (req, res) => {
    const { id } = req.params;

    await ConfigurationService.updateQuotationHeading(id, req.body);

    return res.redirect("/configuration");
  });







  // ================================================================================= Uom and thickness  =================================================================




  static saveUom = asyncHandler(async (req, res) => {
    await ConfigurationService.saveUom(req.body);
    return res.redirect("/configuration");
  });

  static saveThickness = asyncHandler(async (req, res) => {
    await ConfigurationService.saveThickness(req.body);
    return res.redirect("/configuration");
  });

  static saveProductColor = asyncHandler(async (req, res) => {
    await ConfigurationService.saveProductColor(req.body);
    return res.redirect("/configuration");
  });
}

module.exports = ConfigurationController;
