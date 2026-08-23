const router = require("express").Router();

const InvoiceController = require("./invoice.Controller");

const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");


// ===============================
// Dropdown
// ===============================
router.get(
    "/dropdown",
    authMiddleware,
    permissionMiddleware("INVOICE_VIEW"),
    InvoiceController.dropdown
);


// ===============================
// Invoice List Page
// ===============================
router.get(
    "/",
    authMiddleware,
    permissionMiddleware("INVOICE_VIEW"),
    InvoiceController.getInvoiceListPage
);


// ===============================
// Create Invoice Page
// ===============================
router.get(
    "/create/:id/:uuid",
    authMiddleware,
    permissionMiddleware("INVOICE_CREATE"),
    InvoiceController.invoiceCreatePage
);


// ===============================
// Save Invoice
// ===============================
router.post(
    "/save-invoice",
    authMiddleware,
    permissionMiddleware("INVOICE_CREATE"),
    InvoiceController.saveInvoice
);


// ===============================
// View Invoice
// ===============================
router.get(
    "/view/:id/:uuid",
    authMiddleware,
    permissionMiddleware("INVOICE_VIEW"),
    InvoiceController.getInvoiceView
);


router.get(
    "/edit/:invoiceId/:uuid",
    authMiddleware,
    permissionMiddleware("INVOICE_VIEW"),
    InvoiceController.editInvoice
);

router.post("/update-invoice/:invoiceId/", InvoiceController.updateInvoiceItems);



// ===============================
// Invoice Status Dropdown
// ===============================
router.get(
    "/status",
    authMiddleware,
    permissionMiddleware("INVOICE_VIEW"),
    InvoiceController.getinvoiceStatus
);


router.get(
    "/downloadpdf/:id/:uuid",
    authMiddleware,
    permissionMiddleware("INVOICE_DOWNLOAD"),
    InvoiceController.downloadInvoicePDF
);

// Issued Material Screen
router.get(
    "/issued-material/:id/:uuid",
    authMiddleware,
    permissionMiddleware("PRODUCTIONORDER_ISSUED_MATERIAL_VIEW"),
    InvoiceController.issuedMaterial
);



module.exports = router;