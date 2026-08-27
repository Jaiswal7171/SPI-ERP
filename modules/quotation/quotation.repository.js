const DocumentNumberUtil = require("../../utils/document-number.util");
const { Product, Formula, ProductFormulaMapping, Uom, ProductCalculationRule, Thickness, ProductColor, Lead, QuotationItem, sequelize, Quotation, Staff } = require("../../models");

class QuotationRepository {




    static async createQuotation(payload, staffId) {

        const quotationNo = await DocumentNumberUtil.yearMonthNumberGenerate({
            model: Quotation,
            fieldName: "quotation_no",
            prefix: "QTN",
        });
        return await Quotation.create({
            quotation_no: quotationNo,
            project_id: payload.project_id || null,
            added_by: staffId,
            lead_id: payload.lead_id ?? null,
            quotation_date: payload.quotation_date ?? null,
            delivery_date: payload.delivery_date ?? null,
            marketing_person: payload.marketing_person ?? null,
            display_name: payload.display_name ?? null,
        });

    }





    static async finalizeQuotation(quotation, items) {

        await QuotationItem.bulkCreate(items);

        const totalAmount = items.reduce(
            (sum, i) => sum + Number(i.amount || 0),
            0
        );

        const CGST = Number(process.env.CGST_PERCENTAGE || 9);
        const SGST = Number(process.env.SGST_PERCENTAGE || 9);

        const cgst = +(totalAmount * CGST / 100).toFixed(2);
        const sgst = +(totalAmount * SGST / 100).toFixed(2);

        const gst = +(cgst + sgst).toFixed(2);
        const grand = +(totalAmount + gst).toFixed(2);

        await quotation.update({
            applied_cgst: CGST,
            cgst_total_amount: cgst,

            applied_sgst: SGST,
            sgst_total_amount: sgst,

            gst_total_amount: gst,

            total_amount: +totalAmount.toFixed(2),
            grand_total_amount: grand,
        });

        return {
            quotation_id: quotation.id,
            quotation_uuid: quotation.uuid,
            quotation_no: quotation.quotation_no,
            total_amount: +totalAmount.toFixed(2),
            cgst,
            sgst,
            gst,
            grand_total: grand,
            items: items.length
        };
    }
}

module.exports = QuotationRepository;