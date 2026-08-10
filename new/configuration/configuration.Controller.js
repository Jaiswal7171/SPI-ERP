const ConfigurationService = require("./configuration.service");
const ApiResponse = require("../../utils/ApiResponse");
const asyncHandler = require("../../utils/AsyncHandler");
const HTTP_STATUS = require("../../constants/httpStatus");

class ConfigurationController {


  static configurationPage = asyncHandler(async (req, res) => {


    return res.render(
      "configuration/configuration-view.ejs"

    );

  });






}


module.exports = ConfigurationController;