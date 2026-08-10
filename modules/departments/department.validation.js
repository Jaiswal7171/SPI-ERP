// department.validation.js

const Joi = require("joi");

class DepartmentValidation {
  static createDepartment = Joi.object({
    body: Joi.object({
      department_name: Joi.string()
        .trim()
        .min(2)
        .max(50)
        .pattern(/^[A-Za-z0-9 &()-]+$/)
        .required()
        .messages({
          "string.base": "Department name must be a string",
          "string.empty": "Department name is required",
          "string.min": "Department name must be at least 2 characters",
          "string.max": "Department name cannot exceed 50 characters",
          "string.pattern.base": "Department name contains invalid characters",
          "any.required": "Department name is required",
        }),
    }).required(),

    params: Joi.object({}),

    query: Joi.object({}),
  });

  static updateDepartment = Joi.object({
    body: Joi.object({
      department_name: Joi.string()
        .trim()
        .min(2)
        .max(50)
        .pattern(/^[A-Za-z0-9 &()-]+$/)
        .required(),
    }).required(),

    params: Joi.object({
      id: Joi.number().integer().positive().required(),
    }),

    query: Joi.object({}),
  });

  static getDepartmentById = Joi.object({
    body: Joi.object({}),

    params: Joi.object({
      id: Joi.number().integer().positive().required(),
    }),

    query: Joi.object({}),
  });

  static deleteDepartment = Joi.object({
    body: Joi.object({}),

    params: Joi.object({
      id: Joi.number().integer().positive().required(),
    }),

    query: Joi.object({}),
  });
}

module.exports = DepartmentValidation;
