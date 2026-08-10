function getMyStateId() {
    return Number(document.getElementById("mycompanyStateId")?.value || 0);
}

function getPartyStateId() {
    const partySelect = document.querySelector('[name="party_account_id"]');
    return Number(partySelect?.selectedOptions[0]?.dataset.stateId || 0);
}

function calculatePurchase() {

    const mycompanyStateId = getMyStateId();
    const partyStateId = getPartyStateId();
    const isSameState = mycompanyStateId === partyStateId;

    let totalQty = 0;
    let subTotal = 0;
    let totalCGST = 0;
    let totalSGST = 0;
    let totalIGST = 0;
    let totalGSTAmount = 0;

    document.getElementById("cgstBox").classList.toggle("d-none", !isSameState);
    document.getElementById("sgstBox").classList.toggle("d-none", !isSameState);
    document.getElementById("igstBox").classList.toggle("d-none", isSameState);

    document.querySelectorAll(".purchase-row").forEach(row => {

        const qty = Number(row.querySelector(".qty")?.value) || 0;
        const rate = Number(row.querySelector(".rate")?.value) || 0;
        const amount = qty * rate;

        row.querySelector(".amount").value = amount.toFixed(2);

        const gstRate = Number(
            row.querySelector(".product-select")?.selectedOptions[0]?.dataset.gstRate || 0
        );

        const cgst = isSameState ? amount * (gstRate / 2) / 100 : 0;
        const sgst = isSameState ? amount * (gstRate / 2) / 100 : 0;
        const igst = isSameState ? 0 : amount * gstRate / 100;

        const gstAmount = cgst + sgst + igst;

        totalQty += qty;
        subTotal += amount;
        totalCGST += cgst;
        totalSGST += sgst;
        totalIGST += igst;
        totalGSTAmount += gstAmount;
    });

    const total = subTotal + totalGSTAmount;
    const grandTotal = Math.round(total);
    const roundOff = grandTotal - total;

    document.querySelector('[name="total_qty"]').value = totalQty.toFixed(3);
    document.querySelector('[name="sub_total"]').value = subTotal.toFixed(2);
    document.querySelector('[name="cgst"]').value = totalCGST.toFixed(2);
    document.querySelector('[name="sgst"]').value = totalSGST.toFixed(2);
    document.querySelector('[name="igst"]').value = totalIGST.toFixed(2);
    document.querySelector('[name="gst_amount_total"]').value = totalGSTAmount.toFixed(2);
    document.querySelector('[name="round_off"]').value = roundOff.toFixed(2);
    document.querySelector('[name="grand_total"]').value = grandTotal.toFixed(2);
}

document.addEventListener("input", e => {
    if (e.target.matches(".qty, .rate")) {
        calculatePurchase();
    }
});

document.addEventListener("change", e => {
    if (
        e.target.matches(".product-select") ||
        e.target.name === "party_account_id"
    ) {
        calculatePurchase();
    }
});