const ProductionOrdersService = require("./productionOrders.Service");
const ProductionOrderPdfService = require("./productionOrders.pdf.service");

class ProductionOrdersController {




  static async downloadPDF(req, res, next) {
    try {
      const { orderId, uuid } = req.params;

      if (!Number.isInteger(Number(orderId))) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          "Invalid production order id"
        );
      }

      const productionOrder =
        await ProductionOrdersService.getProductionOrderByIdPdf(
          Number(orderId),
          uuid
        );

      const pdfBuffer = await ProductionOrderPdfService.generate(
        productionOrder
      );

      const fileName = `PO-${(productionOrder.quotation_no || "")
        .replace(/^QTN\//, "")}`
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










  static async productionOrdersPage(req, res, next) {
    try {
      const { id, uuid } = req.params;

      const quotation =
        await ProductionOrdersService.productionorderView(id, uuid);

      return res.render("productionOrders/productionOrder-view", {
        quotation,
        id,
        uuid
      });

    } catch (error) {
      next(error);
    }
  }














  static async productionOrdersList(req, res, next) {
    try {
      const loggedInUserId = req.user.id;
      const loggedInUserRole = req.user.roles?.[0];

      const filters = {
        start_date: req.query.start_date || "",
        end_date: req.query.end_date || "",
        processing_status: req.query.processing_status || "",
      };

      const quotations =
        await ProductionOrdersService.productionOrdersList(
          loggedInUserId,
          loggedInUserRole,
          filters
        );

      return res.render("productionOrders/productionOrder-list", {
        quotations,
        filters,
        filteredRecords: quotations.length,
      });
    } catch (error) {
      return next(error);
    }
  }








  static async updateProductionStatus(req, res, next) {
    try {
      const { id, uuid } = req.params;
      const { status } = req.query;

      await ProductionOrdersService.updateProductionStatus(
        id,
        uuid,
        status
      );

      return res.redirect(`/order-processing/view/${id}/${uuid}`);
    } catch (error) {
      next(error);
    }
  }



  static async deduct(req, res, next) {
    try {
      const { id, uuid } = req.params;
      const { status } = req.query;

    const data =   await ProductionOrdersService.deduct(
        id,
        uuid,
        status
      );
      console.log(data)

      return res.redirect(`/order-processing/view/${id}/${uuid}`);
    } catch (error) {
      next(error);
    }
  }





}

module.exports = ProductionOrdersController;