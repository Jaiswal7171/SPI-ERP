exports.capitalize = (value) => {
  if (!value || typeof value !== "string") return "NA";

  return value
    .trim()
    .replace(/[_-]+/g, " ")      // Convert _ and - to space
    .replace(/\s+/g, " ")        // Remove multiple spaces/tabs/newlines
    .split(" ")
    .map(word =>
      word.charAt(0).toUpperCase() +
      word.slice(1).toLowerCase()
    )
    .join(" ");
};