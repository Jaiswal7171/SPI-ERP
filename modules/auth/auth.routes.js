const router = require("express").Router();
const AuthController = require("./auth.Controller");

// pages
router.get("/", AuthController.loginPage);
router.post("/login", AuthController.loginUser);




router.get(
    "/logout",
    AuthController.logout
);



module.exports = router; ``