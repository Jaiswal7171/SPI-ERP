(() => {

    const DEBUG = true;

    const log = (...args) => DEBUG && console.log(...args);
    const error = (...args) => DEBUG && console.error(...args);

    /*
      ERP Calculator:
      1. Find rule from RULE_MAP (product → uom → thickness)
      2. Calculate WEIGHT using formula (DB)
      3. Calculate AMOUNT using:
         - DB formula if exists
         - otherwise default: WEIGHT × RATE
    */

    function getRule(row) {

        const productId = row.querySelector('[name="product_id[]"]')?.value;
        const uomId = row.querySelector('[name="uom_id[]"]')?.value;
        const thicknessId = row.querySelector('[name="thickness_id[]"]')?.value;

        return window.RULE_MAP?.[productId]?.[uomId]?.[thicknessId] || null;
    }

    function evaluateFormula(formula, variables) {
        if (!formula) return 0;

        try {
            const result = math.evaluate(formula, variables);
            return isFinite(result) ? result : 0;
        } catch (err) {
            error("Formula Error:", formula, err.message);
            return 0;
        }
    }

    function getRowValues(row) {

        const thicknessEl =
            row.querySelector('[name="thickness_id[]"]')?.selectedOptions?.[0];

        return {
            length: parseFloat(row.querySelector('[name="length[]"]')?.value) || 0,
            width: parseFloat(row.querySelector('[name="width[]"]')?.value) || 0,
            qty: parseFloat(row.querySelector('[name="qty[]"]')?.value) || 0,
            rate: parseFloat(row.querySelector('[name="rate[]"]')?.value) || 0,
            thickness: parseFloat(thicknessEl?.textContent) || 0
        };
    }

    function buildVars(rule, values, weight = 0) {

        return {
            LENGTH: values.length,
            WIDTH: values.width,
            QTY: values.qty,
            RATE: values.rate,
            THICKNESS: values.thickness || 0,
            CONSTANT: parseFloat(rule?.constant_value) || 0,
            WEIGHT: weight || 0
        };
    }

    function isRowReady(row) {
        return (
            row.querySelector('[name="product_id[]"]')?.value &&
            row.querySelector('[name="uom_id[]"]')?.value &&
            row.querySelector('[name="thickness_id[]"]')?.value
        );
    }






    function calculateRow(row) {

        // =========================
        // RMT / QUANTITY LOGIC
        // RMT QTY = LENGTH × QTY
        // AMOUNT = RMT QTY × RATE
        // =========================
        if (isQuantityUom(row)) {

            const length =
                parseFloat(
                    row.querySelector('[name="length[]"]')?.value
                ) || 0;

            const qty =
                parseFloat(
                    row.querySelector('[name="qty[]"]')?.value
                ) || 0;

            const rate =
                parseFloat(
                    row.querySelector('[name="rate[]"]')?.value
                ) || 0;

            const rmtQty = length * qty;
            const amount = rmtQty * rate;

            // RMT Qty
            const rmtQtyInput = row.querySelector(".rmt-qty-input");

            if (rmtQtyInput) {
                rmtQtyInput.value = rmtQty.toFixed(2);
            }

            // Weight is not used for RMT
            const weightInput = row.querySelector(".weight-input");

            if (weightInput) {
                weightInput.value = "";
            }

            // Amount
            row.querySelector(".amount-input").value =
                amount.toFixed(2);

            updateGrandTotal();

            return;
        }


        // =========================
        // EXISTING WEIGHT LOGIC
        // =========================

        if (!isRowReady(row)) {
            row.querySelector(".weight-input").value = "";
            row.querySelector(".amount-input").value = "";
            updateGrandTotal();
            return;
        }

        const rule = getRule(row);

        if (!rule) {
            row.querySelector(".weight-input").value = "";
            row.querySelector(".amount-input").value = "";
            updateGrandTotal();
            return;
        }

        const values = getRowValues(row);

        // =========================
        // WEIGHT
        // =========================
        const weightFormula =
            rule.formulas?.WEIGHT ||
            rule.formulas?.Weight ||
            rule.formulas?.weight;

        const weight = Number(
            evaluateFormula(weightFormula, buildVars(rule, values))
        ) || 0;

        row.querySelector(".weight-input").value = weight.toFixed(2);

        // =========================
        // AMOUNT (HYBRID LOGIC)
        // =========================
        const amountFormula =
            rule.formulas?.AMOUNT ||
            rule.formulas?.Amount ||
            rule.formulas?.amount;

        let amount = 0;

        if (amountFormula) {
            // DB override formula
            amount = Number(
                evaluateFormula(
                    amountFormula,
                    buildVars(rule, values, weight)
                )
            ) || 0;
        } else {
            // DEFAULT ERP LOGIC
            amount = weight * values.rate;
        }

        row.querySelector(".amount-input").value = amount.toFixed(2);

        updateGrandTotal();
    }





    function updateGrandTotal() {

        const total = [...document.querySelectorAll(".amount-input")]
            .reduce((sum, el) => sum + (parseFloat(el.value) || 0), 0);

        const el = document.getElementById("grand-total");
        if (el) el.textContent = total.toFixed(2);
    }

    document.addEventListener("input", (e) => {

        const row = e.target.closest(".dynamic-row");
        if (!row) return;

        if (
            e.target.matches('[name="length[]"]') ||
            e.target.matches('[name="width[]"]') ||
            e.target.matches('[name="qty[]"]') ||
            e.target.matches('[name="rate[]"]')
        ) {
            calculateRow(row);
        }
    });

    document.addEventListener("change", (e) => {

        const row = e.target.closest(".dynamic-row");

        if (!row) return;

        if (
            e.target.matches('[name="product_id[]"]') ||
            e.target.matches('[name="uom_id[]"]') ||
            e.target.matches('[name="thickness_id[]"]') ||
            e.target.matches('[name="color_id[]"]')
        ) {

            updateQuantityFields(row);

            calculateRow(row);
        }
    });
    document.addEventListener("DOMContentLoaded", () => {
        log("Calculator Loaded");
        log("RULE_MAP SIZE:", Object.keys(window.RULE_MAP || {}).length);

        // Apply RMT / Weight visibility for existing edit rows
        document.querySelectorAll(".dynamic-row").forEach(row => {
            updateQuantityFields(row);
            calculateRow(row);
        });
    });

})();





