const {
    LedgerGroup,
    Product,
    UomList,
    Ledger,
    State,
    ClientConfiguration
} = require("../../../models");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");

class PurchaseOrderrService {

    static async createPurchaseOrderPage(voucherType) {
        const [
            ledgerDataPurchase,
            productStockItems,
            uomData,
            companyConfig,
        ] = await Promise.all([
            Ledger.findAll({
                include: [
                    {
                        model: LedgerGroup,
                        as: "ledgerGroup",
                        where: {
                            group_code: "SUN_CR",
                        },
                        required: true,
                    },
                ],
                where: {
                    is_active: true,
                },
                order: [["ledger_name", "ASC"]],
            }),

            Product.findAll({
                where: {
                    status: true,
                },
                attributes: [
                    "product_stock_name",
                    "product_name",
                    "id",
                    "uuid",
                    "gst_rate",
                ],
                order: [["product_stock_name", "ASC"]],
            }),

            UomList.findAll({
                order: [["name", "ASC"]],
            }),

            ClientConfiguration.findOne({
                attributes: ["state_id"],
                raw: true,
            }),
        ]);

        return {
            view: "accounts/purchaseOrders/purchase-order-create.ejs",
            data: {
                voucherType,
                ledgerDataPurchase,
                productStockItems,
                uomData,
                mycompanyStateId: companyConfig?.state_id ?? null,
            },
        };
    }

}

module.exports = PurchaseOrderrService;