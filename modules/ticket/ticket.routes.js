const router = require("express").Router();

const TicketController = require("./ticket.Controller");

const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

router.use(authMiddleware);

router.get(
    "/",
    permissionMiddleware("TICKET_VIEW"),
    TicketController.ticketPage
);

module.exports = router;