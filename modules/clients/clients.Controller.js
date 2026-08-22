const ClientService = require("./clients.Service");
const asyncHandler = require("../../utils/AsyncHandler");

class ClientController {




  static getClientsView = asyncHandler(async (req, res) => {
    const getloginuserRole = req.user?.roles?.[0];

    const response = await ClientService.getClientsView();

    return res.render("clients/clients-view", {
      clients: response.data.clients,
      getloginuserRole
    });
  });




  static getInvoicesByLeadId = asyncHandler(async (req, res) => {
    const { lead_id } = req.params;

    const invoices = await ClientService.getInvoicesByLeadId(lead_id);

    return res.render("clients/invoices-view", {
      invoices,
    });
  });







}

module.exports = ClientController;