const express = require("express");
const router = express.Router();

const authRoutes = require("../modules/auth/auth.routes");
const adminDashboard = require("../modules/dashboard/dashboard.routes");
const profile = require("../modules/profile/profile.routes");
const departments = require("../modules/departments/department.routes");
const staff = require("../modules/staff/staff.routes");
const leads = require("../modules/leads/lead.routes");
const quotation = require("../modules/quotation/quotation.routes");
const clients = require("../modules/clients/clients.routes");
const tickets = require("../modules/ticket/ticket.routes");
const expenses = require("../modules/expenses/expenses.routes");
const invoice = require("../modules/invoice/invoice.routes");
const revenue = require("../modules/revenue/revenue.routes");
const deliveryChallan = require("../modules/deliveryChallan/deliveryChallan.routes");
const productionOrders = require("../modules/productionOrders/productionOrders.routes");
const configuration = require("../modules/configuration/configuration.routes");
const accounts = require("../modules/accounts/accounts.routes");
const Inventory = require("../modules/Inventory/Inventory.routes");
const productRates = require("../modules/productRates/productRates.routes");










router.use("/", authRoutes);
router.use("/profile", profile);
router.use("/dashboard", adminDashboard);
router.use("/departments", departments);
router.use("/staff", staff);
router.use("/leads", leads);
router.use("/quotation", quotation);
router.use("/order-processing", productionOrders);
router.use("/invoice", invoice);
router.use("/clients", clients);

router.use("/tickets", tickets);
router.use("/expenses", expenses);
router.use("/insights", revenue);
router.use("/deliveryChallan", deliveryChallan);
router.use("/configuration", configuration);
router.use("/accounts", accounts);
router.use("/Inventory", Inventory);
router.use("/productRates", productRates);




module.exports = router;
