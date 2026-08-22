const {
  sequelize,
  LeadsProject,
  Lead,
  State,
  Staff, // Fixed duplicate/typo (removed 'Staffs')
  LeadFollowUp,
  Quotation,
  Invoice,
  DeliveryChallan
} = require("../../models");



const ApiError = require("../../utils/ApiError");
const HTTP_STATUS = require("../../constants/httpStatus");
const { Op, fn, col, where } = require("sequelize");

class LeadService {


  static async checkUnique(field, value, leadId = null) {

    const allowedFields = [
      "email",
      "phone_number",
      "alternate_phone_number",
      "lead_name",
    ];

    if (!allowedFields.includes(field)) {
      throw new Error("Invalid field.");
    }

    value = (value || "").trim();

    if (!value) {
      return {
        unique: true,
        message: "",
      };
    }

    let condition;

    if (field === "email") {

      condition = where(
        fn("LOWER", col("email")),
        value.toLowerCase()
      );

    } else if (field === "lead_name") {

      // Trim + lowercase + collapse multiple spaces
      const normalizedValue = value
        .toLowerCase()
        .replace(/\s+/g, " ")
        .trim();

      condition = where(
        fn(
          "LOWER",
          fn(
            "TRIM",
            fn(
              "REGEXP_REPLACE",
              col("lead_name"),
              "\\s+",
              " "
            )
          )
        ),
        normalizedValue
      );

    } else {

      condition = {
        [field]: value,
      };

    }

    const exists = await Lead.findOne({
      where: condition,
      attributes: ["id"],
    });

    const messages = {
      email: "Email address already exists.",
      phone_number: "Phone number already exists.",
      alternate_phone_number: "Alternate phone number already exists.",
      lead_name: "Lead name already exists.",
    };

    return {
      unique: !exists,
      message: exists ? messages[field] : "",
    };
  }





  static async getLeadsViewData(
    getloginuserid,
    getloginuserRole,
    query = {}
  ) {
    const { start_date, end_date, lead_status } = query;

    const roles = Array.isArray(getloginuserRole)
      ? getloginuserRole
      : [getloginuserRole];

    const isSuperAdmin = roles.includes("SUPER_ADMIN");

    const where = {};

    if (!isSuperAdmin) {
      if (!getloginuserid) {
        throw new Error("Invalid login user.");
      }

      where.added_by = getloginuserid;
    }

    if (start_date && end_date) {
      where.created_at = {
        [Op.between]: [
          `${start_date} 00:00:00`,
          `${end_date} 23:59:59`,
        ],
      };
    } else if (start_date) {
      where.created_at = {
        [Op.between]: [
          `${start_date} 00:00:00`,
          `${start_date} 23:59:59`,
        ],
      };
    } else if (end_date) {
      where.created_at = {
        [Op.between]: [
          `${end_date} 00:00:00`,
          `${end_date} 23:59:59`,
        ],
      };
    }

    const leadWhere = {
      ...where,
    };

    if (lead_status) {
      leadWhere.lead_status = lead_status;
    }

    const [
      total,
      fresh,
      connected,
      converted,
      notInterested,
      leads,
      states,
    ] = await Promise.all([
      Lead.count({ where }),

      Lead.count({
        where: {
          ...where,
          lead_status: "fresh",
        },
      }),

      Lead.count({
        where: {
          ...where,
          lead_status: "connected",
        },
      }),

      Lead.count({
        where: {
          ...where,
          lead_status: "converted_to_client",
        },
      }),

      Lead.count({
        where: {
          ...where,
          lead_status: "not_interested",
        },
      }),

      Lead.findAll({
        where: leadWhere,
        attributes: [
          "id",
          "uuid",
          "lead_name",
          "budget_range",
          "country_code",
          "phone_number",
          "industry",
          "lead_source",
          "lead_status",
          "address",
          "state_id",
          "city",
          "added_by",
          "created_at",
        ],
        include: [
          {
            model: Staff,
            as: "creator",
            attributes: [
              "id",
              "first_name",
              "last_name",
            ],
          },
          {
            model: State,
            as: "state",
            attributes: [
              "id",
              "name",
            ],
          },
        ],
        order: [
          ["created_at", "DESC"],
        ],
      }),

      State.findAll({
        attributes: [
          "id",
          "name",
        ],
        order: [
          ["id", "ASC"],
        ],
      }),
    ]);

    return {
      title: "Lead Management",

      filters: {
        start_date: start_date || "",
        end_date: end_date || "",
        lead_status: lead_status || "",
      },

      filteredRecords: leads.length,

      leadStats: {
        total,
        fresh,
        connected,
        converted,
        notInterested,
      },

      leads,
      states,
    };
  }



