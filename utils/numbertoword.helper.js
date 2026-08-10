const { ToWords } = require("to-words");

const toWords = new ToWords({
    localeCode: "en-IN",
    converterOptions: {
        currency: true,
        ignoreDecimal: false,
        ignoreZeroCurrency: false,
        doNotAddOnly: false,
        currencyOptions: {
            name: "Rupee",
            plural: "Rupees",
            symbol: "₹",
            fractionalUnit: {
                name: "Paise",
                plural: "Paise",
                symbol: "",
            },
        },
    },
});

class NumberToWordHelper {

    static amountInWords(amount) {

        if (amount === null || amount === undefined || isNaN(amount)) {
            return "";
        }

        return `INR ${toWords.convert(Number(amount))}`;
    }

}

module.exports = NumberToWordHelper;