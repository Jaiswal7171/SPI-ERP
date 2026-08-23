require("dotenv").config();

const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");

const app = express();

const routes = require("./routes");
const { connectDB } = require("./config/database");

const sanitizeMiddleware = require("./middlewares/sanitize.middleware");
const ClientConfiguration = require("./middlewares/clientConfiguration.middleware");
const errorMiddleware = require("./middlewares/error.middleware");

const { capitalize } = require("./utils/textformat");
const { formatDate, formatDateTime } = require("./utils/dateformat");
const NumberHelper = require("./utils/number.helper");
const NumberToWordHelper = require("./utils/numbertoword.helper");


const initJobs = require("./cron");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


app.use(express.json({
  limit: "10mb"
}));

app.use(express.urlencoded({
  extended: true,
  parameterLimit: 10000,
  limit: "10mb"
}));

app.use(express.static(path.join(__dirname, "public")));
app.use(cookieParser());

app.use(sanitizeMiddleware);
app.use(ClientConfiguration.load);


app.use("/", routes);
app.use(errorMiddleware);
app.locals.COMPANY_STATE_ID = Number(process.env.COMPANY_STATE_ID);

Object.assign(app.locals, {
  capitalize,
  formatDate,
  formatDateTime,
  NumberHelper,
  NumberToWordHelper,
});

const PORT = process.env.PORT || 4000;

(async () => {
  try {
    await connectDB();

    initJobs();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();