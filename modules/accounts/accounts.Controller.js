const asyncHandler = require("../../utils/AsyncHandler");
const AccountService = require("./accounts.Service.js");
const ApiError = require("../../utils/ApiError");
const HTTP_STATUS = require("../../constants/httpStatus");

const PurchaseOrderesOperation = require("./operations/purchaseOrders.operation.js");
const SalesOrderesOperation = require("./operations/salesOrders.operation.js");
const ReceiptNoteOperatation = require("./operations/receiptNote.operation.js");
const PurchaseInvoiceOperation = require("./operations/PurchaseInvoice.operation.js");
const BankEntryOperation = require("./operations/bankEntry.operation.js");
const PurchaseOrderPDFService = require("./operations/purchaseOrder.pdf.service.js");
const PurchaseInvoicePDFService = require("./operations/purchaseInvoice.pdf.service.js");
const { Op } = require("sequelize");
const {
  VoucherType, PurchaseInvoice, Invoice, BankTransactionDetail, Sequelize, Ledger, LedgerGroup,
} = require("../../models");




class AccountsController {



  static getLeadBasicDetails = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const lead = await AccountService.getLeadBasicDetailsById(id);

    return res.status(200).json({
      success: true,
      data: lead,
    });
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




  static ledgerEdit = asyncHandler(async (req, res) => {

    const { id } = req.params;

    const ledgerData =
      await AccountService.getLedgerEditPage(id);

    return res.render("accounts/ledger/ledger-edit.ejs", {
      ...ledgerData,
    });
  });


