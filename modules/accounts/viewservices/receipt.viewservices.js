const {
    LedgerGroup,
    Ledger,
} = require("../../../models");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");

class ReceiptService {


    // ----------------------------------------------------- for choose ledgeres to find pending Po for create Receipt -------------------------------------------------------------------------------------------------------------------------------------





    static async createReceiptPage(voucherType) {
        const nextVoucherNumber = VoucherNumberUtil.generate(voucherType);

        const [supplierLedgers] = await Promise.all([
            Ledger.findAll({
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
                ],
                where: {
                    is_active: true,
                },
                order: [["ledger_name", "ASC"]],
            }),
        ]);

        return {
            view: "accounts/entry/receiptnote-ledger-choose.ejs",
            data: {
                voucherType,
                nextVoucherNumber,
                supplierLedgers,
            },
        };
    }
}

module.exports = ReceiptService;