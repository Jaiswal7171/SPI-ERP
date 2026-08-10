const {
    LedgerGroup,
    StockItem,
    State,
    PurchaseOrder,
    VoucherType,
    PurchaseOrderItem,
    UomList,
    Ledger,
    Voucher,
} = require("../../models");
const PurchaseOrderRepository = require("./bk-purchase-order.repository");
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

        return {
            ledgerGroups,
            getAllStates,
        };
    }




    static async saveLedgerData(data) {
        const ledgerData = {
            ledger_name: data.ledger_name?.trim() || null,
            ledger_code: `LED-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            ledger_group_id: data.ledger_group_id
                ? Number(data.ledger_group_id)
                : null,

            opening_balance: data.opening_balance ? Number(data.opening_balance) : 0,

            opening_balance_type: data.opening_balance_type || null,
            gst_no: data.gst_no?.trim() || null,
            pan_no: data.pan_no?.trim() || null,
            country_code: data.country_code?.trim() || null,
            mobile: data.mobile?.trim() || null,

            email: data.email ? data.email.trim().toLowerCase() : null,

            address: data.address?.trim() || null,

            city: data.city?.trim() || null,

            state_id: data.state_id ? Number(data.state_id) : null,

            country: data.country?.trim() || null,

            pincode: data.pincode?.trim() || null,

            credit_limit: data.credit_limit ? Number(data.credit_limit) : 0,

            is_bill_wise:
                data.is_bill_wise !== undefined
                    ? Boolean(Number(data.is_bill_wise))
                    : null,

            is_bank_account:
                data.is_bank_account !== undefined
                    ? Boolean(Number(data.is_bank_account))
                    : null,

            is_cash_account:
                data.is_cash_account !== undefined
                    ? Boolean(Number(data.is_cash_account))
                    : null,

            is_system: false,

            is_active:
                data.is_active !== undefined ? Boolean(Number(data.is_active)) : true,
        };

        return await Ledger.create(ledgerData);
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