  static async saveLeads(payload, getloginuserid) {
    const {
      lead_name,
      email,
      country_code,
      alternate_country_code,
      phone_number,
      alternate_phone_number,
      industry,
      contact_person_name,
      lead_source,
      lead_status,
      country,
      state_id,
      city,
      address,
      budget_range,
      requirement,
      notes,
    } = payload;

    const normalizedEmail = email?.trim().toLowerCase() || null;
    const normalizedPhone = phone_number?.trim() || null;

    const [
      emailExists,
      phoneExists,
    ] = await Promise.all([
      normalizedEmail
        ? Lead.findOne({ where: { email: normalizedEmail } })
        : null,

      normalizedPhone
        ? Lead.findOne({ where: { phone_number: normalizedPhone } })
        : null,
    ]);

    if (emailExists) {
      throw new ApiError(409, "Email already exists");
    }

    if (phoneExists) {
      throw new ApiError(409, "Phone number already exists");
    }
    return Lead.create({
      lead_name,
      email: normalizedEmail,
      country_code: country_code || null,
      alternate_country_code: alternate_country_code || null,
      phone_number: normalizedPhone,
      alternate_phone_number: alternate_phone_number || null,
      industry,
      contact_person_name: contact_person_name || null,
      lead_source,
      lead_status,
      country,
      state_id,
      city,
      address: address || null,
      budget_range: budget_range || null,
      requirement: requirement || null,
      notes: notes || null,
      added_by: getloginuserid,
    });
  }






  static async getFollowUpMeetingsViewData(loginUserId, role, filters = {}) {

    const {
      status,
      followup_mode,
      start_date,
      end_date,
    } = filters;

    const where = {};

    if (status) {
      where.status = status;
    }

    if (followup_mode) {
      where.followup_mode = followup_mode;
    }

    if (start_date && end_date) {
      where.followup_date = {
        [Op.between]: [start_date, end_date],
      };
    } else if (start_date) {
      where.followup_date = {
        [Op.gte]: start_date,
      };
    } else if (end_date) {
      where.followup_date = {
        [Op.lte]: end_date,
      };
    }

    const { count, rows } = await LeadFollowUp.findAndCountAll({
      where,

      include: [
        {
          model: Lead,
          as: "lead",
          attributes: [
            "id",
            "uuid",
            "lead_name",
            "added_by",
          ],

          ...(role !== "SUPER_ADMIN"
            ? {
              where: {
                added_by: loginUserId,
              },
            }
            : {}),

          include: [
            {
              model: Staff,
              as: "creator",
              attributes: [
                "id",
                "first_name",
                "last_name",
              ],
            },
          ],
        },
      ],

      order: [["created_at", "DESC"]],
    });

    return {
      followups: rows,
      filteredRecords: count,
      filters: {
        status: status || "",
        followup_mode: followup_mode || "",
        start_date: start_date || "",
        end_date: end_date || "",
      },
    };
  }
















