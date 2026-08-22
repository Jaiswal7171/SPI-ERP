const InventoryService = require("./Inventory.Service");
const { StockGroup, UomList, ReceiptNoteItem, sequelize, StockItem } = require("../../models");

class InventoryController {

  static async InventoryDashboard(req, res, next) {
    try {

      const getInventoryDashboard = await InventoryService.getDashboard();
      return res.render("Inventory/InventoryDashboard", {
        getInventoryDashboard,
      });
    } catch (error) {
      next(error);
    }
  }








}

module.exports = InventoryController;