const DepartmentService = require("./department.Service");
const ApiResponse = require("../../utils/ApiResponse");
const HTTP_STATUS = require("../../constants/httpStatus");
const asyncHandler = require("../../utils/AsyncHandler");


class DepartmentController {


  static async checkDepartmentName(req, res, next) {
    try {
      const { department_name } = req.body;

      if (!department_name) {
        return res.json({
          success: false,
          exists: false,
        });
      }

      const exists = await DepartmentService.checkDepartmentName(
        department_name
      );

      return res.json({
        success: true,
        exists,
      });
    } catch (error) {
      next(error);
    }
  }


  static getDepartmentsView = asyncHandler(async (req, res) => {
    const { status = "" } = req.query;
    const viewData = await DepartmentService.getDepartmentsViewData(status);
    return res.render("department/department-view", viewData);
  });



  static createDepartment = asyncHandler(async (req, res) => {
    await DepartmentService.createDepartment(req.body);
    return res.redirect("/departments");
  });








}

module.exports = DepartmentController;