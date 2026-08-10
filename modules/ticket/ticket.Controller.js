
const TicketService = require("./ticket.Service");

class TicketController {
  static async ticketPage(req, res, next) {
    try {
      const ticketPageData = await TicketService.ticketPage();

      return res.render("ticket/ticket-view", ticketPageData);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TicketController;