

  static async saveQuotation(payload, staffId) {
    const transaction = await sequelize.transaction();

    try {
        const {
            lead_id,
            quotation_date,
            delivery_date,
            marketing_person,
            party_name,
            cont_no,
            uom,
            product_category_heading_id,
            product_id,
            color_id,
            thk,
            length,
            width,
            weight,
            qty,
            rate,
            amount,
            gst_no,
        } = payload;

        if (
            !Array.isArray(product_id) ||
            product_id.length === 0
        ) {
            throw new ApiError(
                HTTP_STATUS.BAD_REQUEST,
                "At least one quotation item is required"
            );
        }

        const quotationNo =
            await DocumentNumberUtil.generate({
                model: Quotation,
                fieldName: "quotation_no",
                prefix: "QTN",
                transaction,
            });

        const quotation = await Quotation.create(
            {
                lead_id,
                added_by: staffId,
                quotation_no: quotationNo,
                quotation_date,
                delivery_date,
                marketing_person,
                party_name,
                cont_no,
            },
            { transaction }
        );

        const quotationItems = [];

        for (let i = 0; i < product_id.length; i++) {
            const itemAmount = Number(amount?.[i] || 0);

            const itemGst = Number(
                process.env.APPLIED_GST || 18
            );

            quotationItems.push({
                quotation_id: quotation.id,

                product_category_heading_id: Array.isArray(
                    product_category_heading_id
                )
                    ? product_category_heading_id[
                    Math.min(
                        i,
                        product_category_heading_id.length - 1
                    )
                    ]
                    : product_category_heading_id,

                uom: Array.isArray(uom)
                    ? uom[Math.min(i, uom.length - 1)]
                    : uom,

                product_id: product_id[i],
                color_id: color_id?.[i] || null,

                thk: thk?.[i] || null,
                length: length?.[i] || null,
                width: width?.[i] || null,
                weight: weight?.[i] || null,

                qty: qty?.[i] || 1,
                rate: rate?.[i] || 0,

                gst: itemGst,
                gst_amount: Number(
                    ((itemAmount * itemGst) / 100).toFixed(2)
                ),

                amount: itemAmount,
            });
        }

        await QuotationItem.bulkCreate(
            quotationItems,
            { transaction }
        );

        const totalAmount = quotationItems.reduce(
            (sum, item) => sum + Number(item.amount || 0),
            0
        );

        const CGST_PERCENTAGE = Number(
            process.env.CGST_PERCENTAGE || 9
        );

        const SGST_PERCENTAGE = Number(
            process.env.SGST_PERCENTAGE || 9
        );

        const cgstTotalAmount = Number(
            ((totalAmount * CGST_PERCENTAGE) / 100).toFixed(2)
        );

        const sgstTotalAmount = Number(
            ((totalAmount * SGST_PERCENTAGE) / 100).toFixed(2)
        );

        const gstTotalAmount = Number(
            (cgstTotalAmount + sgstTotalAmount).toFixed(2)
        );

        const grandTotalAmount = Number(
            (totalAmount + gstTotalAmount).toFixed(2)
        );

        await quotation.update(
            {
                applied_cgst: CGST_PERCENTAGE,
                cgst_total_amount: cgstTotalAmount,

                applied_sgst: SGST_PERCENTAGE,
                sgst_total_amount: sgstTotalAmount,

                gst_total_amount: gstTotalAmount,

                total_amount: Number(totalAmount.toFixed(2)),

                grand_total_amount: grandTotalAmount,
            },
            { transaction }
        );

        await Lead.update(
            { gst_no: gst_no },
            {
                where: { id: lead_id },
                transaction,
            }
        );

        await transaction.commit();

        return {
            quotation_id: quotation.id,
            quotation_uuid: quotation.uuid,
            quotation_no: quotation.quotation_no,
        };
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

