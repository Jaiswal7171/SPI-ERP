const ejs = require("ejs");
const path = require("path");

const PDFGenerator = require("../../../utils/pdf.generator");
const { capitalize } = require("../../../utils/textformat");
const { formatDate, formatDateTime } = require("../../../utils/dateformat");
const NumberHelper = require("../../../utils/number.helper");
const Money = require("../../../utils/moneycalculation");
const NumberToWordHelper = require("../../../utils/numbertoword.helper");

class PurchaseOrderPDFService {
    static async generate(purchaseOrderData) {
        const templatePath = path.join(
            process.cwd(),
            "views",
            "accounts",
            "purchaseOrders",
            "purchaseOrders-pdf.ejs"
        );

        const html = await ejs.renderFile(templatePath, {
            purchaseOrderById: purchaseOrderData,
            capitalize,
            formatDate,
            formatDateTime,
            NumberHelper,
            Money,
            NumberToWordHelper,
        });

        return PDFGenerator.generate(html);
    }
}

module.exports = PurchaseOrderPDFService;