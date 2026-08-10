const router = require("express").Router();
const ProfileController = require("./profile.Controller");

const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

router.get(
    "/",
    authMiddleware,
    permissionMiddleware("PROFILE_VIEW"),
    ProfileController.getProfilesView
);

router.post(
    "/update",
    authMiddleware,
    permissionMiddleware("PROFILE_EDIT"),
    ProfileController.updateProfile,
    ProfileController.updateStaff
);

module.exports = router;