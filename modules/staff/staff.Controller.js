const StaffService = require("./staff.Service");
const ApiResponse = require("../../utils/ApiResponse");
const asyncHandler = require("../../utils/AsyncHandler");
const HTTP_STATUS = require("../../constants/httpStatus");

class StaffController {



  static staffViewPage = asyncHandler(async (req, res) => {
    console.log(req.user.id)
    const pageData = await StaffService.staffPage();
    return res.render("staff/staff-view", pageData);
  });



  static createPage = asyncHandler(async (req, res) => {
    const createStaffPageData = await StaffService.staffCreatePage();

    return res.render("staff/staff-create", {
      ...createStaffPageData,
      errors: {},
      old: {},
    });
  });








  static saveStaffDetails = asyncHandler(async (req, res) => {
    const payload = {
      ...req.body,
    };

    if (req.file) {
      payload.avatar = `/assets/images/staff/${req.file.filename}`;
    }
    const staff = await StaffService.saveStaff(payload);
    res.redirect("/staff");
  });




  static editPage = asyncHandler(async (req, res) => {
    const { uuid } = req.params;

    const pageData = await StaffService.editPageStaffPage(uuid);

    return res.render("staff/staff-edit", {
      ...pageData,
      errors: {},
      old: {},
    });
  });



  static staffProfile = asyncHandler(async (req, res) => {
    const { uuid } = req.params;
    const pageData = await StaffService.staffProfile(uuid);
    return res.render("staff/staff-profile", pageData);
  });






}

module.exports = StaffController;