const InventoryService = require("./Inventory.Service");
const { StockGroup, UomList, ReceiptNoteItem, sequelize, StockItem } = require("../../models");

class InventoryController {

  static async InventoryDashboard(req, res, next) {
    try {
      const stockGroups = await StockGroup.findAll({
        order: [["group_name", "ASC"]], // Change "name" to your column if different
      });

      return res.render("Inventory/InventoryDashboard", {
        stockGroups,
      });
    } catch (error) {
      next(error);
    }
  }


  static async stockitemslist(req, res, next) {
    try {


      const stockItems = await InventoryService.stockitemslist();

      return res.render("Inventory/stock-items-list", {
        stockItems,
      });
    } catch (error) {
      next(error);
    }
  }





  static async InventoryDashboard(req, res, next) {
    try {
      const stockGroups = await StockGroup.findAll({
        order: [["group_name", "ASC"]], // Change "name" to your column if different
      });

      return res.render("Inventory/InventoryDashboard", {
        stockGroups,
      });
    } catch (error) {
      next(error);
    }
  }



  static async groupPage(req, res, next) {
    try {
      const data = await InventoryService.getInventoryGroupList();

      return res.render("Inventory/StockGroupPage-view.ejs", {
        stockGroups: data.stockGroups,
        nextGroupCode: data.nextGroupCode,
      });
    } catch (error) {
      next(error);
    }
  }

  static async saveStocks(req, res, next) {
    try {
      await InventoryService.saveStockGroup(req.body);

      return res.redirect("/Inventory/groups");
    } catch (error) {
      next(error);
    }
  }

  static async deleteStockGroup(req, res, next) {
    try {
      const { id } = req.params;

      await InventoryService.deleteStockGroup(id);

      return res.redirect("/Inventory/groups");
    } catch (error) {
      next(error);
    }
  }



  static async createStrockItems(req, res, next) {
    try {
      const data = await InventoryService.createStrockItemsPage();

      return res.render("Inventory/stock-items-create", {
        nextItemCode: data.nextItemCode,
        stockGroups: data.stockGroups,
        stockCategories: data.stockCategories,
        uomList: data.uomList,
      });
    } catch (error) {
      next(error);
    }
  }


  static async saveStockitems(req, res, next) {
    try {

      await InventoryService.saveStockitems(req.body);

      return res.redirect("/inventory/stock-item-list");

    } catch (error) {
      next(error);
    }
  }



  static async stockitemslist(req, res, next) {
    try {
      const { id } = req.params;

      const stockItems = await InventoryService.stockitemslist(id);

      return res.render("Inventory/stock-items-list", {
        stockItems,
      });
    } catch (error) {
      next(error);
    }
  }

}

module.exports = InventoryController;