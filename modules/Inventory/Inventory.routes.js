const router = require("express").Router();
const InventoryController = require("./Inventory.controller");

const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");


router.get(
    "/dashboard",
    authMiddleware,
    permissionMiddleware("DASHBOARD_INVENTORY_VIEW"),
    InventoryController.InventoryDashboard
);

module.exports = router;