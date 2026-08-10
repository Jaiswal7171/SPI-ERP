const Joi = require("joi");

class StaffValidation {
  static createStaff = Joi.object({

    first_name: Joi.string()
      .trim()
      .min(2)
      .max(100)
      .pattern(/^[A-Za-z\s]+$/)
      .required(),

    middle_name: Joi.string()
      .trim()
      .min(2)
      .max(100)
      .pattern(/^[A-Za-z\s]+$/)
      .allow(null, ""),

    last_name: Joi.string()
      .trim()
      .min(2)
      .max(100)
      .pattern(/^[A-Za-z\s]+$/)
      .required(),

    employee_code: Joi.string()
      .trim()
      .min(2)
      .max(50)
      .pattern(/^[A-Za-z0-9_-]+$/)
      .required(),

    email: Joi.string()
      .trim()
      .lowercase()
      .email()
      .required(),

    phone_number: Joi.string()
      .trim()
      .pattern(/^[0-9+\-\s()]{7,20}$/)
      .required(),

    gender: Joi.string()
      .valid("male", "female", "other")
      .required(),

    // ✅ FIX: accept string OR date, then normalize later in service layer
    date_of_birth: Joi.alternatives()
      .try(Joi.string(), Joi.date())
      .required(),

    blood_group: Joi.string()
      .valid("A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-")
      .allow(null, ""),

    marital_status: Joi.string()
      .valid("single", "married", "divorced", "widowed")
      .allow(null, ""),

    city: Joi.string().trim().max(100).allow(null, ""),
    state: Joi.string().trim().max(100).allow(null, ""),
    country: Joi.string().trim().max(100).allow(null, ""),
    address: Joi.string().allow(null, ""),

    joining_date: Joi.alternatives()
      .try(Joi.string(), Joi.date())
      .required(),

    shift: Joi.string()
      .valid("morning", "evening", "night", "general")
      .allow(null, ""),

    work_mode: Joi.string()
      .valid("office", "remote", "hybrid")
      .allow(null, ""),


    department_id: Joi.alternatives()
      .try(Joi.string(), Joi.number().integer().positive())
      .allow(null, ""),

    employment_type: Joi.string()
      .valid("full_time", "part_time", "contract", "intern")
      .default("full_time"),

    employment_status: Joi.string()
      .valid("active", "inactive", "terminated", "resigned")
      .default("active"),

    role: Joi.string()
      .valid("admin", "hr", "staff", "manager")
      .default("staff"),

    // ❗ FIX: form sends string → allow coercion
    salary: Joi.alternatives()
      .try(Joi.string(), Joi.number().min(0))
      .default(0),

    reimbursement: Joi.alternatives()
      .try(Joi.string(), Joi.number().min(0))
      .default(0),

    bank_name: Joi.string().max(150).allow(null, ""),
    account_number: Joi.string().max(50).allow(null, ""),
    ifsc_swift_code: Joi.string().max(50).allow(null, ""),
    branch_name: Joi.string().max(150).allow(null, ""),

    emergency_contact_person_name: Joi.string().max(150).allow(null, ""),
    emergency_contact_person_number: Joi.string().max(20).allow(null, ""),
    emergency_contact_person_relation: Joi.string().max(50).allow(null, ""),
    emergency_contact_person_address: Joi.string().allow(null, ""),

    username: Joi.string()
      .trim()
      .min(3)
      .max(100)
      .required(),

    password_hash: Joi.string()
      .min(1)
      .max(255)
      .required(),

    status: Joi.boolean().default(true),

  })
  .unknown(true); // ⚠️ allow extra fields temporarily (dev mode only)
}

module.exports = StaffValidation;