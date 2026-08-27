const router = require("express").Router();
const DeliveryChallanController = require("./deliveryChallan.Controller");

const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

router.get(
    "/",
    authMiddleware,
    permissionMiddleware("CHALLAN_VIEW"),
    DeliveryChallanController.deliveryChallanList
);

router.get(
    "/create/:id/:uuid",
    authMiddleware,
    permissionMiddleware("CHALLAN_CREATE"),
    DeliveryChallanController.ChallanCreatePage
);

router.post(
    "/save-challan",
    authMiddleware,
    permissionMiddleware("CHALLAN_CREATE"),
    DeliveryChallanController.ChallanSaveData
);

router.get(
    "/view/:id/:uuid",
    authMiddleware,
    permissionMiddleware("CHALLAN_VIEW"),
    DeliveryChallanController.deliveryChallanView
);

router.get(
    "/dc/pdfdownload/:id/:uuid",
    authMiddleware,
    permissionMiddleware("PRODUCTIONORDER_DOWNLOAD_PDF"),
    DeliveryChallanController.downloadPDF
);


module.exports = router;