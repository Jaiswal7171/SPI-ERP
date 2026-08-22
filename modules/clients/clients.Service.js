const { Invoice, Lead, Staff } = require("../../models");

const ApiResponse = require("../../utils/ApiResponse");
const HTTP_STATUS = require("../../constants/httpStatus");

class ClientService {


  static async getClientsView() {
    const invoices = await Invoice.findAll({
      attributes: ["lead_id"],

      include: [
        {
          model: Lead,
          as: "lead",
          required: true,
          attributes: [
            "id",
            "uuid",
            "lead_name",
            "contact_person_name",
            "email",
            "country_code",
            "phone_number",
            "gst_no",
            "country",
            "city",
            "address",
            "industry",
            "alternate_country_code",
            "alternate_phone_number",
            "lead_status",
            "created_at",
          ],
        },
        {
          model: Staff,
          as: "staff",
          required: false,
          attributes: [
            "id",
            "first_name",
            "last_name",
          ],
        },
      ],

      order: [["lead_id", "DESC"]],
    });

    const clients = [
      ...new Map(
        invoices.map((invoice) => [
          invoice.lead_id,
          invoice,
        ])
      ).values(),
    ];



    return new ApiResponse(
      HTTP_STATUS.OK,
      "Clients fetched successfully.",
      {
        title: "Clients",
        clients,
      }
    );
  }

  static async getInvoiceByUuid(uuid) {
    return await Invoice.findAll({
      where: {
        uuid: uuid,
      },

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
            "uuid",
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
    });
  }


  static async getInvoicesByLeadId(lead_id) {
    return await Invoice.findAll({
      where: {
        lead_id: lead_id,
      },

      attributes: [
        "id",
        "uuid",
        "lead_id",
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
            "uuid",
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

module.exports = ClientService;