  static ledgerUpdate = asyncHandler(async (req, res) => {

    const { id } = req.params;

    await AccountService.updateLedgerData(id, req.body);

    return res.redirect("/accounts/ledgers");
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


  static async downloadPurchaseOrderPdf(req, res, next) {
    try {
      const { id } = req.params;

      if (!id) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          "Purchase Order ID is required"
        );
      }

      const purchaseOrder =
        await PurchaseOrderesOperation.getPurchaseOrdersById(id);

      if (!purchaseOrder) {
        throw new ApiError(
          HTTP_STATUS.NOT_FOUND,
          "Purchase Order not found"
        );
      }

      const pdfBuffer =
        await PurchaseOrderPDFService.generate(purchaseOrder);

      const fileName = `Purchase-Order-${purchaseOrder.po_no || id}`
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

      const getAllPurchaseInvoiceData = req.body;
      const purchaseInvoice =
        await PurchaseInvoiceOperation.SavePurchaseInvoiceData(
          getAllPurchaseInvoiceData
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


  static async getAllSalesInvoice(req, res, next) {
    try {
      const invoices =
        await PurchaseInvoiceOperation.getAllSalesInvoice();

      return res.render(
        "accounts/purchaseInvoice/SalesInvoiceOutstanding-list",
        {
          invoices,
        }
      );
    } catch (err) {
      return next(err);
    }
  }





  static async purchaseInvoicesById(req, res, next) {
    try {
      const { id, uuid } = req.params;

      if (!id || !uuid) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          "Purchase Invoice ID and UUID are required"
        );
      }

      const purchaseInvoice =
        await PurchaseInvoiceOperation.purchaseInvoicesById(id, uuid);


      if (!purchaseInvoice) {
        throw new ApiError(
          HTTP_STATUS.NOT_FOUND,
          "Purchase Invoice not found"
        );
      }

      if (purchaseInvoice.uuid !== uuid) {
        throw new ApiError(
          HTTP_STATUS.NOT_FOUND,
          "Purchase Invoice not found"
        );
      }

      return res.render("accounts/purchaseInvoice/purchase-invoice-view", {
        purchaseInvoice,
      });
    } catch (error) {
      next(error);
    }
  }




  
  static async downloadPurchaseInvoicePdf(req, res, next) {
    try {
      const { id, uuid } = req.params;

      if (!id || !uuid) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          "Purchase Invoice ID and UUID are required"
        );
      }

      const purchaseInvoice =
        await PurchaseInvoiceOperation.purchaseInvoicesById(id, uuid);

      if (!purchaseInvoice) {
        throw new ApiError(
          HTTP_STATUS.NOT_FOUND,
          "Purchase Invoice not found"
        );
      }

      const pdfBuffer =
        await PurchaseInvoicePDFService.generate(purchaseInvoice);

      const fileName = `Purchase-Invoice-${purchaseInvoice.purchase_invoice_no || id}`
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


  static async searchInvoices(req, res, next) {
    try {
      const type = String(req.query.type || "").trim();
      const search = String(req.query.search || "").trim();

      if (!search || !["purchase", "sales"].includes(type)) {
        return res.json({
          success: true,
          data: [],
        });
      }

      const invoiceModel =
        type === "purchase" ? PurchaseInvoice : Invoice;

      const invoiceNoField =
        type === "purchase"
          ? "purchase_invoice_no"
          : "invoice_no";

      const totalField =
        type === "purchase"
          ? "grand_total"
          : "grand_total_amount";

      const invoiceIdField =
        type === "purchase"
          ? "purchase_invoice_id"
          : "sales_invoice_id";

      const invoices = await invoiceModel.findAll({
        attributes: [
          "id",
          [invoiceNoField, "invoice_no"],
          [totalField, "invoice_total"],
          "status",
        ],

        where: {
          [invoiceNoField]: {
            [Op.like]: `%${search}%`,
          },

          // DO NOT SHOW PAID INVOICES
          status: {
            [Op.in]: ["UNPAID", "PARTIAL"],
          },
        },

        order: [[invoiceNoField, "ASC"]],

        raw: true,
      });

      const invoiceIds = invoices.map(
        (invoice) => invoice.id
      );

      if (!invoiceIds.length) {
        return res.json({
          success: true,
          data: [],
        });
      }

      const payments = await BankTransactionDetail.findAll({
        attributes: [
          invoiceIdField,
          [
            Sequelize.fn(
              "SUM",
              Sequelize.col("amount")
            ),
            "paid_amount",
          ],
        ],

        where: {
          [invoiceIdField]: {
            [Op.in]: invoiceIds,
          },
        },

        group: [invoiceIdField],

        raw: true,
      });

      const paidMap = new Map(
        payments.map((payment) => [
          String(payment[invoiceIdField]),
          Number(payment.paid_amount || 0),
        ])
      );

      const data = invoices
        .map((invoice) => {
          const invoiceTotal = Number(
            invoice.invoice_total || 0
          );

          const paidAmount =
            paidMap.get(String(invoice.id)) || 0;

          const pendingAmount = Math.max(
            invoiceTotal - paidAmount,
            0
          );

          return {
            id: invoice.id,
            invoice_no: invoice.invoice_no,
            invoice_total: invoiceTotal,
            paid_amount: paidAmount,
            pending_amount: pendingAmount,
            status: invoice.status,
          };
        })
        // Safety check: never return an invoice with zero pending amount
        .filter((invoice) => invoice.pending_amount > 0);

      return res.json({
        success: true,
        data,
      });
    } catch (error) {
      console.error("Invoice search error:", error);
      next(error);
    }
  }





  static async getLedgersOnBankEntryPage(req, res) {
    try {
      const { groupId } = req.params;

      const accountLedgers = await Ledger.findAll({
        attributes: [
          "id",
          "ledger_name",
          "ledger_group_id",
        ],

        include: [
          {
            model: LedgerGroup,
            as: "ledgerGroup",
            required: true,
            attributes: [
              "id",
              "group_name",
              "group_code",
            ],
          },
        ],

        where: {
          is_active: true,
          ledger_group_id: groupId,
        },

        order: [
          ["ledger_name", "ASC"],
        ],
      });

      return res.json({
        success: true,
        data: accountLedgers,
      });

    } catch (error) {
      console.error("Error fetching ledgers:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to fetch ledgers",
      });
    }
  }













  static async saveBankEntry(req, res, next) {
    try {
      console.log("BODY:", req.body);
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