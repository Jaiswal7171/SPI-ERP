const { sanitize } = require("../utils/sanitizer");

module.exports = (req, res, next) => {
    req.body = sanitize(req.body);
    req.query = sanitize(req.query);

    next();
};