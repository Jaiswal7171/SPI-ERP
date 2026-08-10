const { Op, fn, col } = require("sequelize");

const { Invoice, Lead, Staff, Quotation, QuotationItem, DeliveryChallan, LeadFollowUp } = require("../../models");

class RevenueService {
  static async getRevenueStats(year) {
    const startDate = new Date(`${year}-01-01`);
    const endDate = new Date(`${year + 1}-01-01`);

    const whereCondition = {
      created_at: {
        [Op.gte]: startDate,
        [Op.lt]: endDate,
      },
    };

    const [
      totalLeads,
      freshLeads,
      connectedLeads,
      convertedLeads,
      notInterestedLeads,
      followupCompleted,
      followupCanceled,
      followupConverted,
      followupNotInterested,
      uniqueInvoiceLeads,
      invoiceTotals,
      staffSalary,
      ordersProcessing,
      ordersCompleted,
      ordersPending,
      ordersCanceled,
      quotationItems,
      totalChallans,
      totalInvoices,
    ] = await Promise.all([
      // Total leads
      Lead.count({ where: whereCondition }),

      // Fresh leads
      Lead.count({ where: { ...whereCondition, lead_status: "fresh" } }),

      // Connected leads
      Lead.count({ where: { ...whereCondition, lead_status: "connected" } }),

      // Converted leads
      Lead.count({ where: { ...whereCondition, lead_status: "converted_to_client" } }),

      // Not interested leads
      Lead.count({ where: { ...whereCondition, lead_status: "not_interested" } }),

      // Completed followups
      LeadFollowUp.count({ where: { ...whereCondition, status: "completed" } }),

      // Canceled followups
      LeadFollowUp.count({ where: { ...whereCondition, status: "canceled" } }),

      // Converted followups
      LeadFollowUp.count({ where: { ...whereCondition, status: "converted_to_client" } }),

      // Not interested followups
      LeadFollowUp.count({ where: { ...whereCondition, status: "not_interested" } }),

      // Unique invoice leads
      Invoice.count({
        distinct: true,
        col: "lead_id",
        where: whereCondition,
      }),

      // Invoice totals
      Invoice.findOne({
        attributes: [
          [fn("SUM", col("grand_total_amount")), "totalRevenue"],
          [fn("SUM", col("gst_total_amount")), "totalGST"],
        ],
        where: whereCondition,
        raw: true,
      }),

      // Staff salary
      Staff.findOne({
        attributes: [[fn("SUM", col("salary")), "totalSalary"]],
        raw: true,
      }),

      // Processing orders
      Quotation.count({
        where: { ...whereCondition, processing_status: "processing" },
      }),

      // Completed orders
      Quotation.count({
        where: { ...whereCondition, processing_status: "completed" },
      }),

      // Pending orders
      Quotation.count({
        where: { ...whereCondition, processing_status: "pending" },
      }),

      // Canceled orders
      Quotation.count({
        where: { ...whereCondition, processing_status: "canceled" },
      }),

      // Total quotation items
      QuotationItem.count({
        where: whereCondition,
      }),

      // Total challans
      DeliveryChallan.count({
        where: whereCondition,
      }),

      // Total invoices
      Invoice.count({
        where: whereCondition,
      }),
    ]);

    return {
      totalLeads,
      freshLeads,
      connectedLeads,
      convertedLeads,
      notInterestedLeads,

      followupCompleted,
      followupCanceled,
      followupConverted,
      followupNotInterested,

      uniqueInvoiceLeads,

      totalRevenue: Number(invoiceTotals?.totalRevenue || 0),
      totalGST: Number(invoiceTotals?.totalGST || 0),

      totalSalary: Number(staffSalary?.totalSalary || 0),

      ordersCompleted,
      ordersPending,
      ordersCanceled,
      ordersProcessing,

      quotationItems,
      totalChallans,
      totalInvoices,
    };
  }
}

module.exports = RevenueService;