  static async getLeadProfileByUuid(uuid) {
    if (!uuid) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "UUID is required");
    }

    const lead = await Lead.findOne({
      where: { uuid },
      include: [
        {
          model: Staff,
          as: "creator",
          attributes: ["id", "first_name", "last_name"],
        },
        {
          model: State,
          as: "state",
          attributes: ["id", "name"],
        },
      ],
    });

    if (!lead) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, "Lead not found");
    }

    const [followUps, quotations, deliveryChallans, invoices] = await Promise.all([
      LeadFollowUp.findAll({
        attributes: [
          "id",
          "uuid",
          "followup_date",
          "followup_time",

          "remarks",
          "created_at",
        ],
        where: { lead_id: lead.id },
        order: [["created_at", "DESC"]],
      }),

      Quotation.findAll({
        attributes: [
          "id",
          "uuid",
          "quotation_no",
          "quotation_date",
          "created_at",
        ],
        where: { lead_id: lead.id },
        order: [["created_at", "DESC"]],
      }),

      DeliveryChallan.findAll({
        attributes: [
          "id",
          "uuid",
          "challan_no",
          "challan_date",
          "created_at",
        ],
        where: { lead_id: lead.id },
        order: [["created_at", "DESC"]],
      }),

      Invoice.findAll({
        attributes: [
          "id",
          "uuid",
          "invoice_no",
          "invoice_date",
          "created_at",
        ],
        where: { lead_id: lead.id },
        order: [["created_at", "DESC"]],
      }),
    ]);

    const leadHistory = [];

    // Lead Created
    leadHistory.push({
      date: lead.created_at,
      document_date: lead.created_at,
      title: "Lead Created",
      color: "primary",
      description: `Lead created by ${lead.creator
        ? `${lead.creator.first_name} ${lead.creator.last_name || ""}`.trim()
        : "System"
        }. Lead Source: ${lead.lead_source || "N/A"}`,
    });

    // Follow-ups
    followUps.forEach((item) => {
      leadHistory.push({
        date: item.created_at,
        document_date: item.followup_date,
        title: `Follow-up`,
        color: "success",
        description: item.remarks || "Follow-up has been added.",
      });
    });

    // Quotations
    quotations.forEach((item) => {
      leadHistory.push({
        date: item.created_at,
        document_date: item.quotation_date,
        title: "Quotation Created",
        color: "warning",
        description: `Quotation No: ${item.quotation_no}`,
      });
    });

    // Delivery Challans
    deliveryChallans.forEach((item) => {
      leadHistory.push({
        date: item.created_at,
        document_date: item.challan_date,
        title: "Delivery Challan Created",
        color: "danger",
        description: `Challan No: ${item.challan_no}`,
      });
    });

    // Invoices
    invoices.forEach((item) => {
      leadHistory.push({
        date: item.created_at,
        document_date: item.invoice_date,
        title: "Invoice Created",
        color: "secondary",
        description: `Invoice No: ${item.invoice_no}`,
      });
    });

    leadHistory.sort((a, b) => new Date(b.date) - new Date(a.date));

    return {
      lead,
      leadHistory,
    };
  }








  static async saveFollowups(payload, loginUserId) {
    const {
      lead_id,
      title,
      followup_date,
      followup_time,
      followup_mode,
      status,
      remarks,
    } = payload;

    const data = {
      lead_id,
      title: title?.trim() || null,
      followup_date,
      followup_time: followup_time || null,
      followup_mode: followup_mode?.trim() || "call",
      status,
      remarks: remarks?.trim() || null,

    };

    return await LeadFollowUp.create(data);
  }




























  static async getById(id) {

    return await Lead.findOne({
      where: {
        id: id
      }
    });

  }









  static async updateLead(data) {

    if (!data.lead_id) {
      throw new Error("Lead ID is required for update");
    }

    const { lead_id, ...updateData } = data;

    return await Lead.update(
      updateData,
      {
        where: {
          id: lead_id
        }
      }
    );

  }














  static async updateStatus({ id, status }) {
    return await LeadFollowUp.update(
      { status },
      { where: { id } }
    );
  }


  static async deleteFollowUp(id) {

    const followUp = await LeadFollowUp.findByPk(id);

    if (!followUp) {
      throw new Error("Follow-up not found.");
    }

    await followUp.destroy(); // Soft Delete (updates deleted_at)

    return true;
  }



  static async leadProjectGetAll(leadId) {
    return await LeadsProject.findAll({
      where: {
        lead_id: leadId,
      },
      order: [["id", "ASC"]],
    });
  }


  static async saveLeadProjects(
    leadId,
    projectIds = [],
    projectNames = []
  ) {
    if (!leadId) {
      throw new Error("Lead ID is required");
    }

    for (let i = 0; i < projectNames.length; i++) {
      const projectName = projectNames[i]?.trim();
      const projectId = projectIds[i];

      if (!projectName) {
        continue;
      }

      // Update existing project
      if (projectId) {
        const [updated] = await LeadsProject.update(
          {
            project_name: projectName,
          },
          {
            where: {
              id: projectId,
              lead_id: leadId,
            },
          }
        );

        if (!updated) {
          throw new Error("Project not found");
        }

        continue;
      }

      // Create new project
      await LeadsProject.create({
        lead_id: leadId,
        project_name: projectName,
      });
    }
  }


  static async deleteLeadProject(leadId, projectId) {
    const project = await LeadsProject.findOne({
      where: {
        id: projectId,
        lead_id: leadId,
      },
    });

    if (!project) {
      throw new Error("Project not found");
    }

    await project.destroy();

    return true;
  }




}

module.exports = LeadService;
