const { UomList, Product, ProductUom, sequelize, StockItem } = require("../../models");
const ApiError = require("../../utils/ApiError");
const HTTP_STATUS = require("../../constants/httpStatus");

class InventoryService {



  static async getDashboard() {
    return await StockItem.findAll({
      include: [
        {
          model: Product,
          as: "Product",

        },
      ],
      order: [["created_at", "DESC"]],
    });
  }



}

module.exports = InventoryService;
