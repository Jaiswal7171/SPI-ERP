const {
    LedgerGroup,
    StockItem,
    State,
    PurchaseOrder,
    VoucherType,
    PurchaseOrderItem,
    UomList,
    Invoice,
    Sequelize,
    Ledger,
    Lead,
    Voucher,
} = require("../../models");


const VoucherNumberUtil = require("../../utils/VoucherNumberUtil");
const PurchaseOrderService = require("./viewservices/purchaseorder.viewservices");
const PurchaseInvoiceService = require("./viewservices/purchaseInvoice.viewservices");
const SalesOrderrService = require("./viewservices/salesorder.viewservices");
const BankEntryService = require("./viewservices/bankentries.viewservices");

const ReceiptService = require("./viewservices/receipt.viewservices");
const { Op } = require("sequelize");




class AccountService {

    // -------------------------------------------------------------------------- Ledgers ----------------------------------------------------------------------------------------------------

    static async getLedgerCreatePage() {
        const ledgerGroups = await LedgerGroup.findAll({
            where: { is_active: true },
            order: [["group_name", "ASC"]],
        });

        const getAllStates = await State.findAll({
            order: [["name", "ASC"]],
        });

        const existingLedgers = await Ledger.findAll({
            attributes: ["lead_id"],
            where: {
                lead_id: {
                    [Op.ne]: null,
                },
            },
            raw: true,
        });

        const ledgerLeadIds = existingLedgers.map(ledger => ledger.lead_id);

        const getClientsWithInvoice = await Invoice.findAll({
            attributes: ["lead_id"],
            where: {
                lead_id: {
                    [Op.ne]: null,
                    [Op.notIn]: ledgerLeadIds.length ? ledgerLeadIds : [0],
                },
            },
            include: [
                {
                    model: Lead,
                    as: "lead",
                    attributes: ["id", "lead_name"],
                    required: true,
                },
            ],
            group: [
                "Invoice.lead_id",
                "lead.id",
                "lead.lead_name",
            ],
            order: [["lead_id", "ASC"]],
        });

        return {
            ledgerGroups,
            getAllStates,
            getClientsWithInvoice,
        };
    }












    static async getLeadBasicDetailsById(id) {
        const lead = await Lead.findOne({
            where: { id },
            attributes: [
                "id",
                "lead_name",
                "gst_no",
                "country_code",
                "phone_number",
                "email",
                "country",
                "city",
                "address",
                "state_id",
            ],
        });



        return lead;
    }





    static async saveLedgerData(data) {
        const toNumber = (value, defaultValue = null) =>
            value !== undefined && value !== null && value !== ''
                ? Number(value)
                : defaultValue;

        const toBoolean = (value, defaultValue = null) =>
            value !== undefined && value !== null && value !== ''
                ? Boolean(Number(value))
                : defaultValue;

        const ledgerData = {
            ledger_name: data.ledger_name || null,
            ledger_code: `LED-${Date.now()}-${Math.floor(Math.random() * 1000)}`,

            ledger_group_id: toNumber(data.ledger_group_id),
            lead_id: toNumber(data.lead_id),

            opening_balance: toNumber(data.opening_balance, 0),
            opening_balance_type: data.opening_balance_type || null,

            gst_no: data.gst_no || null,
            pan_no: data.pan_no || null,
            country_code: data.country_code || null,
            mobile: data.mobile || null,
            email: data.email?.toLowerCase() || null,

            address: data.address || null,
            city: data.city || null,
            state_id: toNumber(data.state_id),
            country: data.country || null,
            pincode: data.pincode || null,

            credit_limit: toNumber(data.credit_limit, 0),

            is_bill_wise: toBoolean(data.is_bill_wise),
            is_bank_account: toBoolean(data.is_bank_account),
            is_cash_account: toBoolean(data.is_cash_account),

            is_system: false,
            is_active: toBoolean(data.is_active, true),
        };

        return Ledger.create(ledgerData);
    }








    static async getLedgers() {
        const ledgers = await Ledger.findAll({
            where: {
                is_active: true,
            },
            include: [
                {
                    model: LedgerGroup,
                    as: "ledgerGroup",
                    attributes: ["id", "group_name"],
                },
            ],
            order: [["ledger_name", "ASC"]],
        });
        return {
            ledgers,
        };
    }













