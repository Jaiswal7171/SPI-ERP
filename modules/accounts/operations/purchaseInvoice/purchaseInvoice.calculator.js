const { Number } = global;

class PurchaseInvoiceCalculator {

    static calculateItem({
        item,
        stockItem,
        isIntraState,
    }) {
        const purchaseOrderItemId = Number(item.purchase_order_item_id);
        const stockItemId = Number(item.stock_item_id);
        const uomId = Number(item.uom_id);
        const quantity = Number(item.quantity);
        const rate = Number(item.rate);
        const discountPercentage = Number(item.discount_percentage || 0);
        const gstRate = Number(stockItem.gst_rate || 0);

        const grossAmount = Number(
            (quantity * rate).toFixed(2)
        );

        const discountAmount = Number(
            (grossAmount * discountPercentage / 100).toFixed(2)
        );

        const taxableAmount = Number(
            (grossAmount - discountAmount).toFixed(2)
        );

        const gstAmount = Number(
            (taxableAmount * gstRate / 100).toFixed(2)
        );

        let cgstPercentage = 0;
        let sgstPercentage = 0;
        let igstPercentage = 0;

        let cgst = 0;
        let sgst = 0;
        let igst = 0;

        if (isIntraState) {
            cgstPercentage = Number(
                (gstRate / 2).toFixed(2)
            );

            sgstPercentage = Number(
                (gstRate / 2).toFixed(2)
            );

            cgst = Number(
                (gstAmount / 2).toFixed(2)
            );

            sgst = Number(
                (gstAmount - cgst).toFixed(2)
            );
        } else {
            igstPercentage = gstRate;
            igst = gstAmount;
        }

        const totalAmount = Number(
            (
                taxableAmount +
                cgst +
                sgst +
                igst
            ).toFixed(2)
        );

        return {
            invoiceItem: {
                purchase_order_item_id: purchaseOrderItemId,
                stock_item_id: stockItemId,
                uom_id: uomId,
                description: item.description || null,
                quantity,
                rate,
                discount_percentage: discountPercentage,
                discount_amount: discountAmount,
                taxable_amount: taxableAmount,
                cgst_percentage: cgstPercentage,
                cgst,
                sgst_percentage: sgstPercentage,
                sgst,
                igst_percentage: igstPercentage,
                igst,
                gst_amount: gstAmount,
                total_amount: totalAmount,
            },

            totals: {
                quantity,
                grossAmount,
                taxableAmount,
                cgst,
                sgst,
                igst,
            },
        };
    }

    static calculateInvoice(items, stockItemMap, isIntraState) {
        const invoiceItems = [];

        let totalQty = 0;
        let subTotal = 0;
        let taxableAmount = 0;
        let cgstTotal = 0;
        let sgstTotal = 0;
        let igstTotal = 0;

        for (const item of items) {
            const stockItemId = Number(item.stock_item_id);
            const stockItem = stockItemMap.get(stockItemId);

            const result = this.calculateItem({
                item,
                stockItem,
                isIntraState,
            });

            invoiceItems.push(result.invoiceItem);

            totalQty += result.totals.quantity;
            subTotal += result.totals.grossAmount;
            taxableAmount += result.totals.taxableAmount;
            cgstTotal += result.totals.cgst;
            sgstTotal += result.totals.sgst;
            igstTotal += result.totals.igst;
        }

        totalQty = Number(totalQty.toFixed(3));
        subTotal = Number(subTotal.toFixed(2));
        taxableAmount = Number(taxableAmount.toFixed(2));
        cgstTotal = Number(cgstTotal.toFixed(2));
        sgstTotal = Number(sgstTotal.toFixed(2));
        igstTotal = Number(igstTotal.toFixed(2));

        const gstAmountTotal = Number(
            (
                cgstTotal +
                sgstTotal +
                igstTotal
            ).toFixed(2)
        );

        const amountBeforeRoundOff = Number(
            (
                taxableAmount +
                gstAmountTotal
            ).toFixed(2)
        );

        const grandTotal = Math.round(
            amountBeforeRoundOff
        );

        const roundOff = Number(
            (
                grandTotal -
                amountBeforeRoundOff
            ).toFixed(2)
        );

        return {
            invoiceItems,
            totalQty,
            subTotal,
            taxableAmount,
            cgst: cgstTotal,
            sgst: sgstTotal,
            igst: igstTotal,
            gstAmountTotal,
            roundOff,
            grandTotal,
        };
    }
}

module.exports = PurchaseInvoiceCalculator;