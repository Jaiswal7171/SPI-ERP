// src/middlewares/validate.js

module.exports = (schema) => {
    return (req, res, next) => {

        const { value, error } = schema.validate(
            {
                body: req.body,
                params: req.params,
                query: req.query
            },
            {
                abortEarly: false,
                stripUnknown: true
            }
        );

        if (error) {
            return res.status(422).json({
                success: false,
                message: "Validation Failed",
                errors: error.details.map(err => ({
                    field: err.path.join("."),
                    message: err.message
                }))
            });
        }

        req.body = value.body;
        req.params = value.params;
        req.query = value.query;

        next();
    };
};