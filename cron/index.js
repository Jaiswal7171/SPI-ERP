// src/cron/index.js

const initRecurringExpenseJob =
  require("./expenses/recurringExpense.job");

const initJobs = () => {
  initRecurringExpenseJob();
};

module.exports = initJobs;