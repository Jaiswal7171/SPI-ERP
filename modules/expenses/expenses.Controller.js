const ExpenseService = require("./expenses.Service");
const asyncHandler = require("../../utils/AsyncHandler");
const ApiResponse = require("../../utils/ApiResponse");
const HTTP_STATUS = require("../../constants/httpStatus");

class ExpenseController {


  static getExpensesPage = asyncHandler(async (req, res) => {
    const viewData = await ExpenseService.getExpensesPage();
    return res.render("expenses/expenses-list", viewData);
  });


  static createExpenseCategory = asyncHandler(async (req, res) => {
    const category = await ExpenseService.createExpenseCategory(req.body);

    return res
      .status(HTTP_STATUS.CREATED)
      .json(
        new ApiResponse(
          HTTP_STATUS.CREATED,
          "Expense category created successfully",
          category,
        ),
      );
  });




  // =======================================================================================================




  // static addVendorPage = asyncHandler(async (req, res) => {
  //   const viewData = await ExpenseService.addVendorPage();
  //   return res.render("expenses/vendor-create", viewData);
  // });

  // static saveVendor = asyncHandler(async (req, res) => {
  //   console.log(req.body)
  //   const vendor = await ExpenseService.createVendor(req.body);


  //   return res
  //     .status(HTTP_STATUS.CREATED)
  //     .json(
  //       new ApiResponse(
  //         HTTP_STATUS.CREATED,
  //         "Vendor created successfully",
  //         vendor,
  //       ),
  //     );
  // });



  // =======================================================================================================












  // static createExpense = asyncHandler(async (req, res) => {
  //   const expense = await ExpenseService.createExpense(req.body);
  //   console.log(req.body)

  //   return res
  //     .status(HTTP_STATUS.CREATED)
  //     .json(
  //       new ApiResponse(
  //         HTTP_STATUS.CREATED,
  //         "Expense created successfully",
  //         expense,
  //       ),
  //     );
  // });
  static saveVendor = asyncHandler(async (req, res) => {
    console.log(req.body);

    await ExpenseService.createVendor(req.body);

    return res.redirect("/expenses/add-vendor");
  });



  static createExpense = asyncHandler(async (req, res) => {
    await ExpenseService.createExpense(req.body);

    return res.redirect("/expenses");
  });




  static autoExpensePage = asyncHandler(async (req, res) => {
    const viewData = await ExpenseService.autoExpensePage();
    return res.render("expenses/autoExpense-list", viewData);
  });





  static createRecurringExpense = asyncHandler(async (req, res) => {
    const recurringExpense = await ExpenseService.createRecurringExpense(
      req.body,
    );
    console.log(ExpenseService);
    return res
      .status(HTTP_STATUS.CREATED)
      .json(
        new ApiResponse(
          HTTP_STATUS.CREATED,
          "Recurring expense created successfully",
          recurringExpense,
        ),
      );
  });
}

module.exports = ExpenseController;
