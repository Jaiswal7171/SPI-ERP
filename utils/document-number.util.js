const { Op } = require("sequelize");

class DocumentNumberUtil {


  static getFinancialYear(date = new Date()) {
    const year = date.getFullYear();

    return `${year}-${String(year + 1).slice(-2)}`;
  }






  static async yearMonthNumberGenerate({
    model,
    fieldName,
    prefix,
    transaction = null,
  }) {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");

    const searchPrefix = `${prefix}/${year}/${month}/`;

    const lastRecord = await model.findOne({
      where: {
        [fieldName]: {
          [Op.like]: `${searchPrefix}%`,
        },
      },
      order: [["id", "DESC"]],
      transaction,
    });

    let nextSerialNumber = 1;

    if (lastRecord) {
      const parts = lastRecord[fieldName].split("/");

      const lastSequence = parseInt(parts[3], 10);

      if (!Number.isNaN(lastSequence)) {
        nextSerialNumber = lastSequence + 1;
      }
    }

    return `${prefix}/${year}/${month}/${String(nextSerialNumber).padStart(4, "0")}`;
  }











  static async generate({
    model,
    fieldName,
    prefix,
    transaction = null,
  }) {
    const financialYear = this.getFinancialYear();

    const lastRecord = await model.findOne({
      where: {
        [fieldName]: {
          [Op.like]: `${prefix}/${financialYear}/%`,
        },
      },
      order: [["id", "DESC"]],
      transaction,
    });

    let nextSerialNumber = 1;

    if (lastRecord) {
      const documentNo = lastRecord[fieldName];

      const parts = documentNo.split("/");

      const lastSequence = parseInt(
        parts[parts.length - 1],
        10
      );

      if (!Number.isNaN(lastSequence)) {
        nextSerialNumber = lastSequence + 1;
      }
    }

    return `${prefix}/${financialYear}/${String(
      nextSerialNumber
    ).padStart(4, "0")}`;
  }


























  static async generateStaffCode({
    model,
    fieldName = "staff_code",
    prefix = "STF",
    transaction = null,
  }) {
    const lastRecord = await model.findOne({
      where: {
        [fieldName]: {
          [Op.like]: `${prefix}%`,
        },
      },
      order: [["id", "DESC"]],
      transaction,
    });

    let nextNumber = 1;

    if (lastRecord && lastRecord[fieldName]) {
      const numericPart = lastRecord[fieldName]
        .replace(prefix, "")
        .trim();

      const parsedNumber = parseInt(
        numericPart,
        10
      );

      if (!Number.isNaN(parsedNumber)) {
        nextNumber = parsedNumber + 1;
      }
    }

    return `${prefix}${String(nextNumber).padStart(
      6,
      "0"
    )}`;
  }

  static async generateDepartmentCode({
    model,
    fieldName,
    name,
    transaction = null,
  }) {
    const words = name.trim().split(/\s+/);

    let prefix;

    if (words.length === 1) {
      prefix = words[0].substring(0, 3).toUpperCase();
    } else {
      prefix = words
        .map((word) => word.charAt(0).toUpperCase())
        .join("");
    }

    const lastRecord = await model.findOne({
      order: [["id", "DESC"]],
      transaction,
    });

    let nextNumber = 1;

    if (lastRecord && lastRecord[fieldName]) {
      const parts = lastRecord[fieldName].split("-");
      const lastNumber = parseInt(parts[1], 10);

      if (!Number.isNaN(lastNumber)) {
        nextNumber = lastNumber + 1;
      }
    }

    return `${prefix}-${String(nextNumber).padStart(3, "0")}`;
  }

}

module.exports = DocumentNumberUtil;