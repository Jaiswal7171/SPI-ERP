"use strict";

const {
  ProductRate,
  Product,
} = require("../../models");

class ProductRateService {
  // =====================================================
  // Update Product Rate
  // =====================================================

  static async update(uuid, data) {
    const allowedFields = [
      "material_name",
      "unit",
      "rate",
      "summary",
    ];

    // Validate field
    if (!data || !allowedFields.includes(data.field)) {
      throw new Error("Invalid field");
    }

    // Find product rate by UUID
    const productRate = await ProductRate.findOne({
      where: {
        uuid: uuid,
      },
    });

    if (!productRate) {
      throw new Error("Product rate not found");
    }

    // Update selected field
    await productRate.update({
      [data.field]: data.value,
    });

    return productRate;
  }

  // =====================================================
  // Get All Product Rates
  // =====================================================

  static async getAll() {
    return await ProductRate.findAll({
      order: [
        ["created_at", "DESC"],
      ],
    });
  }

  // =====================================================
  // Create Product Rate
  // =====================================================

  static async create(data) {
    return await ProductRate.create({
      product_id: data.product_id,
      material_name: data.material_name,
      unit: data.unit,
      rate: data.rate,
      summary: data.summary,
    });
  }

  // =====================================================
  // Get Product Rate Page Data
  // =====================================================

  static async getProductRatePage() {
    // Get product rates with product information
    const productRates = await ProductRate.findAll({
      include: [
        {
          model: Product,
          as: "product",

          attributes: [
            "id",
            "product_name",
          ],
        },
      ],

      order: [
        ["created_at", "DESC"],
      ],
    });

    // Get products for dropdown/select
    const products = await Product.findAll({
      attributes: [
        "id",
        "product_name",
      ],

      order: [
        ["product_name", "ASC"],
      ],
    });

    return {
      productRates,
      products,
    };
  }

  // =====================================================
  // Delete Product Rate
  // =====================================================

  static async delete(uuid) {
    // Find product rate by UUID
    const productRate = await ProductRate.findOne({
      where: {
        uuid: uuid,
      },
    });

    if (!productRate) {
      throw new Error("Product rate not found");
    }

    // Delete product rate
    await productRate.destroy();

    return true;
  }
}

module.exports = ProductRateService;