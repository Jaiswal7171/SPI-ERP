const DocumentationService = require("./documentation.service");
const ApiResponse = require("../../../utils/ApiResponse");
const asyncHandler = require("../../../utils/AsyncHandler");
const HTTP_STATUS = require("../../../constants/httpStatus");

class DocumentationController {

  static offerLetterList = asyncHandler(async (req, res) => {
    const pageData = await DocumentationService.offerLetterList();
    return res.status(HTTP_STATUS.OK).render(
      "staff/documentation/offerletter-list.ejs",
      pageData
    );
  });



}

module.exports = DocumentationController;