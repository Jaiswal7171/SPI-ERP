const ejs = require("ejs");
const path = require("path");

const PDFGenerator = require("../../utils/pdf.generator");
const { capitalize } = require("../../utils/textformat");
const { formatDate, formatDateTime } = require("../../utils/dateformat");
const NumberHelper = require("../../utils/number.helper");
const Money = require("../../utils/moneycalculation");
const NumberToWordHelper = require("../../utils/numbertoword.helper");

class InvoicePDFService {
    static async generate(invoiceData) {
        const templatePath = path.join(
            process.cwd(),
            "views",
            "invoice",
            "invoice-pdf.ejs"
        );

        const html = await ejs.renderFile(templatePath, {
            invoice: invoiceData,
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

module.exports = InvoicePDFService;