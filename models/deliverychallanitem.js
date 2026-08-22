"use strict";

const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
    class DeliveryChallanItem extends Model {
        static associate(models) {
            DeliveryChallanItem.belongsTo(models.DeliveryChallan, {
                foreignKey: "delivery_challan_id",
                as: "deliveryChallan",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
            });

            DeliveryChallanItem.belongsTo(models.Product, {
                foreignKey: "product_id",
                as: "product",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            });

            DeliveryChallanItem.belongsTo(models.ProductColor, {
                foreignKey: "color_id",
                as: "color",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            });

            DeliveryChallanItem.belongsTo(models.Thickness, {
                foreignKey: "thickness_id",
                as: "thickness",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            });

            DeliveryChallanItem.belongsTo(models.UomList, {
                foreignKey: "uom_id",
                as: "uom",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            });

            DeliveryChallanItem.belongsTo(models.QuotationItemHeading, {
                foreignKey: "quotation_item_heading_id",
                as: "quotationItemHeading",
                onDelete: "CASCADE",
                onUpdate: "CASCADE",
            });


            DeliveryChallanItem.hasMany(models.InvoiceItem, {
                foreignKey: "delivery_challan_item_id",
                as: "invoiceItems",
                onDelete: "RESTRICT",
                onUpdate: "CASCADE",
            });



        }
    }

    DeliveryChallanItem.init(
        {
            id: {
                type: DataTypes.BIGINT.UNSIGNED,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },

            uuid: {
                type: DataTypes.UUID,
                allowNull: false,
                defaultValue: DataTypes.UUIDV4,
                unique: true,
            },

            delivery_challan_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
                references: {
                    model: "deliverychallans",
                    key: "id",
                },
                onUpdate: "CASCADE",
                onDelete: "CASCADE",
            },

            quotation_item_heading_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
                references: {
                    model: "quotation_item_headings",
                    key: "id",
                },
                onUpdate: "CASCADE",
                onDelete: "CASCADE",
            },

            quotation_item_des: {
                type: DataTypes.STRING(35),
                allowNull: false,
            },

            product_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
                references: {
                    model: "products",
                    key: "id",
                },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT",
            },

            thickness_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
                references: {
                    model: "thicknesses",
                    key: "id",
                },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT",
            },

            uom_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
                references: {
                    model: "uom_lists",
                    key: "id",
                },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT",
            },

            color_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
                references: {
                    model: "product_colors",
                    key: "id",
                },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT",
            },

            length: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },

            width: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },

            weight: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },

            quotation_item_unit: {
                type: DataTypes.STRING(35),
                allowNull: false,
            },

            qty: {
                type: DataTypes.INTEGER.UNSIGNED,
                allowNull: false,
                defaultValue: 1,
            },
            rmt_qty: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
                defaultValue: null,
            },


            rate: {
                type: DataTypes.DECIMAL(12, 2),
                allowNull: false,
                defaultValue: "0.00",
            },

            amount: {
                type: DataTypes.DECIMAL(12, 2),
                allowNull: false,
                defaultValue: "0.00",
            },
        },
        {
            sequelize,
            modelName: "DeliveryChallanItem",
            tableName: "delivery_challan_items",

            timestamps: true,
            paranoid: true,
            underscored: true,

            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
        }
    );

    return DeliveryChallanItem;
};