(() => {


    const DEBUG = true;

    function log(...args) {
        if (DEBUG) console.log("📊 Quotation Calc:", ...args);
    }

    function error(...args) {
        if (DEBUG) console.error("❌ Calc Error:", ...args);
    }

    // ============================================
    // STEP 1: GET RULE FROM RULEMAP
    // ============================================
    function getRule(row) {
        const block = row.closest(".dynamic-block-item");

        const headerId = block.querySelector(".header-select")?.value || 0;
        const productId = row.querySelector('[name="product_id[]"]')?.value || 0;
        const uomId = row.querySelector('[name="uom_id[]"]')?.value || 0;
        const thicknessId = row.querySelector('[name="thickness_id[]"]')?.value || 0;

        const key = `${headerId}_${productId}_${uomId}_${thicknessId}`;

        const rule = window.RULE_MAP?.[key] || null;
        return rule;
    }

    // ============================================
    // STEP 2: EVALUATE FORMULA USING math.js
    // ============================================
    function evaluateFormula(formula, variables) {
        // Guard: No formula provided
        if (!formula || typeof formula !== "string") {
            log(`Skipping formula (empty/invalid): ${formula}`);
            return 0;
        }

        try {
            const result = math.evaluate(formula, variables);
            log(`Formula: "${formula}"`);
            log(`Variables:`, variables);
            log(`Result: ${result}`);
            return result;
        } catch (err) {
            error(`Formula "${formula}" failed:`, err.message);
            error(`Variables were:`, variables);
            return 0;
        }
    }

    // ============================================
    // STEP 3: GET THICKNESS VALUE (not text)
    // ============================================
    function getThicknessValue(row) {
        // Method 1: Get numeric value from data attribute or text
        const thicknessSelect = row.querySelector('[name="thickness_id[]"]');
        const selectedOption = thicknessSelect?.selectedOptions?.[0];

        if (!selectedOption || !selectedOption.value) {
            return 0;
        }

        // Get thickness value from option text (e.g., "1.4", "1.2")
        // The option text should be the actual thickness value
        let thickness = parseFloat(selectedOption.textContent.trim()) || 0;

        log(`Thickness selected: ${selectedOption.textContent.trim()} = ${thickness}`);

        return thickness;
    }

    // ============================================
    // STEP 4: EXTRACT ALL INPUT VALUES
    // ============================================
    function getRowValues(row) {
        const values = {
            length: parseFloat(row.querySelector('[name="length[]"]')?.value) || 0,
            width: parseFloat(row.querySelector('[name="width[]"]')?.value) || 0,
            qty: parseFloat(row.querySelector('[name="qty[]"]')?.value) || 0,
            rate: parseFloat(row.querySelector('[name="rate[]"]')?.value) || 0,
            thickness: getThicknessValue(row),
        };

        log(`Row values:`, values);
        return values;
    }

    // ============================================
    // STEP 5: BUILD FORMULA VARIABLES
    // ============================================
    function buildFormulaVariables(rule, rowValues, weight = 0) {
        return {
            LENGTH: rowValues.length,
            WIDTH: rowValues.width,
            QTY: rowValues.qty,
            RATE: rowValues.rate,
            THICKNESS: rowValues.thickness,
            CONSTANT: parseFloat(rule.constant_value) || 0,
            WEIGHT: weight,  // For amount formula (depends on weight)
        };
    }

    // ============================================
    // MAIN: CALCULATE ROW (Weight & Amount)
    // ============================================

    function calculateRow(row) {
        const rule = getRule(row);

        // Store rule id for future use
        if (rule?.rule_id) {
            row.dataset.ruleId = rule.rule_id;
        }

        // Guard: No rule found
        if (!rule) {
            log(`No rule found - clearing weight & amount`);
            row.querySelector(".weight-input").value = "";
            row.querySelector(".amount-input").value = "";
            updateGrandTotal();
            return;
        }

        log(`━━━ Calculating Row ━━━`);


        const rowValues = getRowValues(row);


        const weightVariables = buildFormulaVariables(rule, rowValues);


        const weight = evaluateFormula(
            rule.weight_formula,
            weightVariables
        );

        const weightInput = row.querySelector(".weight-input");
        weightInput.value = Number(weight).toFixed(2);

        log(`Weight calculated: ${weightInput.value}`);

        // ✅ CALCULATE AMOUNT (uses weight)
        const amountVariables = buildFormulaVariables(
            rule,
            rowValues,
            weight
        );

        const amount = evaluateFormula(
            rule.amount_formula,
            amountVariables
        );

        const amountInput = row.querySelector(".amount-input");
        amountInput.value = Number(amount).toFixed(2);

        log(`Amount calculated: ${amountInput.value}`);

        // ✅ UPDATE GRAND TOTAL
        updateGrandTotal();
    }
    // ============================================
    // STEP 6: UPDATE GRAND TOTAL
    // ============================================
    function updateGrandTotal() {
        let total = 0;

        document.querySelectorAll(".amount-input").forEach(input => {
            const val = parseFloat(input.value) || 0;
            total += val;
        });

        const grandTotalEl = document.getElementById("grand-total");
        if (grandTotalEl) {
            grandTotalEl.textContent = total.toFixed(2);
            log(`Grand Total Updated: ${total.toFixed(2)}`);
        }
    }

    // ============================================
    // EVENT LISTENERS
    // ============================================

    // Trigger on input (length, width, qty, rate, thickness)
    document.addEventListener("input", (e) => {
        const row = e.target.closest(".dynamic-row");
        if (!row) return;

        // Only recalculate on numeric/select inputs
        if (
            e.target.matches('[name="length[]"]') ||
            e.target.matches('[name="width[]"]') ||
            e.target.matches('[name="qty[]"]') ||
            e.target.matches('[name="rate[]"]')
        ) {
            calculateRow(row);
        }
    });

    // Trigger on dropdown change (product, color, uom, thickness, rate)
    document.addEventListener("change", (e) => {
        const row = e.target.closest(".dynamic-row");
        if (!row) return;

        // Recalculate on any dropdown change
        if (
            e.target.matches('[name="product_id[]"]') ||
            e.target.matches('[name="color_id[]"]') ||
            e.target.matches('[name="uom_id[]"]') ||
            e.target.matches('[name="thickness_id[]"]') ||
            e.target.matches('[name="rate[]"]')
        ) {
            calculateRow(row);
        }
    });

    // ============================================
    // INITIALIZATION
    // ============================================
    document.addEventListener("DOMContentLoaded", () => {
        log(`✅ Calculator Initialized`);
        log(`RULE_MAP available:`, !!window.RULE_MAP);
        if (window.RULE_MAP) {
            log(`Total rules loaded: ${Object.keys(window.RULE_MAP).length}`);
        }
    });

})();