const router = require("express").Router();

const QuotationController = require("./quotation.Controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

/* ==========================================================================
   Dropdown
========================================================================== */

router.get(
    "/dropdown",
    authMiddleware,
    permissionMiddleware("QUOTATION_VIEW"),
    QuotationController.dropdown
);

/* ==========================================================================
   List
========================================================================== */

router.get(
    "/",
    authMiddleware,
    permissionMiddleware("QUOTATION_VIEW"),
    QuotationController.getQuotationList
);

/* ==========================================================================
   Create
========================================================================== */

router.get(
    "/create/:leadId/:leadUuid",
    authMiddleware,
    permissionMiddleware("QUOTATION_CREATE"),
    QuotationController.quotationCreatePage
);

router.post(
    "/save-quotation",
    authMiddleware,
    permissionMiddleware("QUOTATION_CREATE"),
    QuotationController.saveQuotation
);

router.delete(
    '/delete/item/:id',
    QuotationController.deleteQuotationItem
);

router.delete(
    '/delete/block/:quotationId/:headingId',
    QuotationController.deleteQuotationBlock
);

/* ==========================================================================
   Edit
========================================================================== */

router.get(
    "/edit/:id/:uuid",
    authMiddleware,
    permissionMiddleware("QUOTATION_EDIT"),
    QuotationController.editQuotationPage
);

router.post(
    "/edit/:id/:uuid",
    authMiddleware,
    permissionMiddleware("QUOTATION_EDIT"),
    QuotationController.updateQuotation
);
/* ==========================================================================
   View
========================================================================== */

router.get(
    "/view/:quotationId/:uuid",
    authMiddleware,
    permissionMiddleware("QUOTATION_VIEW"),
    QuotationController.getQuotationView
);

/* ==========================================================================
   Approval
========================================================================== */

router.get(
    "/approved/:quotationId/:uuid",
    authMiddleware,
    permissionMiddleware("QUOTATION_APPROVE"),
    QuotationController.approvedQuotation
);



/* ==========================================================================
   PDF
========================================================================== */

router.get(
    "/pdfdownload/:quotationId/:uuid",
    authMiddleware,
    permissionMiddleware("QUOTATION_DOWNLOAD"),
    QuotationController.downloadPDF
);

/* ==========================================================================
   APIs
========================================================================== */

router.get(
    "/api/product-uoms/:productId",
    authMiddleware,
    permissionMiddleware("QUOTATION_VIEW"),
    QuotationController.getQuotationPageDropdowns
);

module.exports = router;