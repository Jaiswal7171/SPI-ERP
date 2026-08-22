const router = require("express").Router();

const DashboardController = require("./dashboard.Controller");

const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

router.get(
  "/",
  authMiddleware,
  permissionMiddleware(
    "DASHBOARD_SUPER_ADMIN_VIEW",
    "DASHBOARD_SALES_ADMIN_VIEW",
    "DASHBOARD_PRODUCTION_ADMIN_VIEW",
    "DASHBOARD_ACCOUNTS_VIEW",
  ),
  DashboardController.dashboardPage
);




module.exports = router;