const {
    ProductCalculationRule,
    ProductFormulaMapping,
    Formula
} = require("../../models");

/*
Loads rules into nested structure:
product -> uom -> thickness
*/

class RuleService {

    static async getNestedRuleMap() {

        const rules = await ProductCalculationRule.findAll({
            include: [{
                model: ProductFormulaMapping,
                as: "formulaMappings",
                include: [{
                    model: Formula,
                    as: "formula",
                    attributes: ["formula_code"]
                }]
            }]
        });

        const map = {};

        for (const rule of rules) {

            const p = Number(rule.product_id);
            const u = Number(rule.uom_id);
            const t = Number(rule.thickness_id);

            map[p] ??= {};
            map[p][u] ??= {};

            map[p][u][t] = {
                rule_id: rule.id,
                constant_value: Number(rule.constant_value || 0),
                formulas: {}
            };

            for (const m of rule.formulaMappings || []) {

                const role = m.formula_role?.toUpperCase();
                const code = m?.formula?.formula_code;

                if (role && code) {
                    map[p][u][t].formulas[role] = code;
                }
            }
        }

        return map;
    }
}

module.exports = RuleService;