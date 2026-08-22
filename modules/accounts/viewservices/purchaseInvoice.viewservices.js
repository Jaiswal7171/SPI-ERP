const {
    LedgerGroup,
    Ledger,
    PurchaseOrder,
    Sequelize,
} = require("../../../models");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");

class PurchaseInvoiceService {

    static async PurchaseInvoice(voucherType) {
        const nextVoucherNumber =
            VoucherNumberUtil.generate(voucherType);

        const supplierLedgers = await Ledger.findAll({
            attributes: [
                "id",
                "uuid",
                "ledger_name",
                "state_id",
            ],

            include: [
                {
                    model: LedgerGroup,
                    as: "ledgerGroup",
                    attributes: [],

                    where: {
                        group_code: "SUN_CR",
                    },

                    required: true,
                },

                {
                    model: PurchaseOrder,
                    as: "partyPurchaseOrders",

                    attributes: [
                        "id",
                        "uuid",
                        "purchase_order_no",
                        "order_date",
                        "status",
                    ],

                    required: true,

                    where: {
                        status: "pending",
                    },
                },
            ],

            where: {
                is_active: true,
            },

            order: [
                ["ledger_name", "ASC"],
            ],
        });

        return {
            view: "accounts/entry/po-ledger-choose.ejs",

            data: {
                voucherType,
                nextVoucherNumber,
                supplierLedgers,
            },
        };
    }

}

module.exports = PurchaseInvoiceService;