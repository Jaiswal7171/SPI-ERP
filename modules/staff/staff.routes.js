const express = require("express");
const router = express.Router();

const StaffController = require("./staff.Controller");
const LeavesController = require("./leaves/leaves.Controller");
const DocumentationController = require("./documentation/documentation.controller");

const UploadMiddleware = require("../../middlewares/upload.middleware");
const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

// Apply authentication to all staff routes
router.use(authMiddleware);

// ================================= Staff =================================

router.get(
    "/",
    permissionMiddleware("STAFF_VIEW"),
    StaffController.staffViewPage
);

router.get(
    "/create",
    permissionMiddleware("STAFF_CREATE"),
    StaffController.createPage
);

router.post(
    "/save-staff",
    permissionMiddleware("STAFF_CREATE"),
    UploadMiddleware.uploadSingleImage("avatar"),
    StaffController.saveStaffDetails
);

router.get(
    "/edit/:uuid",
    permissionMiddleware("STAFF_EDIT"),
    StaffController.editPage
);



router.post(
    "/update/:uuid",
    permissionMiddleware("STAFF_EDIT"),
    UploadMiddleware.uploadSingleImage("avatar"),
    StaffController.update
);



router.get(
    "/profile/:uuid",
    permissionMiddleware("STAFF_VIEW"),
    StaffController.staffProfile
);

// ================================= Leave =================================


module.exports = router;