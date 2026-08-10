
const ApiResponse = require("../../../utils/ApiResponse");
const HTTP_STATUS = require("../../../constants/httpStatus");

class LeaveService {
  static async leaveListPage() {
    return {
      title: "Leave Management",
      response: new ApiResponse(
        HTTP_STATUS.OK,
        "Leave page loaded successfully"
      ),
    };
  }
}

module.exports = LeaveService;