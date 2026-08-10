const {
    ValidationError,
    UniqueConstraintError,
} = require("sequelize");

const ApiError = require("../utils/ApiError");
const HTTP_STATUS = require("../constants/httpStatus");

const errorMiddleware = (err, req, res, next) => {
    const isProd = process.env.NODE_ENV === "production";

    // 1. Keep the messy console log for your terminal so you don't lose debugging info
    console.error({
        message: err.message,
        url: req.originalUrl,
        method: req.method,
    });

    // Clean up EJS multi-line errors for the JSON response
    let cleanMessage = err.message || "Something went wrong";
    let errorLocation = null;

    if (cleanMessage.includes("Cannot read properties of undefined")) {
        // Extract just the clean error line out of EJS mess
        const lines = cleanMessage.split('\n');
        cleanMessage = lines[lines.length - 1] || cleanMessage;
        
        // Find the file path if it exists
        const fileMatch = err.stack && err.stack.match(/at eval \(([^)]+)\)/);
        if (fileMatch) errorLocation = fileMatch[1];
    }

    // ======================
    // UNIQUE CONSTRAINT ERROR
    // ======================
    if (err instanceof UniqueConstraintError) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
            success: false,
            message: "Duplicate value found",
            errors: (err.errors || []).map((e) => ({
                field: e.path || "unknown",
                message: e.message,
            })),
        });
    }

    // ======================
    // SEQUELIZE VALIDATION ERROR
    // ======================
    if (err instanceof ValidationError) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
            success: false,
            message: "Validation failed",
            errors: (err.errors || []).map((e) => ({
                field: e.path || "unknown",
                message: e.message,
            })),
        });
    }

    // ======================
    // CUSTOM API ERROR
    // ======================
    if (err instanceof ApiError) {
        return res.status(err.statusCode || HTTP_STATUS.BAD_REQUEST).json({
            success: false,
            message: err.message,
            errors: err.errors || [],
            ...(!isProd && { location: errorLocation })
        });
    }

    // ======================
    // UNKNOWN / SERVER ERROR
    // ======================
    return res
        .status(err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR)
        .json({
            success: false,
            message: isProd ? "Internal Server Error" : cleanMessage,
            errors: err.errors || [],
            // Instead of sending the giant messy stack object, we only send it if absolutely needed
            ...(!isProd && { 
                location: errorLocation || "Check your server terminal logs for full trace" 
            }),
        });
};

module.exports = errorMiddleware;