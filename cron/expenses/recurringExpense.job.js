const cron = require("node-cron");

const RecurringExpenseService =
  require("./recurringExpense.service");

module.exports =
  function initRecurringExpenseJob() {
    console.log(
      "Recurring Expense Cron Initialized"
    );

    cron.schedule(
     '59 23 * * *',
      async () => {
        console.log(
          "Cron Triggered:",
          new Date()
        );

        await RecurringExpenseService.processRecurringExpenses();
      },
      {
        timezone: "Asia/Kolkata",
      }
    );
  };