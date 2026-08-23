const ejs = require("ejs");
const path = require("path");
const PDFGenerator = require("../../utils/pdf.generator");
const { capitalize } = require("../../utils/textformat");
const { formatDate, formatDateTime } = require("../../utils/dateformat");
const NumberHelper = require("../../utils/number.helper");
const Money = require("../../utils/moneycalculation");

class QuotationPDFService {
    static async generate(quotationData) {
        const templatePath = path.join(
            process.cwd(),
            "views",
            "quotation",
            "quotation-pdf.ejs"
        );

        const html = await ejs.renderFile(templatePath, {
            quotation: quotationData,
            capitalize,
            formatDate,
            formatDateTime,
            NumberHelper,
            Money,
        });

        return PDFGenerator.generate(html);
    }
}

module.exports = QuotationPDFService;