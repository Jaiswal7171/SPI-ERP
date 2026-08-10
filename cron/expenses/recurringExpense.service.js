const dayjs = require("dayjs");

const {
  sequelize,
  Expense,
  RecurringExpense,
} = require("../../models");

class RecurringExpenseService {

  
  static async processRecurringExpenses() {
    console.log(
      "Processing recurring expenses"
    );

    const today =
      dayjs().format("YYYY-MM-DD");

    const recurringExpenses =
      await RecurringExpense.findAll({
        where: {
          auto_create: true,
          status: "active",
          next_run_date: today,
        },
      });

    console.log(
      "Found recurring expenses:",
      recurringExpenses.length
    );

    for (const item of recurringExpenses) {
      console.log(
        `Processing recurring expense ${item.id}`
      );

      await this.processSingleRecurringExpense(
        item,
        today
      );
    }
  }

  static async processSingleRecurringExpense(
    item,
    today
  ) {
    const transaction =
      await sequelize.transaction();

    try {
      if (
        item.end_date &&
        dayjs(today).isAfter(item.end_date)
      ) {
        await item.update(
          {
            status: "completed",
          },
          { transaction }
        );

        await transaction.commit();

        return;
      }

      const expenseExists =
        await Expense.findOne({
          where: {
            recurring_expense_id:
              item.id,
            expense_date: today,
          },
          transaction,
        });

      if (!expenseExists) {
        console.log(
          `Creating expense for recurring expense ${item.id}`
        );

        await Expense.create(
          {
            recurring_expense_id:
              item.id,

            title: item.title,

            description:
              item.description,

            amount: item.amount,

            expense_date: today,

            department_id:
              item.department_id,

            expense_category_id:
              item.expense_category_id,

            vendor_id:
              item.vendor_id,
          },
          { transaction }
        );
      }

      const nextRunDate =
        this.calculateNextRunDate(
          item.frequency,
          today
        );

      await item.update(
        {
          last_run_date: today,
          next_run_date: nextRunDate,
        },
        { transaction }
      );

      await transaction.commit();

      console.log(
        `Recurring expense ${item.id} processed successfully`
      );
    } catch (error) {
      await transaction.rollback();

      console.error(
        "Recurring expense failed:"
      );

      console.error(error);
    }
  }

  static calculateNextRunDate(
    frequency,
    currentDate
  ) {
    const date =
      dayjs(currentDate);

    switch (frequency) {
      case "daily":
        return date
          .add(1, "day")
          .format("YYYY-MM-DD");

      case "weekly":
        return date
          .add(1, "week")
          .format("YYYY-MM-DD");

      case "monthly":
        return date
          .add(1, "month")
          .format("YYYY-MM-DD");

      case "yearly":
        return date
          .add(1, "year")
          .format("YYYY-MM-DD");

      default:
        throw new Error(
          `Invalid frequency: ${frequency}`
        );
    }
  }
}

module.exports =
  RecurringExpenseService;