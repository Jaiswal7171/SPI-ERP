const router = require("express").Router();
const ConfigurationController = require("./configuration.Controller");

router.get("/", ConfigurationController.configurationPage);
// router.post("/save-product-category", ConfigurationController.saveProductCategory);


module.exports = router;