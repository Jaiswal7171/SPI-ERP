const router = require("express").Router();
const accountsController = require("./accounts.Controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

// ---------------------------------------------------------------------- For Ledgers -----------------------------------------------------------------------------------------

router.get(
    "/",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_VIEW"),
    accountsController.vouchersPage
);

router.get(
    "/:id/lead-basic-details",
    authMiddleware,
    permissionMiddleware("LEDGER_CREATE"),
    accountsController.getLeadBasicDetails
);

router.get(
    "/ledger-create",
    authMiddleware,
    permissionMiddleware("LEDGER_CREATE"),
    accountsController.ledgerCreate
);

router.post(
    "/save-ledger",
    authMiddleware,
    permissionMiddleware("LEDGER_CREATE"),
    accountsController.ledgerSave
);

router.get(
    "/ledgers",
    authMiddleware,
    permissionMiddleware("LEDGER_VIEW"),
    accountsController.getLedgers
);



router.get(
    "/create-entry/:uuid",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_CREATE"),
    accountsController.createEntryPage
);

router.get(
    "/ledgers/edit/:id",
    authMiddleware,
    permissionMiddleware("LEDGER_EDIT"),
    accountsController.ledgerEdit
);

router.post(
    "/ledgers/update/:id",
    authMiddleware,
    permissionMiddleware("LEDGER_EDIT"),
    accountsController.ledgerUpdate
);





// ---------------------------------------------------------------------- For Purchase orders  -----------------------------------------------------------------------------------------


router.post(
    "/save-purchase-order",
    authMiddleware,
    permissionMiddleware("PURCHASE_ORDER_CREATE"),
    accountsController.savePurchaseOrderes
);

router.get(
    "/purchase-order",
    authMiddleware,
    permissionMiddleware("PURCHASE_ORDER_VIEW"),
    accountsController.getPurchaseOrders
);

router.get(
    "/purchase-order/view/:id/:uuid",
    authMiddleware,
    permissionMiddleware("PURCHASE_ORDER_VIEW"),
    accountsController.getPurchaseOrderbyId
);

router.get(
    "/downloadpdf/:id/:uuid",
    authMiddleware,
    permissionMiddleware("INVOICE_DOWNLOAD"),
    accountsController.downloadPurchaseOrderPdf
);



// ---------------------------------------------------------------------- Purchase Invoice -----------------------------------------------------------------------------------------

router.get(
    "/api/purchase-invoice/pending/:partyAccountId",
    authMiddleware,
    permissionMiddleware("PURCHASE_INVOICE_VIEW"),
    accountsController.getPendingPurchaseInvoices
);

router.get(
    "/purchase-invoice/create/:purchaseOrderId",
    authMiddleware,
    permissionMiddleware("PURCHASE_INVOICE_CREATE"),
    accountsController.createPurchaseInvoice
);

router.post(
    "/purchase-invoice-save",
    authMiddleware,
    permissionMiddleware("PURCHASE_INVOICE_CREATE"),
    accountsController.SavePurchaseInvoice
);



router.get(
    "/po-invoice-list",
    authMiddleware,
    permissionMiddleware("PURCHASE_INVOICE_VIEW"),
    accountsController.purchaseInvoices
);

router.get(
    "/sales-invoice-list",
    authMiddleware,
    permissionMiddleware("PURCHASE_INVOICE_VIEW"),
    accountsController.getAllSalesInvoice
);

router.get(
    "/purchase-invoice-view/:id/:uuid",
    authMiddleware,
    permissionMiddleware("PURCHASE_INVOICE_VIEW"),
    accountsController.purchaseInvoicesById
);




router.get(
    "/purchaseInvoice/downloadpdf/:id/:uuid",
    authMiddleware,
    permissionMiddleware("INVOICE_DOWNLOAD"),
    accountsController.downloadPurchaseInvoicePdf
);

// ---------------------------------------------------------------------- Bank Entries  -----------------------------------------------------------------------------------------

router.get(
    "/invoice/search",
    authMiddleware,
    permissionMiddleware("BANK_ENTRY_VIEW"),
    accountsController.searchInvoices
);

router.get(
    "/bank-entry/choose/ledgers/:groupId",
    authMiddleware,
    permissionMiddleware("BANK_ENTRY_CREATE"),
    accountsController.getLedgersOnBankEntryPage
);

router.post(
    "/save-bank-entries",
    authMiddleware,
    permissionMiddleware("BANK_ENTRY_CREATE"),
    accountsController.saveBankEntry
);

router.get(
    "/bank-entries",
    authMiddleware,
    permissionMiddleware("BANK_ENTRY_VIEW"),
    accountsController.viewBankEntry
);



module.exports = router;


