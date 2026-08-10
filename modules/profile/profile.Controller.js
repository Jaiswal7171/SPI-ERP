const StaffService = require("../staff/staff.Service");
const ProfileService = require("./profile.Service");

class ProfileController {


  // View Profile
  static async getProfilesView(req, res, next) {
    try {
      const getloginuserId = req.user.id;

      const viewData = await ProfileService.getProfilesView(getloginuserId);

      return res.render("profiles/profiles-view", {
        getloginuserId,
        ...viewData,
      });
    } catch (error) {
      next(error);
    }
  }









  // Update Profile & Staff

  static async updateProfile(req, res, next) {
    try {
      await ProfileService.updateProfile(req.body);
      await ProfileService.updateStaff(req.body);
      return res.redirect("/profile");

    } catch (error) {
      next(error);
    }
  }






  static async updateStaff(req, res, next) {
    try {
      await ProfileService.updateStaff(req.body);

      return res.redirect("/profile");
    } catch (error) {
      return next(error);
    }
  }

}

module.exports = ProfileController;