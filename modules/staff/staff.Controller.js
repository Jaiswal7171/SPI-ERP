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




  static async editPage(req, res) {
    try {
      const data = await StaffService.editPageStaffPage(req.params.uuid);
      res.render("staff/staff-edit", data);

    } catch (error) {
      console.error("EDIT STAFF ERROR:", error);

      res.status(500).json({
        success: false,
        message: error.message,
        errors: [],
      });
    }
  }




  // update
  static async update(req, res, next) {
    try {
      const staffData = { ...req.body };

      if (req.file) {
        staffData.avatar = `/assets/images/staff/${req.file.filename}`;
      }

      await StaffService.update(req.params.uuid, staffData);

      return res.redirect("/staff");
    } catch (error) {
      next(error);
    }
  }





  static staffProfile = asyncHandler(async (req, res) => {
    const { uuid } = req.params;
    const pageData = await StaffService.staffProfile(uuid);
    return res.render("staff/staff-profile", pageData);
  });






}

module.exports = StaffController;