const router = require("express").Router();
const InventoryController = require("./Inventory.controller");

const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

// ====================== Stock Groups ======================

router.get(
    "/groups",
    authMiddleware,
    permissionMiddleware("STOCK_GROUP_VIEW"),
    InventoryController.groupPage
);

router.post(
    "/create",
    authMiddleware,
    permissionMiddleware("STOCK_GROUP_CREATE"),
    InventoryController.saveStocks
);

router.delete(
    "/groups-delete/:id",
    authMiddleware,
    permissionMiddleware("STOCK_GROUP_DELETE"),
    InventoryController.deleteStockGroup
);

// ====================== Inventory Dashboard ======================

router.get(
    "/dashboard",
    authMiddleware,
    permissionMiddleware("DASHBOARD_INVENTORY_VIEW"),
    InventoryController.InventoryDashboard
);

// ====================== Stock Items ======================

router.get(
    "/stock-items",
    authMiddleware,
    permissionMiddleware("STOCK_ITEM_CREATE"),
    InventoryController.createStrockItems
);

router.post(
    "/stock-items/save",
    authMiddleware,
    permissionMiddleware("STOCK_ITEM_CREATE"),
    InventoryController.saveStockitems
);
router.get(
    "/stock-item-list",
    authMiddleware,
    permissionMiddleware("STOCK_ITEM_VIEW"),
    InventoryController.stockitemslist
);

module.exports = router;