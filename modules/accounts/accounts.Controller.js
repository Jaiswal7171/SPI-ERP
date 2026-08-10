const asyncHandler = require("../../utils/AsyncHandler");
const AccountService = require("./accounts.Service.js");
const PurchaseOrderPDFService = require("./pdfs/po.pdf.service.js");

const PurchaseOrderesOperation = require("./operations/purchaseOrders.operation.js");
const SalesOrderesOperation = require("./operations/salesOrders.operation.js");
const ReceiptNoteOperatation = require("./operations/receiptNote.operation.js");
const PurchaseInvoiceOperation = require("./operations/PurchaseInvoice.operation.js");
const BankEntryOperation = require("./operations/bankEntry.operation.js");
const {
  VoucherType,
} = require("../../models");



class AccountsController {

  static indexPage = asyncHandler(async (req, res) => {
    return res.render("accounts/indexPage.ejs");
  });



  static ledgerCreate = asyncHandler(async (req, res) => {
    const ledgerdata = await AccountService.getLedgerCreatePage();

    return res.render("accounts/ledger/ledger-create.ejs", {
      ...ledgerdata,
    });
  });



  static ledgerSave = asyncHandler(async (req, res) => {
    const ledgerdata = await AccountService.saveLedgerData(req.body);
    return res.redirect('/accounts/ledgers');

  });







  static getLedgers = asyncHandler(async (req, res) => {
    const ledgerData = await AccountService.getLedgers();

    return res.render("accounts/ledger/ledger-list.ejs", {
      ...ledgerData,
    });
  });






  static async vouchersPage(req, res, next) {
    try {
      const data = await AccountService.getVoucherPage();

      return res.render("accounts/voucher/vouchers-dashboard", {
        ...data,
      });
    } catch (error) {
      next(error);
    }
  }



  // ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------




  static async createEntryPage(req, res, next) {
    try {

      const { uuid } = req.params;
      const page = await AccountService.createEntryPage(uuid);


      return res.render(page.view, page.data);

    } catch (err) {
      next(err);
    }
  }





  // ---------------------------------------------------------------------------------  Purchase Orders --------------------------------------------------------------------------------------------------------------------------------------------------------------------------




  static async savePurchaseOrderes(req, res, next) {
    try {
      const purchaseOrder = await PurchaseOrderesOperation.SavePurchaseOrders(req.body);
      return res.redirect(`/accounts/purchase-order`);
    } catch (error) {
      next(error);
    }
  }



  static async getPurchaseOrders(req, res, next) {
    try {
      const purchaseOrders = await PurchaseOrderesOperation.getPurchaseOrders(req.body);

      return res.render(`accounts/purchaseOrders/purchase-order-list.ejs`, {
        purchaseOrders
      });

    } catch (error) {
      next(error);
    }
  }






  static async getPurchaseOrderbyId(req, res, next) {
    try {
      const getId = req.params.id;
      const purchaseOrderById = await PurchaseOrderesOperation.getPurchaseOrdersById(getId);

      return res.render(`accounts/purchaseOrders/purchase-order-view.ejs`, {
        purchaseOrderById
      });

    } catch (error) {
      next(error);
    }
  }





  // --------------------------------------------------------------------------------- Receipt Note  --------------------------------------------------------------------------------------------------------------------------------------------------------------------------




  // for show on recipt page when choose the ledger peidng purchase order 

  static async getPendingPurchaseOrders(req, res, next) {
    try {
      const { partyAccountId } = req.params;

      const orders = await ReceiptNoteOperatation.getPendingPurchaseOrders(
        partyAccountId
      );

      return res.json({
        success: true,
        data: orders,
      });

    } catch (error) {
      next(error);
    }
  }






  static async createReceiptPage(req, res, next) {
    try {

      const { uuid } = req.params;

      const voucherType = await VoucherType.findOne({
        where: {
          voucher_code: "REC",
          is_active: true,
        },
      });

      if (!voucherType) {
        throw new Error("Receipt Note voucher type not found.");
      }

      const receiptNoteData = await ReceiptNoteOperatation.createPage(
        voucherType,
        uuid
      );

      return res.render(
        "accounts/receiptnotes/create-receipt-note",
        receiptNoteData
      );

    } catch (err) {
      next(err);
    }
  }


  static async saveReceipt(req, res, next) {
    try {



      const receiptNote = await ReceiptNoteOperatation.saveReceipt(req.body);


      return res.redirect(
        `/accounts/receipts`
      );

    } catch (error) {
      next(error);
    }
  }




  static async getAllReceipt(req, res, next) {
    try {

      const getAllreceiptNotes = await ReceiptNoteOperatation.getAllReceipt();

      res.render(
        "accounts/receiptnotes/receipt-note-list.ejs",
        {
          getAllreceiptNotes
        }
      );

    } catch (error) {
      next(error);
    }
  }





