async function loadProductDropdowns(productId, uomSelect, thicknessSelect) {

    if (!uomSelect || !thicknessSelect) return;

    uomSelect.innerHTML = `<option value="">Select UOM</option>`;
    thicknessSelect.innerHTML = `<option value="">Select Thickness</option>`;

    if (!productId) return;

    try {

        uomSelect.innerHTML = `<option value="">Loading...</option>`;
        thicknessSelect.innerHTML = `<option value="">Loading...</option>`;

        const response = await fetch(`/quotation/api/product-uoms/${productId}`);

        if (!response.ok) {
            throw new Error("Failed to fetch dropdown data.");
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message || "Failed to load dropdowns.");
        }

        // UOM
        uomSelect.innerHTML = `<option value="">Select UOM</option>`;

        data.uoms.forEach(({ uom, input_type }) => {
            const option = document.createElement("option");

            option.value = uom.id;
            option.textContent = uom.name;
            option.dataset.inputType = input_type;

            uomSelect.appendChild(option);
        });

        // Thickness
        thicknessSelect.innerHTML = `<option value="">Select Thickness</option>`;

        data.thicknesses.forEach(({ thickness }) => {
            const option = document.createElement("option");
            option.value = thickness.id;
            option.textContent = thickness.value;
            thicknessSelect.appendChild(option);
        });

    } catch (error) {

        console.error("Dropdown Load Error:", error);

        uomSelect.innerHTML = `<option value="">Select UOM</option>`;
        thicknessSelect.innerHTML = `<option value="">Select Thickness</option>`;
    }
}


document.addEventListener("DOMContentLoaded", () => {

    document.addEventListener("change", async (e) => {

        if (!e.target.classList.contains("product-select")) return;

        const row = e.target.closest(".dynamic-row");

        if (!row) return;

        await loadProductDropdowns(
            e.target.value,
            row.querySelector(".uom-select"),
            row.querySelector(".thickness-select")
        );

        // Update RMT / Weight visibility after UOM options are loaded
        updateQuantityFields(row);
        calculateRow(row);
    });

});