const QuotationCalculationService = require("./quotationCalculation.service");

class QuotationEngineService {

    static calculate(rule, input) {

        const base = {
            LENGTH: input.LENGTH,
            WIDTH: input.WIDTH,
            QTY: input.QTY,
            RATE: input.RATE,
            THICKNESS: input.THICKNESS,
            CONSTANT: Number(rule?.constant_value || 0)
        };

        // WEIGHT (from DB formula)
        const weight = Number(
            QuotationCalculationService.calculate(
                rule?.formulas?.WEIGHT,
                {
                    ...base,
                    WEIGHT: 0
                }
            )
        ) || 0;

        // ✅ FINAL FIX HERE
        const amount = Number(weight || 0) * Number(input.RATE || 0);

        return {
            weight,
            amount
        };
    }
}

module.exports = QuotationEngineService;