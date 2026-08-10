"use strict";


class VoucherNumberUtil {


   

    static generate(voucherType) {


        if (!voucherType) {

            throw new Error(
                "Voucher type is required"
            );

        }



        let voucherNumber =
            String(voucherType.next_number);



        // Add prefix
        if (voucherType.prefix) {

            voucherNumber =
                `${voucherType.prefix}${voucherNumber}`;

        }



        // Add suffix
        if (voucherType.suffix) {

            voucherNumber =
                `${voucherNumber}${voucherType.suffix}`;

        }



        return voucherNumber;

    }



    /**
     * Get next number after voucher creation
     *
     * Example:
     * Current:
     * 25
     *
     * Next:
     * 26
     */


    static getNextNumber(currentNumber) {


        return Number(currentNumber) + 1;


    }



}


module.exports = VoucherNumberUtil;