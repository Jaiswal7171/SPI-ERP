const router = require("express").Router();
const RevenueController = require("./revenue.Controller");

const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

router.get(
    "/",
    authMiddleware,
    permissionMiddleware("REVENUE_VIEW"),
    RevenueController.getRevenuePage
);

router.get(
    "/profitLoss",
    authMiddleware,
    permissionMiddleware("REVENUE_VIEW"),
    RevenueController.getProfitLoss
);



router.get(
    "/:year",
    authMiddleware,
    permissionMiddleware("REVENUE_VIEW"),
    RevenueController.getRevenuePage
);

module.exports = router;