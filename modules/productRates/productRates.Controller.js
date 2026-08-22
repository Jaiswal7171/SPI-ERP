"use strict";

const ProductRateService = require("./productRates.service");

const { ProductRate, Product } = require("../../models");

class ProductRateController {
  // =====================================================
  // Get Product Rates for Sales Dashboard
  // =====================================================

  static async getProductRates(req, res) {
    try {
      const { productId } = req.params;

      // Validate product ID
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
        "Get Product Rates Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Unable to fetch product rates.",
      });
    }
  }

  // =====================================================
  // Product Rate List / View Page
  // =====================================================

  static async productratesview(req, res) {
    try {
      const data =
        await ProductRateService.getProductRatePage();

      return res.render(
        "productRates/productRate-list",
        {
          productRates: data.productRates,
          products: data.products,
        }
      );
    } catch (error) {
      console.error(
        "Product Rate List Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // Create Product Rate Page
  // =====================================================

  static async CreatePage(req, res) {
    try {
      const {
        productRates,
        products,
      } = await ProductRateService.getProductRatePage();

      return res.render(
        "productRates/productRates-add",
        {
          productRates,
          products,
        }
      );
    } catch (error) {
      console.error(
        "Product Rate Create Page Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // Save Product Rate
  // =====================================================

  static async saveeRates(req, res, next) {
    try {
      const {
        product_id,
        material_name,
        unit,
        rate,
        summary,
      } = req.body;

      // Validate required fields
      if (
        !product_id ||
        !material_name ||
        !unit ||
        rate === undefined ||
        rate === null ||
        rate === ""
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Product, material name, unit and rate are required.",
        });
      }

      // Check product exists
      const product = await Product.findByPk(product_id);

      if (!product) {
        throw new Error("Product not found");
      }

      // Create product rate
      await ProductRateService.create({
        product_id: product.id,
        material_name: material_name,
        unit: unit,
        rate: rate,
        summary: summary,
      });

      // Redirect after successful save
      return res.redirect("/productRates/view");
    } catch (error) {
      console.error(
        "Product Rate Save Error:",
        error
      );

      return next(error);
    }
  }

  // =====================================================
  // Update Product Rate
  // =====================================================

  static async update(req, res) {
    try {
      const { uuid } = req.params;

      if (!uuid) {
        return res.status(400).json({
          success: false,
          message: "Product rate UUID is required.",
        });
      }

      await ProductRateService.update(
        uuid,
        req.body
      );

      return res.status(200).json({
        success: true,
        message:
          "Product rate updated successfully",
      });
    } catch (error) {
      console.error(
        "Product Rate Update Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // =====================================================
  // Delete Product Rate
  // =====================================================

  static async delete(req, res) {
    try {
      const { uuid } = req.params;

      if (!uuid) {
        return res.status(400).json({
          success: false,
          message: "Product rate UUID is required.",
        });
      }

      await ProductRateService.delete(uuid);

      return res.status(200).json({
        success: true,
        message:
          "Product rate deleted successfully",
      });
    } catch (error) {
      console.error(
        "Product Rate Delete Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = ProductRateController;