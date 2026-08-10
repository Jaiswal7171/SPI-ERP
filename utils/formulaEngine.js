"use strict";


class FormulaEngine {
    static evaluate(formula, data) {
        if (!formula) return 0;

        let expr = formula;

        for (const key in data) {
            const value = Number(data[key] || 0);
            const regex = new RegExp(`\\b${key}\\b`, "g");
            expr = expr.replace(regex, value);
        }

        if (!/^[0-9+\-*/().\s]+$/.test(expr)) {
            throw new Error("Invalid formula: " + expr);
        }

        return Function(`return (${expr})`)();
    }
}

module.exports = FormulaEngine;