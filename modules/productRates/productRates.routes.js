"use strict";

const express = require("express");

const router = express.Router();

const ProductRateController = require("./productRates.Controller");

const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");
router.get(
    "/view/salesdashboard/:productId",
    authMiddleware,
    permissionMiddleware("RATES_VIEW"),
    ProductRateController.getProductRates
);

router.get(
    "/",
    authMiddleware,
    permissionMiddleware("RATES_VIEW"),
    ProductRateController.CreatePage
);

router.get(
    "/view",
    authMiddleware,
    permissionMiddleware("RATES_VIEW"),
    ProductRateController.productratesview
);

router.post(
    "/save-rates",
    authMiddleware,
    permissionMiddleware("RATES_SAVE"),
    ProductRateController.saveeRates
);

router.post(
    "/update/:uuid",
    authMiddleware,
    permissionMiddleware("RATES_SAVE"),
    ProductRateController.update
);

router.post(
    "/delete/:uuid",
    authMiddleware,
    permissionMiddleware("RATES_SAVE"),
    ProductRateController.delete
);

module.exports = router;
