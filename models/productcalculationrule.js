"use strict";

const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class ProductCalculationRule extends Model {
    static associate(models) {


      ProductCalculationRule.belongsTo(models.Product, {
        foreignKey: "product_id",
        as: "product",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });

      ProductCalculationRule.belongsTo(models.UomList, {
        foreignKey: "uom_id",
        as: "uom",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });

      ProductCalculationRule.belongsTo(models.Thickness, {
        foreignKey: "thickness_id",
        as: "thickness",
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      });




      ProductCalculationRule.hasMany(models.ProductFormulaMapping, {
        foreignKey: "product_calculation_rule_id",
        as: "formulaMappings",
      });



    }
  }


  ProductCalculationRule.init(
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },


      product_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },

      uom_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },

      thickness_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
      },
      constant_value: {
        type: DataTypes.DECIMAL(18, 6),
        allowNull: false,
      },



      formula_type: {
        type: DataTypes.ENUM("MATRIX", "CUSTOM"),
        allowNull: false,
        defaultValue: "MATRIX",
      },



    },
    {
      sequelize,
      modelName: "ProductCalculationRule",
      tableName: "product_calculation_rules",

      timestamps: true,
      paranoid: true,

      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",

      indexes: [

        {
          fields: ["product_id"],
        },
        {
          fields: ["uom_id"],
        },
        {
          fields: ["thickness_id"],
        },
        {
          fields: ["status"],
        },
        {
          fields: [

            "product_id",
            "uom_id",
            "thickness_id",
          ],
          unique: true,
          name: "uq_product_calculation_rule",
        },
      ],
    }
  );

  return ProductCalculationRule;
};