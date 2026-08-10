// modules/leaves/leaves.controller.js

const LeaveService = require("./leaves.Service");
const ApiResponse = require("../../../utils/ApiResponse");
const asyncHandler = require("../../../utils/AsyncHandler");
const HTTP_STATUS = require("../../../constants/httpStatus");

class LeavesController {
  static leaveListPage = asyncHandler(async (req, res) => {
    const pageData = await LeaveService.leaveListPage();

    return res
      .status(HTTP_STATUS.OK)
      .render("staff/leaves/leave-list", pageData);
  });
}

module.exports = LeavesController;