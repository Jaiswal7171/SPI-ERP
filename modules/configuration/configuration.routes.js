const router = require("express").Router();
const ConfigurationController = require("./configuration.Controller");

const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

router.get("/", authMiddleware, permissionMiddleware("CONFIGURATION_VIEW"), ConfigurationController.configurationPage);
router.post("/check-unique", authMiddleware, permissionMiddleware("CONFIGURATION_VIEW"), ConfigurationController.checkUnique);




// ======================================== Quotation Heading ========================================


router.post("/save-quotationheading", authMiddleware, permissionMiddleware("CONFIGURATION_EDIT"), ConfigurationController.quotationheading);
router.get("/configuration/quotation-heading/:id", ConfigurationController.getQuotationHeadingById);
router.post("/configuration/update-quotation-heading/:id", authMiddleware, permissionMiddleware("CONFIGURATION_EDIT"), ConfigurationController.updateQuotationHeading);


// ======================================== Product ========================================

router.post("/save-product", authMiddleware, permissionMiddleware("CONFIGURATION_EDIT"), ConfigurationController.saveProduct);
router.get("/configuration/product/:id", ConfigurationController.getProductById);
router.post("/configuration/update-product/:id", ConfigurationController.updateProduct);


// ======================================== UOM ========================================

router.post("/uom/save", authMiddleware, permissionMiddleware("CONFIGURATION_EDIT"), ConfigurationController.saveUom);


// ======================================== Thickness ========================================

router.post("/thickness/save", authMiddleware, permissionMiddleware("CONFIGURATION_EDIT"), ConfigurationController.saveThickness);


// ======================================== Product Color ========================================

router.post("/product-color/save", authMiddleware, permissionMiddleware("CONFIGURATION_EDIT"), ConfigurationController.saveProductColor);



router.get("/formulas", authMiddleware, permissionMiddleware("CONFIGURATION_VIEW"), ConfigurationController.formulapage);





module.exports = router;