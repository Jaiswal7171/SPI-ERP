const { sequelize, Expense, ExpenseCategory, Department } = require("../../models");
const ApiError = require("../../utils/ApiError");
const HTTP_STATUS = require("../../constants/httpStatus");

class ExpenseService {

  static async getExpensesPage() {
    const [expenses, categories] = await Promise.all([
      Expense.findAll({
        include: [
         
          {
            model: ExpenseCategory,
            as: "category",
            attributes: ["id", "category_name"],
          },
        ],
        order: [["created_at", "DESC"]],
      }),



      ExpenseCategory.findAll({
        attributes: ["id", "category_name"],
        raw: true,
      }),
    ]);

    return {
      title: "Expenses",
      expenses,
      categories,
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



  static async createExpense(payload) {
    const transaction = await sequelize.transaction();

    try {
      const {
        title,
        amount,
        expense_date,
        description,
        expense_category_id,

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
          expense_category_id: expense_category_id || null,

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
