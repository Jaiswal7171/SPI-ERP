const { DeliveryChallanItem } = require("../../models");

class DeliveryChallanCalculationService {
    static async finalizeDeliveryChallan(
        deliveryChallan,
        items,
        transaction
    ) {
        await DeliveryChallanItem.bulkCreate(items, {
            transaction,
        });

        const totalAmount = items.reduce(
            (sum, item) => sum + Number(item.amount || 0),
            0
        );

        const totalWeight = items.reduce(
            (sum, item) => sum + Number(item.weight || 0),
            0
        );

        const CGST = Number(process.env.CGST_PERCENTAGE || 9);
        const SGST = Number(process.env.SGST_PERCENTAGE || 9);

        const cgst = Number(
            ((totalAmount * CGST) / 100).toFixed(2)
        );

        const sgst = Number(
            ((totalAmount * SGST) / 100).toFixed(2)
        );

        const gst = Number(
            (cgst + sgst).toFixed(2)
        );

        const grandTotal = Number(
            (totalAmount + gst).toFixed(2)
        );

        await deliveryChallan.update(
            {
                applied_cgst: CGST,
                cgst_total_amount: cgst,

                applied_sgst: SGST,
                sgst_total_amount: sgst,

                gst_total_amount: gst,

                total_weight: Number(
                    totalWeight.toFixed(2)
                ),

                total_amount: Number(
                    totalAmount.toFixed(2)
                ),

                grand_total_amount: grandTotal,
            },
            {
                transaction,
            }
        );

        return {
            delivery_challan_id: deliveryChallan.id,
            delivery_challan_uuid: deliveryChallan.uuid,
            challan_no: deliveryChallan.challan_no,

            total_weight: Number(
                totalWeight.toFixed(2)
            ),

            total_amount: Number(
                totalAmount.toFixed(2)
            ),

            applied_cgst: CGST,
            cgst_total_amount: cgst,

            applied_sgst: SGST,
            sgst_total_amount: sgst,

            gst_total_amount: gst,

            grand_total_amount: grandTotal,

            items: items.length,
        };
    }
}

module.exports = DeliveryChallanCalculationService;
