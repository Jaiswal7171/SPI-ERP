const RevenueService = require("./revenue.service");
const asyncHandler = require("../../utils/AsyncHandler");

class RevenueController {

  static getRevenuePage = asyncHandler(async (req, res) => {
    const currentYear = new Date().getFullYear();

    const yearParam = req.params.year;


    const selectedYear =
      yearParam && !isNaN(Number(yearParam))
        ? Number(yearParam)
        : currentYear;

    const revenueData = await RevenueService.getRevenueStats(selectedYear);

    const years = [
      currentYear,
      currentYear - 1,
      currentYear - 2
    ];

    return res.render("revenue/revenue-view", {
      revenueData,
      selectedYear,
      years
    });
  });


  static async getProfitLoss(req, res, next) {
    try {
      const { from_date, to_date } = req.query;

      const data = await RevenueService.getProfitLoss({
        from_date,
        to_date,
      });

      return res.render("revenue/profitLossPage", {
        data,
        from_date,
        to_date,
      });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = RevenueController;