const InvoiceService = require("./invoice.Service");
const { Lead } = require("../../models");
const { Op } = require("sequelize");
const asyncHandler = require("../../utils/AsyncHandler");
const InvoicePDFService = require("./invoice.pdf.service");
const ApiError = require("../../utils/ApiError");
const HTTP_STATUS = require("../../constants/httpStatus");



class InvoiceController {




  static getInvoiceListPage = asyncHandler(async (req, res) => {
    const invoices = await InvoiceService.getAllInvoiceRecords();

    return res.render("invoice/invoiceList", {
      invoices,
    });
  });




  static invoiceCreatePage = asyncHandler(async (req, res) => {
    const { id, uuid } = req.params;

    const data = await InvoiceService.invoiceCreatePage(id);

    return res.render("invoice/invoice-create", data);
  });




  static saveInvoice = asyncHandler(async (req, res) => {

    const staffId = req.user?.id || 1;


    const result = await InvoiceService.saveInvoice(
      req.body,
      staffId
    );

    return res.redirect(
      `/invoice/view/${result.invoice_id}/${result.invoice_uuid}`
    );
  });




















































  static createPage = asyncHandler(async (req, res) => {
    const { uuid } = req.params;


    const data = await InvoiceService.getCreatePage(uuid);
    console.log(req.body)
    return res.render("invoice/invoice-create", data);
  });



  static getInvoiceView = asyncHandler(async (req, res) => {
    const { uuid, id } = req.params;

    const invoice = await InvoiceService.getInvoicebyId(uuid, id);

    return res.render("invoice/invoice-view", {
      invoice,
    });
  });






  static editInvoice = asyncHandler(async (req, res) => {
    const { invoiceId } = req.params;

    const invoiceData = await InvoiceService.getInvoiceItemById(invoiceId);

    return res.render("invoice/editInvoice", {
      invoice: invoiceData.invoice,
      categorySummary: invoiceData.categorySummary,
    });
  });



  
  static updateInvoiceItems = asyncHandler(async (req, res) => {
    const { invoiceId } = req.params;

    const result = await InvoiceService.updateInvoiceItems(
      invoiceId,
      req.body
    );

    return res.redirect(
      `/invoice/view/${invoiceId}/${result.invoice_uuid}`
    );
  });
















  static dropdown = asyncHandler(async (req, res) => {
    const search = (req.query.search || "").trim();

    if (search.length < 2) {
      return res.json([]);
    }

    const leads = await Lead.findAll({
      attributes: ["id", "uuid", "lead_name", "lead_id"],
      where: {
        [Op.or]: [
          {
            lead_name: {
              [Op.like]: `${search}%`,
            },
          },
          {
            lead_id: {
              [Op.like]: `${search}%`,
            },
          },
        ],
      },
      order: [["lead_name", "ASC"]],
      limit: 20,
      raw: true,
    });

    return res.json(
      leads.map((lead) => ({
        id: lead.id,
        uuid: lead.uuid,
        lead_id: lead.lead_id,
        label: `${lead.lead_name} (${lead.lead_id})`,
      }))
    );
  });

  static getinvoiceStatus = asyncHandler(async (req, res) => {
    return res.render("invoice/invoice-status", {});
  });




  static async getInvoiceEditPage(req, res) {
    try {
      const { id: uuid } = req.params;

      const invoice = await InvoiceService.getInvoiceById(uuid);

      if (!invoice) {
        return res.status(404).send({
          success: false,
          message: "Invoice not found",
        });
      }

      return res.render("invoice/invoice-edit", {
        invoice,
        invoiceItems: invoice.items || [],
      });
    } catch (error) {
      console.error("Invoice Edit Error:", error);

      return res.status(500).send({
        success: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  }


  static async downloadInvoicePDF(req, res, next) {
    try {
      const { id, uuid } = req.params;

      if (!id || !uuid) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          "Invoice ID and UUID are required"
        );
      }

      const invoice = await InvoiceService.getInvoicebyId(
        uuid,
        id
      );

      const pdfBuffer = await InvoicePDFService.generate(invoice);

      const fileName = `Invoice-${invoice.invoice_no}`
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






  static async issuedMaterial(req, res, next) {
    try {
      const { id, uuid } = req.params;
      const userId = req.user.id;

      const data = await InvoiceService.issuedMaterialView(id, uuid);

      console.log(data);

      return res.render("productionOrders/issuedMaterial-view", {
        ...data,
        userId,
      });
    } catch (error) {
      next(error);
    }
  }





  static async getInvoiceList() {
    return await Invoice.findAll({
      attributes: [
        "id",
        "uuid",
        "invoice_no",
        "invoice_date",
        "buyer_lead_name",
        "grand_total_amount",
        "gst_total_amount",
        "total_amount",
        "gst_mode",
        "created_at",
      ],

      include: [
        {
          model: Lead,
          as: "lead",
          attributes: [
            "id",
            "lead_name",
            "email",
            "phone_number",
          ],
          required: false,
        },
        {
          model: Staff,
          as: "staff",
          attributes: [
            "id",
            "first_name",
            "last_name",
          ],
          required: false,
        },
      ],

      order: [
        ["id", "DESC"],
      ],
    });
  }








}











module.exports = InvoiceController;