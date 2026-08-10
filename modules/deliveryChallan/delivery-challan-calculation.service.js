const { DeliveryChallan, DeliveryChallanItem, sequelize } = require("../../models");


class DeliveryChallanCalculationService {

    static async finalizeDeliveryChallan(deliveryChallan, items, transaction) {

        // Save all items
        await DeliveryChallanItem.bulkCreate(items, { transaction });

        // Calculate subtotal
        const totalAmount = items.reduce(
            (sum, item) => sum + Number(item.amount || 0),
            0
        );

        // Calculate total weight
        const totalWeight = items.reduce(
            (sum, item) => sum + Number(item.weight || 0),
            0
        );

        // GST Percentage
        const CGST = Number(process.env.CGST_PERCENTAGE || 9);
        const SGST = Number(process.env.SGST_PERCENTAGE || 9);

        // GST Amount
        const cgst = +(totalAmount * CGST / 100).toFixed(2);
        const sgst = +(totalAmount * SGST / 100).toFixed(2);

        const gst = +(cgst + sgst).toFixed(2);

        const grandTotal = +(totalAmount + gst).toFixed(2);

        // Update Delivery Challan
        await deliveryChallan.update({

            applied_cgst: CGST,
            cgst_total_amount: cgst,

            applied_sgst: SGST,
            sgst_total_amount: sgst,

            gst_total_amount: gst,

            total_weight: +totalWeight.toFixed(2),
            total_amount: +totalAmount.toFixed(2),

            grand_total_amount: grandTotal,

        }, { transaction });

        return {

            delivery_challan_id: deliveryChallan.id,
            delivery_challan_uuid: deliveryChallan.uuid,
            challan_no: deliveryChallan.challan_no,

            total_weight: +totalWeight.toFixed(2),
            total_amount: +totalAmount.toFixed(2),

            cgst,
            sgst,
            gst,

            grand_total: grandTotal,

            items: items.length

        };

    }

}

module.exports = DeliveryChallanCalculationService;