export const BASE_CURRENCY = "NGN";

export const CURRENCIES = [
  { code: "NGN", symbol: "\u20A6", name: "Nigerian Naira" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "\u20AC", name: "Euro" },
  { code: "GBP", symbol: "\u00A3", name: "British Pound" },
  { code: "JPY", symbol: "\u00A5", name: "Japanese Yen" },
];

export const DEFAULT_CURRENCY_RATES = {
  NGN: 1,
  USD: 0.000727,
  EUR: 0.000638,
  GBP: 0.000543,
  JPY: 0.117709,
};

export const DEFAULT_RATES_UPDATED_AT = "2026-07-13T00:02:31Z";

export const getCurrencySymbol = (code) => {
  return (
    CURRENCIES.find((currency) => currency.code === code)?.symbol || "\u20A6"
  );
};

export const getCurrencyName = (code) => {
  return (
    CURRENCIES.find((currency) => currency.code === code)?.name ||
    "Nigerian Naira"
  );
};

export const getSupportedRates = (rates = {}) => {
  return {
    ...DEFAULT_CURRENCY_RATES,
    ...Object.fromEntries(
      Object.entries(rates).filter(([code, rate]) => {
        return (
          CURRENCIES.some((currency) => currency.code === code) &&
          typeof rate === "number" &&
          rate > 0
        );
      })
    ),
  };
};

export const convertFromBaseCurrency = (
  amountInNgn,
  currencyCode,
  rates = DEFAULT_CURRENCY_RATES
) => {
  const supportedRates = getSupportedRates(rates);
  const amount = Number(amountInNgn) || 0;
  const rate = supportedRates[currencyCode] || supportedRates[BASE_CURRENCY];
  return amount * rate;
};

export const convertToBaseCurrency = (
  amountInSelectedCurrency,
  currencyCode,
  rates = DEFAULT_CURRENCY_RATES
) => {
  const supportedRates = getSupportedRates(rates);
  const amount = Number(amountInSelectedCurrency) || 0;
  const rate = supportedRates[currencyCode] || supportedRates[BASE_CURRENCY];
  return rate === 0 ? amount : amount / rate;
};

export const formatCurrencyNumber = (value, options = {}) => {
  return Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    ...options,
  });
};

export const formatDisplayAmount = (
  amountInNgn,
  currencyCode,
  rates = DEFAULT_CURRENCY_RATES,
  options = {}
) => {
  const convertedAmount = convertFromBaseCurrency(
    amountInNgn,
    currencyCode,
    rates
  );
  return `${getCurrencySymbol(currencyCode)}${formatCurrencyNumber(
    convertedAmount,
    options
  )}`;
};

export const fetchLatestCurrencyRates = async () => {
  const response = await fetch("https://open.er-api.com/v6/latest/NGN");
  const payload = await response.json();

  if (payload.result !== "success" || !payload.rates) {
    throw new Error("Unable to load latest currency rates.");
  }

  return {
    rates: getSupportedRates(payload.rates),
    updatedAt: payload.time_last_update_utc || DEFAULT_RATES_UPDATED_AT,
  };
};
