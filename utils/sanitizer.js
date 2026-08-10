/**
 * Production-ready request sanitizer.
 * - Trims strings
 * - Supports nested objects and arrays
 * - Skips sensitive fields
 */

const EXCLUDED_FIELDS = new Set([
    "password",
    "confirm_password",
    "current_password",
    "new_password",
    "token",
    "access_token",
    "refresh_token",
]);

function sanitize(value, key = "") {
    if (value === null || value === undefined) {
        return value;
    }

    if (typeof value === "string") {
        return EXCLUDED_FIELDS.has(key)
            ? value
            : value.trim();
    }

    if (Array.isArray(value)) {
        return value.map((item) => sanitize(item));
    }

    if (typeof value === "object") {
        const result = {};

        for (const [childKey, childValue] of Object.entries(value)) {
            result[childKey] = sanitize(childValue, childKey);
        }

        return result;
    }

    return value;
}

module.exports = {
    sanitize,
};