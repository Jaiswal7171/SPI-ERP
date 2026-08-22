const router = require("express").Router();

const ProductionOrdersController = require("./productionOrders.Controller");

const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");


// List Production Orders
router.get(
    "/all",
    authMiddleware,
    permissionMiddleware("PRODUCTIONORDER_VIEW"),
    ProductionOrdersController.productionOrdersList
);




// View Production Order
router.get(
    "/view/:id/:uuid",
    authMiddleware,
    permissionMiddleware("PRODUCTIONORDER_VIEW"),
    ProductionOrdersController.productionOrdersPage
);


// Download Production Order PDF
router.get(
    "/ordersPdfDownload/:orderId/:uuid/",
    authMiddleware,
    permissionMiddleware("PRODUCTIONORDER_DOWNLOAD_PDF"),
    ProductionOrdersController.downloadPDF
);


// Update Processing Status
router.get(
    "/update-processing-status/:id/:uuid",
    authMiddleware,
    permissionMiddleware("PRODUCTIONORDER_SWITCH"),
    ProductionOrdersController.updateProductionStatus
);


router.get(
    "/deduct/:id/:uuid",
    authMiddleware,
    permissionMiddleware("PRODUCTIONORDER_SWITCH"),
    ProductionOrdersController.deduct
);



module.exports = router;