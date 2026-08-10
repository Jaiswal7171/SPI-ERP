
let itemIndex = 1;

function addRow() {

    const container = document.getElementById("purchaseItems");
    const row = container.querySelector(".purchase-row").cloneNode(true);

    row.querySelectorAll("input, select").forEach(field => {

        if (field.name) {
            field.name = field.name.replace(/\[\d+\]/, `[${itemIndex}]`);
        }

        if (field.tagName === "SELECT") {
            field.selectedIndex = 0;
        } else {
            field.value = "";
        }

    });

    container.appendChild(row);
    itemIndex++;
}

function deleteRow(button) {

    const container = document.getElementById("purchaseItems");

    if (container.querySelectorAll(".purchase-row").length === 1) {
        return alert("At least one row is required.");
    }

    button.closest(".purchase-row").remove();
    reindexRows();
}

function reindexRows() {

    const rows = document.querySelectorAll("#purchaseItems .purchase-row");

    rows.forEach((row, index) => {

        row.querySelectorAll("input, select").forEach(field => {

            if (field.name) {
                field.name = field.name.replace(/\[\d+\]/, `[${index}]`);
            }

        });

    });

    itemIndex = rows.length;
}

document.addEventListener("change", function (e) {

    if (!e.target.classList.contains("product-select")) return;

    const row = e.target.closest(".purchase-row");

    row.querySelector(".gst-rate").value =
        e.target.selectedOptions[0].dataset.gstRate || "";

});
