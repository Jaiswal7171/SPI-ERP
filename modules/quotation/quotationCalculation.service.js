const math = require("mathjs");

/*
ONLY responsibility:
- evaluate formulas safely
*/

class QuotationCalculationService {

    static calculate(formula, variables) {

        if (!formula) return 0;

        try {
            return math.evaluate(formula, variables);
        } catch (err) {
            console.error("Formula Error:", formula, err.message);
            return 0;
        }
    }
}

module.exports = QuotationCalculationService;