  // ---------------------------------------------------------------------------------  Purchase Invoice --------------------------------------------------------------------------------------------------------------------------------------------------------------------------





  static async getPendingPurchaseInvoices(req, res, next) {
    try {
      const { partyAccountId } = req.params;

      const orders = await PurchaseInvoiceOperation.getPendingPurchaseInvoices(
        partyAccountId
      );

      return res.json({
        success: true,
        data: orders,
      });

    } catch (error) {
      next(error);
    }
  }



  static async createPurchaseInvoice(req, res, next) {
    try {
      const { purchaseOrderId } = req.params;

      if (!purchaseOrderId) {
        throw new Error("Purchase Order ID is required.");
      }

      const voucherType = await VoucherType.findOne({
        where: {
          voucher_code: "PUR",
          is_active: true,
        },
      });

      if (!voucherType) {
        throw new Error("Purchase Voucher Type not found.");
      }

      const purchaseInvoiceCreate =
        await PurchaseInvoiceOperation.createPurchaseInvoice(
          voucherType,
          purchaseOrderId
        );

      return res.render(
        "accounts/purchaseInvoice/purchase-invoice-create",
        {
          ...purchaseInvoiceCreate,
          purchaseOrderId,
        }
      );
    } catch (err) {
      return next(err);
    }
  }





  static async SavePurchaseInvoice(req, res, next) {
    try {

      console.log(req.body)
      const purchaseInvoice =
        await PurchaseInvoiceOperation.SavePurchaseInvoice(
          req.body
        );

      return res.redirect(
        `/accounts/po-invoice-list`
      );
    } catch (err) {
      return next(err);
    }
  }



  static async purchaseInvoices(req, res, next) {
    try {
      const purchaseInvoices =
        await PurchaseInvoiceOperation.getAllPurchaseInvoices();

      return res.render("accounts/purchaseInvoice/purchaseInvoice-list", {
        purchaseInvoices,
      });
    } catch (err) {
      return next(err);
    }
  }





  // --------------------------------------------------------------------------------------------------




  static async PodownloadPDF(req, res, next) {
    try {
      const { id } = req.params;

      if (!Number.isInteger(Number(id))) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          "Invalid Purchase Order ID"
        );
      }

      const purchaseOrder =
        await PurchaseOrderesOperation.getPurchaseOrdersByIdForPDf(Number(id));

      if (!purchaseOrder) {
        throw new ApiError(
          HTTP_STATUS.NOT_FOUND,
          "Purchase Order not found"
        );
      }

      const pdfBuffer = await PurchaseOrderPDFService.generate(purchaseOrder);

      const fileName = `Purchase-Order-${purchaseOrder.voucher?.voucher_number || purchaseOrder.id
        }`
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
        .trim();

      res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}.pdf"`,
        "Content-Length": pdfBuffer.length,
      });

      return res.send(pdfBuffer);
    } catch (error) {
      next(error);
    }
  }




  // ---------------------------------------------------------------------------------  saveSalesOrder  --------------------------------------------------------------------------------------------------------------------------------------------------------------------------




  static async saveSalesOrder(req, res, next) {
    try {
      const purchaseOrder = await SalesOrderesOperation.SaveSalesOrder(req.body);
      return res.redirect(`/accounts/sale-orders`);
    } catch (error) {
      next(error);
    }
  }


  static async getAllSalesOrders(req, res, next) {
    try {
      const salesorders = await SalesOrderesOperation.getAllSalesOrders();

      return res.render(
        "accounts/salesOrders/sales-order-list.ejs",
        {
          salesorders,
        }
      );

    } catch (error) {
      next(error);
    }
  }



  // ---------------------------------------------------------------------------------  Bank Orderes  --------------------------------------------------------------------------------------------------------------------------------------------------------------------------




  static async saveBankEntry(req, res, next) {
    try {

      const purchaseOrder = await BankEntryOperation.SaveBankEntry(req.body);
      return res.redirect(`/accounts/bank-entries`);
    } catch (error) {
      next(error);
    }
  }



  static async viewBankEntry(req, res, next) {
    try {
      const bankEntries = await BankEntryOperation.getBankEntryList();

      return res.render("accounts/bankEntry/bank-entry-list", {
        bankEntries,
      });
    } catch (error) {
      next(error);
    }
  }



  static async settlementsList(req, res, next) {
    try {
      const settlements = await BankEntryOperation.getSettelements();

      return res.render("accounts/bankEntry/settlements-list", {
        settlements,
      });
    } catch (error) {
      return next(error);
    }
  }



}

module.exports = AccountsController;