const {
    LedgerGroup,
    Ledger,
    State,
    ClientConfiguration,
} = require("../../../models");

const VoucherNumberUtil = require("../../../utils/VoucherNumberUtil");
const { Op } = require("sequelize");

class BankEntries {
    static async bankEntryPage(voucherType) {
        const nextVoucherNumber =
            await VoucherNumberUtil.generate(voucherType);


        const bankLedgers = await Ledger.findAll({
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

                    attributes: [
                        "id",
                        "name",
                    ],

                    required: false,
                },
            ],

            where: {
                is_active: true,
            },

            order: [
                ["ledger_name", "ASC"],
            ],
        });


        const accountLedgers = await Ledger.findAll({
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

                    required: true,

                    attributes: [
                        "id",
                        "group_name",
                        "group_code",
                    ],

                    where: {
                        group_code: {
                            [Op.ne]: "BANK",
                        },
                    },
                },

                {
                    model: State,
                    as: "state",

                    attributes: [
                        "id",
                        "name",
                    ],

                    required: false,
                },
            ],

            where: {
                is_active: true,
            },

            order: [
                ["ledger_name", "ASC"],
            ],
        });

        /*
         * =========================================================
         * COMPANY STATE
         * =========================================================
         */
        const currentCompanyState =
            await ClientConfiguration.findOne({
                attributes: ["state_id"],
                raw: true,
            });

        /*
         * =========================================================
         * RETURN DATA
         * =========================================================
         */
        return {
            view: "accounts/bankEntry/bank-entry-create.ejs",

            data: {
                voucherType,
                nextVoucherNumber,

                bankLedgers,
                accountLedgers,

                currentCompanyStateId:
                    currentCompanyState?.state_id ?? null,
            },
        };
    }
}

module.exports = BankEntries;