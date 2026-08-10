"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
    class ProductFormulaMapping extends Model {
        static associate(models) {
            ProductFormulaMapping.belongsTo(models.ProductCalculationRule, {
                foreignKey: "product_calculation_rule_id",
                as: "calculationRule",
            });

            ProductFormulaMapping.belongsTo(models.Formula, {
                foreignKey: "formula_id",
                as: "formula",
            });
        }
    }

    ProductFormulaMapping.init(
        {
            id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
            },

            product_calculation_rule_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
                references: {
                    model: "product_calculation_rules",
                    key: "id",
                },
            },

            formula_id: {
                type: DataTypes.BIGINT.UNSIGNED,
                allowNull: false,
                references: {
                    model: "formulas",
                    key: "id",
                },
            },

            formula_role: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },

            sequence_no: {
                type: DataTypes.INTEGER.UNSIGNED,
                allowNull: false,
                defaultValue: 1,
            },

            status: {
                type: DataTypes.TINYINT,
                allowNull: false,
                defaultValue: 1,
            },
        },
        {
            sequelize,
            modelName: "ProductFormulaMapping",
            tableName: "product_formula_mappings",

            timestamps: true,
            paranoid: true,

            createdAt: "created_at",
            updatedAt: "updated_at",
            deletedAt: "deleted_at",
        }
    );

    return ProductFormulaMapping;
};