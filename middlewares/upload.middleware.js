const upload = require("../config/multer.config");

class UploadMiddleware {
  static uploadSingleImage(fieldName) {
    return upload.single(fieldName);
  }
}

module.exports = UploadMiddleware;