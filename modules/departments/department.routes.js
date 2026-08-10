const router = require("express").Router();

const DepartmentController = require("./department.Controller");

const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

const DepartmentValidation = require("./department.validation");
const validate = require("../../middlewares/validate");


router.get(
    "/",
    authMiddleware,
    permissionMiddleware("DEPARTMENT_VIEW"),
    DepartmentController.getDepartmentsView
);




router.post(
    "/save-department",
    authMiddleware,
    permissionMiddleware("DEPARTMENT_CREATE"),
    DepartmentController.createDepartment
);



router.post(
    "/department/check-name",
    authMiddleware,
    DepartmentController.checkDepartmentName
);


module.exports = router;