const { StockGroup, UomList, ReceiptNoteItem, sequelize, StockItem } = require("../../models");
const ApiError = require("../../utils/ApiError");
const HTTP_STATUS = require("../../constants/httpStatus");

class InventoryService {

  static async getInventoryGroupList() {
    try {
      const lastStockGroup = await StockGroup.findOne({
        order: [["id", "DESC"]],
      });

      const nextNumber = lastStockGroup ? lastStockGroup.id + 1 : 1;

      const nextGroupCode = `SG${String(nextNumber).padStart(3, "0")}`;

      const stockGroups = await StockGroup.findAll({
        order: [["created_at", "DESC"]],
      });

      return {
        nextGroupCode,
        stockGroups,
      };
    } catch (error) {
      throw new ApiError(HTTP_STATUS.INTERNAL_SERVER_ERROR, error.message);
    }
  }



  static async saveStockGroup(data) {
    try {
      const lastGroup = await StockGroup.findOne({
        order: [["id", "DESC"]],
        attributes: ["id"]
      });

      const nextNumber = lastGroup ? lastGroup.id + 1 : 1;

      const groupCode = `SG${String(nextNumber).padStart(3, "0")}`;

      return await StockGroup.create({
        group_name: data.group_name,
        group_code: groupCode,
        description: data.description || null,

        // Production Material
        is_production_material: data.is_production_material ?? 0
      });

    } catch (error) {
      throw new ApiError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        error.message
      );
    }
  }



  static async deleteStockGroup(id) {
    try {
      const stockGroup = await StockGroup.findByPk(id);

      if (!stockGroup) {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, "Stock Group not found.");
      }

      await stockGroup.destroy();

      return true;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      throw new ApiError(HTTP_STATUS.INTERNAL_SERVER_ERROR, error.message);
    }
  }

  static async createStrockItemsPage() {
    try {
      const lastItem = await StockItem.findOne({
        order: [["id", "DESC"]],
      });

      const nextNumber = lastItem ? lastItem.id + 1 : 1;

      const nextItemCode = `SI${String(nextNumber).padStart(3, "0")}`;

      const stockGroups = await StockGroup.findAll({
        where: {
          deleted_at: null,
        },
        order: [["group_name", "ASC"]],
      });

      // UOM
      const uomList = await UomList.findAll({
        where: {
          deleted_at: null,
        },
        order: [["name", "ASC"]],
      });

      return {
        nextItemCode,
        stockGroups,
        uomList,
      };
    } catch (error) {
      throw new ApiError(HTTP_STATUS.INTERNAL_SERVER_ERROR, error.message);
    }
  }




  static async saveStockitems(data) {
    try {
      // Generate Item Code
      const lastItem = await StockItem.findOne({
        order: [["id", "DESC"]],
      });

      const nextNumber = lastItem ? lastItem.id + 1 : 1;
      const itemCode = `SI${String(nextNumber).padStart(3, "0")}`;

      // Server-side calculation
      const openingQuantity = Number(data.opening_quantity || 0);
      const openingRate = Number(data.opening_rate || 0);
      const openingValue = openingQuantity * openingRate;

      return await StockItem.create({
        item_name: data.item_name.trim(),
        item_code: itemCode,
        alias: data.alias?.trim() || null,
        stock_group_id: data.stock_group_id,
        stock_category_id: data.stock_category_id || null,
        uom_id: data.uom_id,
        godown_id: data.godown_id || null,
        hsn_sac_code: data.hsn_sac_code?.trim() || null,
        gst_rate: Number(data.gst_rate),
        opening_quantity: openingQuantity,
        opening_rate: openingRate,
        opening_value: openingValue,
        standard_purchase_rate: Number(data.standard_purchase_rate || 0),
        standard_selling_rate: Number(data.standard_selling_rate || 0),
        description: data.description?.trim() || null,
        is_active: true,
      });
    } catch (error) {
      throw new ApiError(HTTP_STATUS.INTERNAL_SERVER_ERROR, error.message);
    }
  }













  static async stockitemslistbk() {
    try {

      const [stockItems, inwardData] = await Promise.all([

        StockItem.findAll({
          include: [
            {
              model: StockGroup,
              as: "stockGroup",
              attributes: ["id", "group_name"],
            },
            {
              model: UomList,
              as: "uom",
              attributes: ["id", "name"],
            },
          ],
          order: [["created_at", "DESC"]],
        }),

        ReceiptNoteItem.findAll({
          attributes: [
            "product_id",
            [
              sequelize.fn("SUM", sequelize.col("received_quantity")),
              "inward_qty",
            ],
          ],
          group: ["product_id"],
          raw: true,
        }),

      ]);

      console.log("===== Receipt Note Summary =====");
      console.table(inwardData);

      const inwardMap = new Map();

      for (const row of inwardData) {
        inwardMap.set(
          Number(row.product_id),
          Number(row.inward_qty)
        );
      }

      console.log("===== Inward Map =====");
      console.log([...inwardMap]);

      const result = stockItems.map(stockItem => {

        const item = stockItem.toJSON();

        console.log(
          "StockItem ID:",
          stockItem.id,
          "Inward:",
          inwardMap.get(Number(stockItem.id))
        );

        item.inward_qty = inwardMap.get(Number(stockItem.id)) || 0;

        return item;
      });

      console.log("===== Final Result =====");
      console.dir(result, { depth: null });

      return result;

    } catch (error) {
      throw new ApiError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        error.message
      );
    }
  }
















  static async stockitemslist() {
    const stockItems = await StockItem.findAll({
      include: [
        {
          model: UomList,
          as: "uom",
          attributes: ["id", "name"],
        },
      ],
      order: [["created_at", "DESC"]],
    });

    return stockItems;
  }





}

module.exports = InventoryService;
