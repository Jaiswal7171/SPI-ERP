'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class Invoice extends Model {
        static associate(models) {

            Invoice.belongsTo(models.Lead, {
                foreignKey: 'lead_id',
                as: 'lead'
            });

            Invoice.belongsTo(models.Staff, {
                foreignKey: 'staff_id',
                as: 'staff'
            });



            Invoice.hasMany(models.InvoiceItem, {
                foreignKey: "invoice_id",
                as: "items",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
            });


            Invoice.belongsTo(models.DeliveryChallan, {
                foreignKey: "delivery_challan_id",
                as: "deliveryChallan",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
            });


            Invoice.hasMany(models.BankTransactionDetail, {
                foreignKey: "sales_invoice_id",
                as: "bankTransactions",
            });



        }
    }

    Invoice.init(
        {
            id: {
                type: DataTypes.BIGINT.UNSIGNED,
                autoIncrement: true,
                primaryKey: true
            },


            uuid: {
                type: DataTypes.UUID,
                allowNull: false,
                defaultValue: DataTypes.UUIDV4,
                unique: true,
            },


            lead_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false
            },


            delivery_challan_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
            },


            staff_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false
            },




            invoice_no: {
                type: DataTypes.STRING(100),
                allowNull: false
            },

            invoice_date: {
                type: DataTypes.DATEONLY,
                allowNull: false
            },

            eway_bill_no: {
                type: DataTypes.STRING(100),
                allowNull: true
            },

            reference_no: {
                type: DataTypes.STRING(100),
                allowNull: true
            },

            other_references: {
                type: DataTypes.TEXT,
                allowNull: true
            },

            delivery_note: {
                type: DataTypes.TEXT,
                allowNull: true
            },

            buyers_order_no: {
                type: DataTypes.STRING(100),
                allowNull: true
            },

            buyers_order_date: {
                type: DataTypes.DATEONLY,
                allowNull: true
            },

            dispatch_doc_no: {
                type: DataTypes.STRING(100),
                allowNull: true
            },

            delivery_note_date: {
                type: DataTypes.DATEONLY,
                allowNull: true
            },

            payment_terms: {
                type: DataTypes.STRING(100),
                allowNull: true
            },

            dispatched_through: {
                type: DataTypes.STRING(255),
                allowNull: true
            },

            bill_of_lading_no: {
                type: DataTypes.STRING(255),
                allowNull: true
            },

            motor_vehicle_no: {
                type: DataTypes.STRING(255),
                allowNull: true
            },

            transport_charges: {
                type: DataTypes.DECIMAL(15, 2),
                allowNull: false,
                defaultValue: 0.00
            },

            address: {
                type: DataTypes.TEXT,
                allowNull: true
            },

            gstin: {
                type: DataTypes.STRING(50),
                allowNull: true
            },


            buyer_lead_name: {
                type: DataTypes.STRING(255),
                allowNull: true
            },

            buyer_address: {
                type: DataTypes.TEXT,
                allowNull: true
            },

            applied_cgst: {
                type: DataTypes.DECIMAL(5, 2),
                allowNull: false,
                defaultValue: 0.00,
            },

            cgst_total_amount: {
                type: DataTypes.DECIMAL(15, 2),
                allowNull: false,
                defaultValue: 0.00,
            },


            applied_igst: {
                type: DataTypes.DECIMAL(5, 2),
                allowNull: false,
                defaultValue: 0,
            },

            igst_total_amount: {
                type: DataTypes.DECIMAL(12, 2),
                allowNull: false,
                defaultValue: 0,
            },

            applied_sgst: {
                type: DataTypes.DECIMAL(5, 2),
                allowNull: false,
                defaultValue: 0.00,
            },

            sgst_total_amount: {
                type: DataTypes.DECIMAL(15, 2),
                allowNull: false,
                defaultValue: 0.00,
            },

            gst_total_amount: {
                type: DataTypes.DECIMAL(15, 2),
                allowNull: false,
                defaultValue: 0.00,
            },

            total_amount: {
                type: DataTypes.DECIMAL(15, 2),
                allowNull: false,
                defaultValue: 0.00,
            },

            grand_total_amount: {
                type: DataTypes.DECIMAL(15, 2),
                allowNull: false,
                defaultValue: 0.00,
            },

            terms_of_delivery: {
                type: DataTypes.TEXT,
                allowNull: true
            },

            status: {
                type: DataTypes.ENUM("UNPAID", "PARTIAL", "PAID"),
                allowNull: false,
                defaultValue: "UNPAID",
            },


            gst_mode: {
                type: DataTypes.ENUM('intra', 'inter'),
                allowNull: true,
                comment: 'intra = CGST+SGST, inter = IGST'
            },



        },
        {
            sequelize,
            modelName: 'Invoice',
            tableName: 'invoices',
            timestamps: true,
            paranoid: true,
            underscored: true,
            createdAt: 'created_at',
            updatedAt: 'updated_at',
            deletedAt: 'deleted_at'
        }
    );

    return Invoice;
};