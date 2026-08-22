const {
    LedgerGroup,
    Ledger,
    State,
    ClientConfiguration,
} = require("../../../models");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");

class BankEntries {


    static async bankEntryPage(voucherType) {
        const nextVoucherNumber =
            await VoucherNumberUtil.generate(voucherType);

        const bankLedgers = await Ledger.findAll({
            attributes: [
                "id",
                "ledger_name",
                "state_id",
            ],

            include: [
                {
                    model: LedgerGroup,
                    as: "ledgerGroup",
                    where: {
                        group_code: "BANK",
                    },
                    required: true,
                    attributes: [
                        "id",
                        "group_name",
                        "group_code",
                    ],
                },
                {
                    model: State,
                    as: "state",
                    required: false,
                    attributes: [
                        "id",
                        "name",
                    ],
                },
            ],

            where: {
                is_active: true,
            },

            order: [
                ["ledger_name", "ASC"],
            ],
        });



        const currentCompanyState =
            await ClientConfiguration.findOne({
                attributes: ["state_id"],
                raw: true,
            });

        return {
            view: "accounts/bankEntry/bank-entry-create.ejs",

            data: {
                voucherType,
                nextVoucherNumber,
                bankLedgers,
                currentCompanyStateId:
                    currentCompanyState?.state_id ?? null,
            },
        };
    }


}

module.exports = BankEntries;
