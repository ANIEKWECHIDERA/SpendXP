export const formatAmountInput = (value) => {
  if (value === null || value === undefined || value === "") return "";

  const cleaned = String(value).replace(/[^\d.]/g, "");
  const [wholePart = "", ...decimalParts] = cleaned.split(".");
  const formattedWholePart = wholePart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return decimalParts.length > 0
    ? `${formattedWholePart}.${decimalParts.join("")}`
    : formattedWholePart;
};

export const parseAmountInput = (value) => {
  const normalizedValue = String(value ?? "").replace(/,/g, "").trim();
  if (!normalizedValue || normalizedValue === ".") return Number.NaN;

  const parsed = Number(normalizedValue);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
};
