const {
    LedgerGroup,
    StockItem,
    UomList,
    Ledger,
    State,
    ClientConfiguration
} = require("../../../models");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");

class SalesOrderService {


    static async createSalesOrderPage(voucherType) {
        const nextVoucherNumber = await VoucherNumberUtil.generate(voucherType);

        const [
            customerLedgers,
            salesLedgers,
            stockItems,
            uomData,
            currentCompnayStateid,
        ] = await Promise.all([

            Ledger.findAll({
                attributes: [
                    "id",
                    "ledger_name",
                    "address",
                    "city",
                    "state_id",
                ],
                include: [
                    {
                        model: LedgerGroup,
                        as: "ledgerGroup",
                        where: {
                            group_code: "SUN_DR",
                        },
                        required: true,
                    },
                    {
                        model: State,
                        as: "state",
                        attributes: ["id", "name"],
                        required: false,
                    },
                ],
                where: {
                    is_active: true,
                },
                order: [["ledger_name", "ASC"]],
            }),

            // Sales Ledger (Sales Accounts)
            Ledger.findAll({
                include: [
                    {
                        model: LedgerGroup,
                        as: "ledgerGroup",
                        where: {
                            group_code: "SAL_ACC",
                        },
                        required: true,
                    },
                ],
                where: {
                    is_active: true,
                },
                order: [["ledger_name", "ASC"]],
            }),

            // Stock Items
            StockItem.findAll({
                where: {
                    is_active: true,
                },
                order: [["item_name", "ASC"]],
            }),

            // UOM
            UomList.findAll({
                order: [["name", "ASC"]],
            }),
            ClientConfiguration.findOne({
                attributes: ["state_id"],
                raw: true,
            }),
        ]);

        return {
            view: "accounts/salesOrders/sales-order-create.ejs",
            data: {
                voucherType,
                nextVoucherNumber,
                customerLedgers,
                salesLedgers,
                stockItems,
                uomData,
                currentCompnayStateid: currentCompnayStateid?.state_id ?? null,
            },
        };
    }






}

module.exports = SalesOrderService;