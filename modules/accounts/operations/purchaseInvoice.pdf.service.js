const ejs = require("ejs");
const path = require("path");

const PDFGenerator = require("../../../utils/pdf.generator");

const { capitalize } = require("../../../utils/textformat");
const { formatDate, formatDateTime } = require("../../../utils/dateformat");
const NumberHelper = require("../../../utils/number.helper");
const Money = require("../../../utils/moneycalculation");
const NumberToWordHelper = require("../../../utils/numbertoword.helper");

class PurchaseInvoicePDFService {

    static async generate(purchaseInvoiceData) {
        const templatePath = path.join(
            process.cwd(),
            "views",
            "accounts",
            "purchaseInvoice",
            "purchase-invoice-pdf.ejs"
        );

        const html = await ejs.renderFile(templatePath, {
            purchaseInvoice: purchaseInvoiceData,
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

module.exports = PurchaseInvoicePDFService;