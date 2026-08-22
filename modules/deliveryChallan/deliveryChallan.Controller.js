const DeliveryChallanService = require("./deliveryChallan.Service");
const DeliveryChallanPdfService = require("./deliveryChallan.pdf.service");
const DeliveryChallanPDFService = require("./deliveryChallan.pdf.service");

class DeliveryChallanController {

























  static async ChallanCreatePage(req, res, next) {
    try {
      const { id, uuid } = req.params;

      const pageData = await DeliveryChallanService.createPage(id, uuid);

      return res.render(
        "deliveryChallan/deliveryChallan-create",
        pageData
      );
    } catch (error) {
      next(error);
    }
  }







  static async ChallanSaveData(req, res, next) {

    try {

      const staffId = req.user.id;
      console.log(req.body)



      const result =
        await DeliveryChallanService.saveChallandata(
          req.body,
          staffId
        );



      return res.redirect(
        `/deliveryChallan/view/${result.id}/${result.uuid}`
      );


    } catch (error) {

      next(error);

    }

  }




  static async deliveryChallanView(req, res, next) {
    try {
      const { id, uuid } = req.params;
      const role = req.user.roles?.[0];

      const pageData = await DeliveryChallanService.viewDeliveryChallan({
        id,
        uuid,
      });

      return res.render(
        "deliveryChallan/deliveryChallan-view.ejs",
        {
          ...pageData,
          role,
        }
      );
    } catch (error) {
      next(error);
    }
  }



  static async deliveryChallanList(req, res, next) {
    try {
      const userId = req.user?.id || 1;

      const pageData = await DeliveryChallanService.deliveryChallanList(userId);

      return res.render("deliveryChallan/deliveryChallan-list.ejs", pageData);
    } catch (error) {
      next(error);
    }
  }






  static async downloadPDF(req, res, next) {
    try {
      const { id, uuid } = req.params;

      if (!Number.isInteger(Number(id))) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          "Invalid Delivery Challan ID."
        );
      }

      // Fetch Delivery Challan
      const result = await DeliveryChallanService.viewDeliveryChallan({
        id: Number(id),
        uuid,
      });

      // Generate PDF
      const pdfBuffer = await DeliveryChallanPDFService.generate(result);

      // Safe File Name
      const fileName = `Delivery-Challan-${result.deliveryChallan.challan_no}`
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



}

module.exports = DeliveryChallanController;