    static async getLedgerEditPage(id) {

        const ledger = await Ledger.findOne({
            where: {
                id: id,
            },
        });

        if (!ledger) {
            throw new Error("Ledger not found");
        }

        const ledgerGroups = await LedgerGroup.findAll({
            where: {
                is_active: true,
            },
            order: [
                ["group_name", "ASC"],
            ],
        });

        const getAllStates = await State.findAll({
            order: [
                ["name", "ASC"],
            ],
        });

        return {
            ledger,
            ledgerGroups,
            getAllStates,
        };
    }

    static async updateLedgerData(id, data) {

        const ledger = await Ledger.findByPk(id);

        if (!ledger) {
            throw new Error("Ledger not found");
        }

        const ledgerData = {

            ledger_name:
                data.ledger_name?.trim() || null,

            ledger_group_id:
                data.ledger_group_id
                    ? Number(data.ledger_group_id)
                    : null,

            opening_balance:
                data.opening_balance
                    ? Number(data.opening_balance)
                    : 0,

            opening_balance_type:
                data.opening_balance_type || null,

            gst_no:
                data.gst_no?.trim() || null,

            pan_no:
                data.pan_no?.trim() || null,

            country_code:
                data.country_code?.trim() || null,

            mobile:
                data.mobile?.trim() || null,

            email:
                data.email
                    ? data.email.trim().toLowerCase()
                    : null,

            address:
                data.address?.trim() || null,

            city:
                data.city?.trim() || null,

            state_id:
                data.state_id
                    ? Number(data.state_id)
                    : null,

            country:
                data.country?.trim() || null,

            pincode:
                data.pincode?.trim() || null,

            credit_limit:
                data.credit_limit
                    ? Number(data.credit_limit)
                    : 0,

            is_bill_wise:
                data.is_bill_wise !== undefined
                    ? Boolean(Number(data.is_bill_wise))
                    : false,

            is_bank_account:
                data.is_bank_account !== undefined
                    ? Boolean(Number(data.is_bank_account))
                    : false,

            is_cash_account:
                data.is_cash_account !== undefined
                    ? Boolean(Number(data.is_cash_account))
                    : false,

            is_active:
                data.is_active !== undefined
                    ? Boolean(Number(data.is_active))
                    : true,
        };

        await ledger.update(ledgerData);

        return ledger;
    }







    // -------------------------------------------------------------------------- Main Logic  ----------------------------------------------------------------------------------------------------







    static async createEntryPage(uuid) {
        const voucherType = await VoucherType.findOne({
            where: {
                uuid,
                is_active: true,
            },
        });

        if (!voucherType) {
            throw new Error("Voucher type not found.");
        }

        switch (voucherType.voucher_code) {
            //purchase order

            case "PO":
                return PurchaseOrderService.createPurchaseOrderPage(voucherType);

            case "PUR":
                return PurchaseInvoiceService.PurchaseInvoice(voucherType);

            case "REC":
                return ReceiptService.createReceiptPage(voucherType);

            case "SO":
                return SalesOrderrService.createSalesOrderPage(voucherType);
            case "BKE":
                return BankEntryService.bankEntryPage(voucherType);



            default:
                throw new Error(
                    `Unsupported voucher code: ${voucherType.voucher_code}`,
                );
        }
    }





    // -------------------------------------------------------------------------- Vouchers Page  ----------------------------------------------------------------------------------------------------





    static async getVoucherPage() {
        const getAllVouchers = await VoucherType.findAll({
            where: {
                is_active: true,
            },
        });

        return {
            getAllVouchers,
        };
    }



    // -------------------------------------------------------------------------- Othes   ----------------------------------------------------------------------------------------------------






    static async getPendingPurchaseOrders(partyAccountId) {
        return PurchaseOrder.findAll({
            where: {
                party_account_id: partyAccountId,

                status: {
                    [Op.in]: ["Pending", "Partially Received"],
                },
            },

            include: [
                {
                    model: Voucher,
                    as: "voucher",

                    attributes: ["voucher_number", "voucher_date"],

                    where: {
                        status: "active",
                    },

                    required: true,
                },
            ],

            order: [
                [
                    {
                        model: Voucher,
                        as: "voucher",
                    },
                    "voucher_date",
                    "DESC",
                ],
            ],
        });
    }

    // -------------------------------------------------------------------------- Receipt not fetch the data base on client id ----------------------------------------------------------------------------------------------------

    static async receiptNote(purchaseOrderId) {
        return await PurchaseOrder.findByPk(purchaseOrderId, {
            include: [Voucher, PurchaseOrderItem],
        });
    }
}

module.exports = AccountService;
