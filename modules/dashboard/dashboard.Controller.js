const DashboardService = require("./dashboard.Service");

class DashboardController {

  static async dashboardPage(req, res, next) {
    try {
      const role = req.user.roles?.[0];
      const loginUserId = req.user.id;
      let view = "";
      let dashboardData = {};

      switch (role) {
        case "SUPER_ADMIN":
          dashboardData = await DashboardService.adminDashboard(loginUserId);
          view = "dashboard/adminDashboard";
          break;

        case "ACCOUNTANT":
          dashboardData = await DashboardService.accountDashboard(loginUserId);
          view = "dashboard/accountsDashboard";
          break;

        case "SALES":
          dashboardData = await DashboardService.salesDashboard(loginUserId);
          view = "dashboard/salesDashboard";
          break;

        case "HR":
          dashboardData = await DashboardService.hrDashboard(loginUserId);
          view = "dashboard/hrDashboard";
          break;

        case "PRODUCTION":
          dashboardData = await DashboardService.productionDashboard(loginUserId);
          view = "dashboard/productionDashboard";
          break;

        default:
          return res.status(403).render("errors/403");
      }

      return res.render(view, {
        user: req.user,
        ...dashboardData,
      });
    } catch (error) {
      next(error);
    }
  }


  static async accountsDashboard(req, res, next) {
    try {
      // const dashboardPageData = await DashboardService.accountdashboardPage();


      return res.render("dashboard/accountDashboard.ejs", {
        ...dashboardPageData,
      });
    } catch (error) {
      next(error);
    }
  }
}



module.exports = DashboardController;