"use strict";

const express = require("express");

const router = express.Router();

const ProductRateController = require("./productRates.Controller");

const authMiddleware = require("../../middlewares/auth.middleware");

// =====================================================
// Sales Dashboard
// =====================================================

router.get(
    "/view/salesdashboard/:productId",
    ProductRateController.getProductRates
);

// =====================================================
// Product Rate Create Page
// =====================================================

router.get(
    "/",
    authMiddleware,
    ProductRateController.CreatePage
);

// =====================================================
// Product Rate List / View
// =====================================================

router.get(
    "/view",
    authMiddleware,
    ProductRateController.productratesview
);

// =====================================================
// Save Product Rate
// =====================================================

router.post(
    "/save-rates",
    authMiddleware,
    ProductRateController.saveeRates
);

// =====================================================
// Update Product Rate
// =====================================================

router.post(
    "/update/:uuid",
    authMiddleware,
    ProductRateController.update
);

// =====================================================
// Delete Product Rate
// =====================================================

router.post(
    "/delete/:uuid",
    authMiddleware,
    ProductRateController.delete
);

module.exports = router;