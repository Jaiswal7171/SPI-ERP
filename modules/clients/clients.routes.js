const router = require("express").Router();

const ClientController = require("./clients.Controller");

const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

router.get(
    "/",
    authMiddleware,
    permissionMiddleware("CLIENT_VIEW"),
    ClientController.getClientsView
);

router.get(
  "/clients/invoices/:lead_id",
  ClientController.getInvoicesByLeadId
);


module.exports = router;