//for rmt 
function isQuantityUom(row) {
    const uomSelect = row.querySelector('[name="uom_id[]"]');

    if (!uomSelect) {
        return false;
    }

    const selectedOption = uomSelect.selectedOptions?.[0];

    return selectedOption?.dataset.inputType === "QUANTITY";
}

function updateQuantityFields(row) {

    const quantityMode = isQuantityUom(row);

    const rmtQtyField = row.querySelector(".rmt-qty-field");
    const weightField = row.querySelector(".weight-field");

    if (quantityMode) {

        // RMT
        rmtQtyField?.style.setProperty("display", "");
        weightField?.style.setProperty("display", "none");

    } else {

        // Normal
        rmtQtyField?.style.setProperty("display", "none");
        weightField?.style.setProperty("display", "");
    }
}


function calculateRmt(row) {

    if (!isQuantityUom(row)) return;

    const length =
        parseFloat(
            row.querySelector('[name="length[]"]')?.value
        ) || 0;

    const qty =
        parseFloat(
            row.querySelector('[name="qty[]"]')?.value
        ) || 0;

    const rate =
        parseFloat(
            row.querySelector('[name="rate[]"]')?.value
        ) || 0;

    // RMT Qty = Length × Qty
    const rmtQty = length * qty;

    // Amount = RMT Qty × Rate
    const amount = rmtQty * rate;

    row.querySelector(".rmt-qty-input").value =
        rmtQty.toFixed(2);

    row.querySelector(".amount-input").value =
        amount.toFixed(2);

    updateGrandTotal();
}