const toNumber = (value) => {
  const num = parseFloat(value || 0);
  return Number.isNaN(num) ? 0 : Number(num.toFixed(2));
};

// ✅ NEW: round function
const round = (value, decimals = 2) => {
  const num = parseFloat(value || 0);
  if (Number.isNaN(num)) return 0;
  return Number(num.toFixed(decimals));
};

const add = (a, b) => {
  return round(toNumber(a) + toNumber(b));
};

const multiply = (a, b) => {
  return round(toNumber(a) * toNumber(b));
};

const percentage = (amount, percent) => {
  return round((toNumber(amount) * toNumber(percent)) / 100);
};

module.exports = {
  toNumber,
  round,   // ✅ IMPORTANT: export it
  add,
  multiply,
  percentage,
};