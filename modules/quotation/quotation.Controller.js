const QuotationService = require("./quotation.Service");
const {
  Product,
  Formula,
  ProductUom,
  ProductThickness,
  UomList,
  ProductCalculationRule,
  Thickness,
  ProductColor,
  Lead,
  QuotationItem,
  sequelize,
  Quotation,
  Staff,
} = require("../../models");
const ApiError = require("../../utils/ApiError");
const HTTP_STATUS = require("../../constants/httpStatus");
const { Op } = require("sequelize");
const path = require("path");
const PdfGenerator = require("../../utils/pdf.generator");
const QuotationPDFService = require("./quotation.pdf.service");

class QuotationController {





  static async dropdown(req, res, next) {
    try {
      const search = (req.query.search || "")
        .trim()
        .replace(/\s+/g, " ");

      if (search.length < 2) {
        return res.json([]);
      }

      // Escape SQL LIKE wildcards
      const escapedSearch = search.replace(/[%_\\]/g, "\\$&");

      const leads = await Lead.findAll({
        attributes: ["id", "uuid", "lead_name"],
        where: {
          lead_name: {
            [Op.like]: `%${escapedSearch}%`,
          },
        },
        order: [
          ["lead_name", "ASC"],
          ["id", "DESC"],
        ],
        limit: 20,
        raw: true,
      });

      return res.json(
        leads.map((lead) => ({
          id: lead.id,
          uuid: lead.uuid,
          label: lead.lead_name,
        }))
      );
    } catch (error) {
      next(error);
    }
  }





  static async getQuotationList(req, res, next) {
    try {
      const loginUserId = req.user.id;
      const loginUserRole = req.user.roles || [];

      const quotations = await QuotationService.getQuotationList(
        loginUserId,
        loginUserRole
      );

      return res.render("quotation/quotation-list", {
        quotations,
        role: loginUserRole[0],
      });
    } catch (error) {
      next(error);
    }
  }




  static async quotationCreatePage(req, res, next) {
    try {
      const { leadId, leadUuid } = req.params;

      const loginUserId = req.user.id;

      const data = await QuotationService.createQuotationPage(
        leadId,
        leadUuid,
        loginUserId
      );

      return res.render("quotation/quotation-create", data);
    } catch (error) {
      next(error);
    }
  }




  static async saveQuotation(req, res, next) {
    try {
      const staffId = req.user?.id ?? 1; // temporary fallback

      const result = await QuotationService.saveQuotation(req.body, staffId);

      return res.redirect(
        `/quotation/view/${result.quotation_id}/${result.quotation_uuid}`,
      );
    } catch (error) {
      next(error);
    }
  }







  static async getQuotationEdit(req, res, next) {
    try {

      const { quotationId, uuid } = req.params;

      const data = await QuotationService.editQuotationPage(quotationId, uuid);




      return res.render("quotation/quotation-edit", data);
    } catch (error) {
      next(error);
    }
  }














  static async downloadPDF(req, res, next) {
    try {
      const { quotationId, uuid } = req.params;

      if (!Number.isInteger(Number(quotationId))) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          "Invalid quotation id"
        );
      }

      const quotation = await QuotationService.getQuotationByIdPdf(
        Number(quotationId),
        uuid
      );

      const pdfBuffer = await QuotationPDFService.generate(quotation);

      const fileName = `Quotation-${quotation.quotation_no}`
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
        .trim();




      res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}.pdf"`,
        "Content-Length": pdfBuffer.length
      });

      return res.send(pdfBuffer);

    } catch (error) {
      next(error);
    }
  }






































  static async getQuotationPageDropdowns(req, res) {
    try {
      const { productId } = req.params;

      const [uoms, thicknesses] = await Promise.all([
        ProductUom.findAll({
          where: {
            product_id: productId,
          },
          attributes: [],
          include: [
            {
              model: UomList,
              as: "uom",
              attributes: ["id", "name"],
            },
          ],
        }),

        ProductThickness.findAll({
          where: {
            product_id: productId,
          },
          attributes: [],
          include: [
            {
              model: Thickness,
              as: "thickness",
              attributes: ["id", "value"],
            },
          ],
          order: [[{ model: Thickness, as: "thickness" }, "value", "ASC"]],
        }),
      ]);

      return res.json({
        success: true,
        uoms,
        thicknesses,
      });
    } catch (error) {
      console.error(error);

      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
























  static async getQuotationView(req, res, next) {
    try {
      const getloginuserRole = req.user.roles;
      const { quotationId, uuid } = req.params;

      const quotation = await QuotationService.getQuotationByIdAndUuid(
        quotationId,
        uuid,
      );

      return res.render("quotation/quotation-view", {
        quotation, getloginuserRole
        ,
        isPrint: req.query.print === "true",
      });
    } catch (error) {
      next(error);
    }
  }


  static async approvedQuotation(req, res, next) {
    try {
      const { quotationId, uuid } = req.params;

      await QuotationService.toggleQuotationApproval(quotationId, uuid);

      return res.redirect(`/quotation/view/${quotationId}/${uuid}`);
    } catch (error) {
      next(error);
    }
  }


}

module.exports = QuotationController;
