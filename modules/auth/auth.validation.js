onst Joi = require("joi");

const noUrlString = (label, max) =>
    Joi.string()
    .trim()
    .min(1)
    .max(max)
    .pattern(/^(?!.*https?:\/\/)(?!.*www\.).*$/i)
    .required()
    .messages({
        "string.base": `${label} must be a string.`,
        "string.min": `${label} cannot be empty.`,
        "string.max": `${label} must be at most ${max} characters.`,
        "string.pattern.base": `${label} must not contain URLs.`,
        "any.required": `${label} is required.`,
    });

const passwordValidator = Joi.string()
    .min(5)
    .max(20)
    .pattern(/^(?=.*[a-z])/, "lowercase letter")
    .pattern(/^(?=.*[A-Z])/, "uppercase letter")
    .pattern(/^(?=.*\d)/, "number")
    .pattern(/^(?=.*[@$!%*?&#^()_+=\-[\]{};':"\\|,.<>/?])/, "special character")
    .required()
    .messages({
        "string.base": "Password must be a string.",
        "string.min": "Password must be at least 10 characters long.",
        "string.max": "Password must be at most 128 characters long.",
        "string.pattern.name": "Password must contain at least one {#name}.",
        "any.required": "Password is required.",
    });

const registerValidation = Joi.object({
    first_name: noUrlString("First name", 30),
    last_name: noUrlString("Last name", 30),

    email: Joi.string()
        .trim()
        .lowercase()
        .email({ tlds: { allow: false } })
        .max(254)
        .required()
        .messages({
            "string.email": "Email must be valid.",
            "string.max": "Email must be at most 254 characters.",
        }),

    password: passwordValidator,

    device_name: Joi.string()
        .trim()
        .min(1)
        .max(100)
        .pattern(/^(?!.*https?:\/\/)(?!.*www\.).*$/i)
        .optional()
        .messages({
            "string.max": "Device name must be at most 100 characters.",
            "string.pattern.base": "Device name must not contain URLs.",
        }),

    register_platform: Joi.string()
        .valid("web", "android", "ios")
        .optional(),
}).options({
    abortEarly: false,
    allowUnknown: false,
});


const loginValidation = Joi.object({
    email: Joi.string()
        .trim()
        .lowercase()
        .email({ tlds: { allow: false } })
        .max(254)
        .required()
        .messages({
            "string.email": "Email must be valid.",
            "string.max": "Email must be at most 254 characters.",
            "any.required": "Email is required.",
        }),
    password: Joi.string()
        .min(10)
        .max(128)
        .required()
        .messages({
            "string.min": "Password must be at least 10 characters long.",
            "string.max": "Password must be at most 128 characters long.",
            "any.required": "Password is required.",
        }),
}).options({ abortEarly: false, allowUnknown: false });


module.exports = {
    registerValidation,
    loginValidation
};