const {
    LedgerGroup,
    StockItem,
    UomList,
    Ledger,
    State,
    ClientConfiguration
} = require("../../../models");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");

class PurchaseOrderrService {


    static async createPurchaseOrderPage(voucherType) {
        const nextVoucherNumber = VoucherNumberUtil.generate(voucherType);

        const [
            ledgerDataPurchase,
            purchaseLedgerData,
            ledgers,
            stockItems,
            uomData,
            mycompanyStateId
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

            Ledger.findAll({
                include: [
                    {
                        model: LedgerGroup,
                        as: "ledgerGroup",
                        where: {
                            group_code: "PUR_ACC",
                        },
                        required: true,
                    },
                ],
                where: {
                    is_active: true,
                },
                order: [["ledger_name", "ASC"]],
            }),

            Ledger.findAll({
                where: {
                    is_active: true,
                },
                order: [["ledger_name", "ASC"]],
            }),

            StockItem.findAll({
                where: {
                    is_active: true,
                },
                order: [["item_name", "ASC"]],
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
                nextVoucherNumber,
                ledgers,
                ledgerDataPurchase,
                purchaseLedgerData,
                stockItems,
                uomData,
                mycompanyStateId: mycompanyStateId?.state_id ?? null,
            },
        };
    }
}

module.exports = PurchaseOrderrService;