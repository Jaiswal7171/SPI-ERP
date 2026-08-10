const router = require("express").Router();
const accountsController = require("./accounts.Controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

// ---------------------------------------------------------------------- For Ledgers -----------------------------------------------------------------------------------------

router.get(
    "/",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_VIEW"),
    accountsController.indexPage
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
    "/vouchers",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_VIEW"),
    accountsController.vouchersPage
);

router.get(
    "/create-entry/:uuid",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_CREATE"),
    accountsController.createEntryPage
);

// ---------------------------------------------------------------------- For Purchase orders  -----------------------------------------------------------------------------------------



router.post(
    "/save-purchase-order",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_CREATE"),
    accountsController.savePurchaseOrderes
);

router.get(
    "/purchase-order",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_VIEW"),
    accountsController.getPurchaseOrders
);

router.get(
    "/purchase-order/view/:id/:uuid",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_VIEW"),
    accountsController.getPurchaseOrderbyId
);

// ---------------------------------------------------------------------- Purchase Invoice -----------------------------------------------------------------------------------------


router.get(
    "/api/purchase-invoice/pending/:partyAccountId",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_VIEW"),
    accountsController.getPendingPurchaseInvoices
);

router.get(
    "/purchase-invoice/create/:purchaseOrderId",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_CREATE"),
    accountsController.createPurchaseInvoice
);


router.post(
    "/purchase-invoice-save",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_CREATE"),
    accountsController.SavePurchaseInvoice
);


router.post(
    "/po/pdfdownload/:id",
    authMiddleware,
    accountsController.PodownloadPDF
);

router.post(
    "/po/pdfdownload/:id",
    authMiddleware,
    accountsController.PodownloadPDF
);


router.get(
    "/po-invoice-list",
    authMiddleware,
    accountsController.purchaseInvoices
);




// ---------------------------------------------------------------------- Receipt Note -----------------------------------------------------------------------------------------

router.get(
    "/api/purchase-orders/pending/:partyAccountId",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_VIEW"),
    accountsController.getPendingPurchaseOrders
);

router.get(
    "/receipt-note/create/:uuid",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_CREATE"),
    accountsController.createReceiptPage
);

router.post(
    "/save-purchase-order-receipt",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_CREATE"),
    accountsController.saveReceipt
);

router.get(
    "/receipts",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_VIEW"),
    accountsController.getAllReceipt
);


// ---------------------------------------------------------------------- Sales Order  -----------------------------------------------------------------------------------------



router.post(
    "/save-sales-order",
    authMiddleware,
    permissionMiddleware("ACCOUNTS_CREATE"),
    accountsController.saveSalesOrder
);


router.get(
    "/sale-orders",
    authMiddleware,
    accountsController.getAllSalesOrders
);






// ---------------------------------------------------------------------- Bank Entries  -----------------------------------------------------------------------------------------



router.post(
    "/save-bank-entries",
    authMiddleware,
    permissionMiddleware(""),
    accountsController.saveBankEntry
);


router.get(
    "/bank-entries",
    authMiddleware,
    permissionMiddleware(""),
    accountsController.viewBankEntry
);



router.get(
    "/settlements",
    authMiddleware,
    permissionMiddleware("SETTLEMENTS_VIEW"),
    accountsController.settlementsList
);



// router.post("/receipts/view/:id/:uuid", accountsController.getReceiptById);

module.exports = router;