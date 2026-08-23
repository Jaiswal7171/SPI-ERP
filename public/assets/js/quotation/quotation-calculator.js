(() => {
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
        } catch (error) {
            console.error("Formula Error:", formula, error.message);
            return 0;
        }
    }

    function getRowValues(row) {
        const thicknessEl =
            row.querySelector('[name="thickness_id[]"]')?.selectedOptions?.[0];

        return {
            length:
                parseFloat(
                    row.querySelector('[name="length[]"]')?.value
                ) || 0,

            width:
                parseFloat(
                    row.querySelector('[name="width[]"]')?.value
                ) || 0,

            qty:
                parseFloat(
                    row.querySelector('[name="qty[]"]')?.value
                ) || 0,

            rate:
                parseFloat(
                    row.querySelector('[name="rate[]"]')?.value
                ) || 0,

            thickness:
                parseFloat(thicknessEl?.textContent) || 0
        };
    }

    function buildVars(rule, values, weight = 0) {
        return {
            LENGTH: values.length,
            WIDTH: values.width,
            QTY: values.qty,
            RATE: values.rate,
            THICKNESS: values.thickness,
            CONSTANT: parseFloat(rule?.constant_value) || 0,
            WEIGHT: weight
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

            const rmtQtyInput = row.querySelector(".rmt-qty-input");
            const weightInput = row.querySelector(".weight-input");
            const amountInput = row.querySelector(".amount-input");

            if (rmtQtyInput) {
                rmtQtyInput.value = rmtQty.toFixed(2);
            }

            if (weightInput) {
                weightInput.value = "";
            }

            if (amountInput) {
                amountInput.value = amount.toFixed(2);
            }

            updateGrandTotal();
            return;
        }

        if (!isRowReady(row)) {
            updateGrandTotal();
            return;
        }

        const rule = getRule(row);

        if (!rule) {
            updateGrandTotal();
            return;
        }

        const values = getRowValues(row);

        const weightFormula =
            rule.formulas?.WEIGHT ||
            rule.formulas?.Weight ||
            rule.formulas?.weight;

        const weight = Number(
            evaluateFormula(
                weightFormula,
                buildVars(rule, values)
            )
        ) || 0;

        const weightInput = row.querySelector(".weight-input");

        if (weightInput) {
            weightInput.value = weight.toFixed(2);
        }

        const amountFormula =
            rule.formulas?.AMOUNT ||
            rule.formulas?.Amount ||
            rule.formulas?.amount;

        let amount;

        if (amountFormula) {
            amount = Number(
                evaluateFormula(
                    amountFormula,
                    buildVars(rule, values, weight)
                )
            ) || 0;
        } else {
            amount = weight * values.rate;
        }

        const amountInput = row.querySelector(".amount-input");

        if (amountInput) {
            amountInput.value = amount.toFixed(2);
        }

        updateGrandTotal();
    }

    function updateGrandTotal() {
        const total = [...document.querySelectorAll(".amount-input")]
            .reduce(
                (sum, input) => sum + (parseFloat(input.value) || 0),
                0
            );

        const grandTotal = document.getElementById("grand-total");

        if (grandTotal) {
            grandTotal.textContent = total.toFixed(2);
        }
    }

    document.addEventListener("input", (event) => {
        const row = event.target.closest(".dynamic-row");

        if (!row) return;

        if (
            event.target.matches('[name="length[]"]') ||
            event.target.matches('[name="width[]"]') ||
            event.target.matches('[name="qty[]"]') ||
            event.target.matches('[name="rate[]"]')
        ) {
            calculateRow(row);
        }
    });

    document.addEventListener("change", (event) => {
        const row = event.target.closest(".dynamic-row");

        if (!row) return;

        if (
            event.target.matches('[name="product_id[]"]') ||
            event.target.matches('[name="uom_id[]"]') ||
            event.target.matches('[name="thickness_id[]"]')
        ) {
            updateQuantityFields(row);
            calculateRow(row);
        }
    });

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelectorAll(".dynamic-row").forEach((row) => {
            updateQuantityFields(row);
        });

        updateGrandTotal();
    });
})();

function isQuantityUom(row) {
    const uomSelect =
        row.querySelector('[name="uom_id[]"]');

    if (!uomSelect) return false;

    const selectedOption =
        uomSelect.selectedOptions?.[0];

    return selectedOption?.dataset.inputType === "QUANTITY";
}

function updateQuantityFields(row) {
    const quantityMode = isQuantityUom(row);

    const rmtQtyField =
        row.querySelector(".rmt-qty-field");

    const weightField =
        row.querySelector(".weight-field");

    if (quantityMode) {
        rmtQtyField?.style.setProperty("display", "");
        weightField?.style.setProperty("display", "none");
    } else {
        rmtQtyField?.style.setProperty("display", "none");
        weightField?.style.setProperty("display", "");
    }
}