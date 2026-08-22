const { Op, fn, col } = require("sequelize");

const { Invoice, Lead, Staff,
  InvoiceItem, StockItem,
  QuotationItemHeading, Expense, ExpenseCategory, PurchaseInvoice, Sequelize, BankTransactionDetail, PurchaseInvoiceItem, Quotation, QuotationItem, DeliveryChallan, LeadFollowUp } = require("../../models");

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





  static async getProfitLoss() {
    const [salesInvoices, purchaseInvoices, expenses] =
      await Promise.all([
        Invoice.findAll({
          attributes: ["id", "grand_total_amount"],
          raw: true,
        }),

        PurchaseInvoice.findAll({
          attributes: ["id", "grand_total"],
          raw: true,
        }),

        Expense.findAll({
          attributes: [
            "expense_category_id",
            [Sequelize.fn("SUM", Sequelize.col("amount")), "total_amount"],
            [Sequelize.fn("COUNT", Sequelize.col("Expense.id")), "expense_count"],
          ],
          include: [
            {
              model: ExpenseCategory,
              as: "category",
              attributes: ["id", "category_name", "category_code"],
            },
          ],
          group: ["expense_category_id", "category.id"],
          raw: true,
          nest: true,
        }),
      ]);

    // -------------------------
    // Payments
    // -------------------------

    const [salesPayments, purchasePayments] = await Promise.all([
      BankTransactionDetail.findAll({
        attributes: [
          "sales_invoice_id",
          [Sequelize.fn("SUM", Sequelize.col("amount")), "paid_amount"],
        ],
        where: {
          sales_invoice_id: {
            [Op.in]: salesInvoices.map((invoice) => invoice.id),
          },
          transaction_type: "BANK_RECEIPT",
        },
        group: ["sales_invoice_id"],
        raw: true,
      }),

      BankTransactionDetail.findAll({
        attributes: [
          "purchase_invoice_id",
          [Sequelize.fn("SUM", Sequelize.col("amount")), "paid_amount"],
        ],
        where: {
          purchase_invoice_id: {
            [Op.in]: purchaseInvoices.map((invoice) => invoice.id),
          },
          transaction_type: "BANK_PAYMENT",
        },
        group: ["purchase_invoice_id"],
        raw: true,
      }),
    ]);

    const salesPaid = Object.fromEntries(
      salesPayments.map((row) => [
        row.sales_invoice_id,
        Number(row.paid_amount || 0),
      ])
    );

    const purchasePaid = Object.fromEntries(
      purchasePayments.map((row) => [
        row.purchase_invoice_id,
        Number(row.paid_amount || 0),
      ])
    );

    // -------------------------
    // Sales
    // -------------------------

    const salesInvoiceAmount = salesInvoices.reduce(
      (sum, invoice) =>
        sum + Number(invoice.grand_total_amount || 0),
      0
    );

    const salesOutstanding = salesInvoices.reduce(
      (sum, invoice) => {
        const total = Number(invoice.grand_total_amount || 0);
        const paid = salesPaid[invoice.id] || 0;

        return sum + Math.max(total - paid, 0);
      },
      0
    );

    const salesReturnsDiscounts = 0;

    const netRevenue =
      salesInvoiceAmount - salesReturnsDiscounts;

    // -------------------------
    // Purchases
    // -------------------------

    const purchaseInvoiceAmount = purchaseInvoices.reduce(
      (sum, invoice) =>
        sum + Number(invoice.grand_total || 0),
      0
    );

    const purchaseOutstanding = purchaseInvoices.reduce(
      (sum, invoice) => {
        const total = Number(invoice.grand_total || 0);
        const paid = purchasePaid[invoice.id] || 0;

        return sum + Math.max(total - paid, 0);
      },
      0
    );

    // -------------------------
    // Expenses
    // -------------------------

    const expenseData = expenses.map((row) => ({
      category_id: row.expense_category_id,
      category_name:
        row.category?.category_name || "Uncategorized",
      category_code:
        row.category?.category_code || null,
      total_amount: Number(row.total_amount || 0),
      expense_count: Number(row.expense_count || 0),
    }));

    const totalExpenses = expenseData.reduce(
      (sum, expense) =>
        sum + expense.total_amount,
      0
    );

    // -------------------------
    // COGS
    // -------------------------

    // Temporary hardcoded value.
    // Replace with actual COGS calculation later.
    const cogs = 500000;

    // -------------------------
    // Gross Profit
    // -------------------------

    const grossProfit =
      netRevenue - cogs;

    // -------------------------
    // Profit Margins
    // -------------------------

    const grossMargin =
      netRevenue > 0
        ? (grossProfit / netRevenue) * 100
        : 0;

    // -------------------------
    // Net Profit / Loss
    // -------------------------

    const netProfitLoss =
      grossProfit - totalExpenses;

    const netProfitMargin =
      netRevenue > 0
        ? (netProfitLoss / netRevenue) * 100
        : 0;

    // -------------------------
    // Final Result
    // -------------------------

    return {
      sales: {
        invoice_count: salesInvoices.length,
        invoice_amount: salesInvoiceAmount,
        outstanding: salesOutstanding,
        returns_discounts: salesReturnsDiscounts,
        net_revenue: netRevenue,
      },

      purchases: {
        invoice_count: purchaseInvoices.length,
        invoice_amount: purchaseInvoiceAmount,
        outstanding: purchaseOutstanding,
      },

      cogs,

      gross_profit: grossProfit,

      expenses: {
        total_amount: totalExpenses,
        categories: expenseData,
      },

      profitability: {
        gross_profit: grossProfit,
        gross_margin: grossMargin,
        operating_expenses: totalExpenses,
        net_profit: netProfitLoss,
        net_profit_margin: netProfitMargin,
      },

      net_profit_loss: netProfitLoss,
    };
  }
}

module.exports = RevenueService;