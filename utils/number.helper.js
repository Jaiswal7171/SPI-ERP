class NumberHelper {


    static format(value, decimals = 2) {
        const number = Number(value);

        if (!Number.isFinite(number)) {
            return (0).toFixed(decimals);
        }

        return new Intl.NumberFormat("en-IN", {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
        }).format(number);
    }

    static quantity(value) {
        return this.format(value, 3);
    }

    static indianNumber(value, decimals = 2) {
        return this.format(value, decimals);
    }

    static indianCurrency(value, decimals = 2) {
        const number = Number(value);

        if (!Number.isFinite(number)) {
            return "₹0.00";
        }

        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
        }).format(number);
    }

    static percentage(value, decimals = 2) {
        const number = Number(value);

        if (!Number.isFinite(number)) {
            return `0.${"0".repeat(decimals)}%`;
        }

        return `${number.toFixed(decimals)}%`;
    }
}



module.exports = NumberHelper;