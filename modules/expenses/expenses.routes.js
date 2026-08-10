const express = require("express");
const router = express.Router();

const ExpenseController = require("./expenses.Controller");

const authMiddleware = require("../../middlewares/auth.middleware");
const permissionMiddleware = require("../../middlewares/permission.middleware");

router.get(
    "/",
    authMiddleware,
    permissionMiddleware("EXPENSE_VIEW"),
    ExpenseController.getExpensesPage
);

router.post(
    "/category",
    authMiddleware,
    permissionMiddleware("EXPENSE_CREATE"),
    ExpenseController.createExpenseCategory
);

router.post(
    "/save-expense",
    authMiddleware,
    permissionMiddleware("EXPENSE_CREATE"),
    ExpenseController.createExpense
);

router.get(
    "/add-vendor",
    authMiddleware,
    permissionMiddleware("EXPENSE_CREATE"),
    ExpenseController.addVendorPage
);

router.post(
    "/save-vendor",
    authMiddleware,
    permissionMiddleware("EXPENSE_CREATE"),
    ExpenseController.saveVendor
);

router.get(
    "/set-auto-expense",
    authMiddleware,
    permissionMiddleware("EXPENSE_CREATE"),
    ExpenseController.autoExpensePage
);

router.post(
    "/set-auto-expense",
    authMiddleware,
    permissionMiddleware("EXPENSE_CREATE"),
    ExpenseController.createRecurringExpense
);

module.exports = router;