const { sequelize, Expense, Vendor, ExpenseCategory ,Department } = require("../../models");
const ApiError = require("../../utils/ApiError");
const HTTP_STATUS = require("../../constants/httpStatus");

class ExpenseService {
  static async getExpensesPage() {
    const [departments, categories, vendors] = await Promise.all([
      Department.findAll({ raw: true }),
      ExpenseCategory.findAll({ raw: true }),
      Vendor.findAll({ raw: true }),
    ]);

    return {
      title: "Expenses",
      departments,
      categories,
      vendors,
    };
  }


  
  static async createExpenseCategory(payload) {
    const transaction = await sequelize.transaction();

    try {
      let { category_name, category_code } = payload;

      category_name = category_name.trim();

      const exists = await ExpenseCategory.findOne({
        where: { category_code },
        transaction,
      });

      if (exists) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          "Expense category already exists",
        );
      }

      const category = await ExpenseCategory.create(
        {
          category_name,
          category_code,
        },
        { transaction },
      );

      await transaction.commit();
      return category;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // =========================
  // VENDOR
  // =========================

  static async addVendorPage() {
    return {
      title: "VendorPage",
    };
  }


static async createVendor(payload) {
  const transaction = await sequelize.transaction();

  try {
    const { 
      vendor_name, 
      vendor_type, 
      email, 
      phone, 
      gst_number, 
      address, 
      status 
    } = payload;

    // 1. Check if vendor name already exists
    const nameExists = await Vendor.findOne({
      where: { vendor_name },
      transaction,
    });

    if (nameExists) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "A vendor with this name already exists");
    }

    // 2. Check if GST number already exists (only if provided)
    if (gst_number) {
      const gstExists = await Vendor.findOne({
        where: { gst_number },
        transaction,
      });

      if (gstExists) {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, "A vendor with this GST number already exists");
      }
    }

    // 3. Create the vendor records (Sequelize setters automatically handle trimming/normalization)
    const vendor = await Vendor.create(
      {
        vendor_name,
        vendor_type,
        email,
        phone,
        gst_number,
        address,
        status,
      },
      { transaction },
    );

    await transaction.commit();
    return vendor;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}




  // =========================
  // EXPENSE
  // =========================
  static async createExpense(payload) {
    const transaction = await sequelize.transaction();

    try {
      const {
        title,
        amount,
        expense_date,
        description,
        department_id,
        expense_category_id,
        vendor_id,
      } = payload;

      if (!title || !amount || !expense_date) {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Required fields missing");
      }

      const expense = await Expense.create(
        {
          title,
          amount,
          expense_date,
          description: description || null,
          department_id: department_id || null,
          expense_category_id: expense_category_id || null,
          vendor_id: vendor_id || null,
        },
        { transaction },
      );

      await transaction.commit();
      return expense;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async autoExpensePage() {
    return {
      title: "Expenses",
    };
  }

  static async createRecurringExpense(payload) {
    console.log(payload);
    const transaction = await sequelize.transaction();

    const recurringExpense = await RecurringExpense.create(
      {
        title: payload.title,
        description: payload.description,
        amount: payload.amount,
        frequency: payload.frequency,
        start_date: payload.start_date,
        end_date: payload.end_date || null,
        next_run_date: payload.start_date,
        department_id: payload.department_id || null,
        expense_category_id: payload.expense_category_id || null,
        vendor_id: payload.vendor_id || null,
        auto_create: true,
        status: "active",
      },
      { transaction },
    );

    await transaction.commit();
    return recurringExpense;
  }
}

module.exports = ExpenseService;
