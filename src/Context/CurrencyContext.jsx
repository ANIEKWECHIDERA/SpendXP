import { createContext, useContext, useMemo, useState, useEffect } from "react";
import { auth, db } from "../firebase-config";
import { doc, onSnapshot } from "firebase/firestore";
import {
  defaultBudgetSettings,
  defaultNotifications,
  defaultAnalyticsPreferences,
  normalizeNotifications,
  normalizeAnalyticsPreferences,
} from "../utils/settingsDefaults";
import {
  BASE_CURRENCY,
  DEFAULT_CURRENCY_RATES,
  DEFAULT_RATES_UPDATED_AT,
  getCurrencySymbol,
  getSupportedRates,
  convertFromBaseCurrency as convertFromBase,
  convertToBaseCurrency as convertToBase,
  formatDisplayAmount as formatBaseDisplayAmount,
  fetchLatestCurrencyRates,
} from "../utils/currencyUtils";

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [currency, setCurrency] = useState(BASE_CURRENCY);
  const [currencySymbol, setCurrencySymbol] = useState("\u20A6");
  const [incomeCycles, setIncomeCycles] = useState({
    salary: { amount: 0, day: null, frequency: "monthly" },
    recurring: [],
  });
  const [budgetSettings, setBudgetSettings] = useState(defaultBudgetSettings);
  const [notifications, setNotifications] = useState(defaultNotifications);
  const [analyticsPreferences, setAnalyticsPreferences] = useState(
    defaultAnalyticsPreferences
  );
  const [exchangeRates, setExchangeRates] = useState(DEFAULT_CURRENCY_RATES);
  const [exchangeRatesUpdatedAt, setExchangeRatesUpdatedAt] = useState(
    DEFAULT_RATES_UPDATED_AT
  );
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadRates = async () => {
      try {
        const latestRates = await fetchLatestCurrencyRates();
        if (!isMounted) return;

        setExchangeRates(latestRates.rates);
        setExchangeRatesUpdatedAt(latestRates.updatedAt);
      } catch (err) {
        console.error("Failed to load exchange rates:", err);
      }
    };

    loadRates();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        const settingsRef = doc(db, "userSettings", user.uid);
        const unsubscribeSnapshot = onSnapshot(
          settingsRef,
          (docSnapshot) => {
            if (docSnapshot.exists()) {
              const data = docSnapshot.data();
              const userCurrency = data.currency || BASE_CURRENCY;
              setCurrency(userCurrency);
              setCurrencySymbol(getCurrencySymbol(userCurrency));
              setIncomeCycles(
                data.incomeCycles || {
                  salary: { amount: 0, day: null, frequency: "monthly" },
                  recurring: [],
                }
              );
              setBudgetSettings({
                monthlySavingsGoal: data.monthlySavingsGoal || 0,
                monthlyExpenseLimit: data.monthlyExpenseLimit || 0,
              });
              setNotifications(normalizeNotifications(data.notifications));
              setAnalyticsPreferences(
                normalizeAnalyticsPreferences(data.analyticsPreferences)
              );
            } else {
              setCurrency(BASE_CURRENCY);
              setCurrencySymbol(getCurrencySymbol(BASE_CURRENCY));
              setIncomeCycles({
                salary: { amount: 0, day: null, frequency: "monthly" },
                recurring: [],
              });
              setBudgetSettings(defaultBudgetSettings);
              setNotifications(defaultNotifications);
              setAnalyticsPreferences(defaultAnalyticsPreferences);
            }
            setIsInitialized(true);
          },
          (err) => {
            console.error("Failed to fetch settings:", err);
            setIsInitialized(true);
          }
        );

        return () => unsubscribeSnapshot();
      }

      setCurrency(BASE_CURRENCY);
      setCurrencySymbol(getCurrencySymbol(BASE_CURRENCY));
      setIncomeCycles({
        salary: { amount: 0, day: null, frequency: "monthly" },
        recurring: [],
      });
      setBudgetSettings(defaultBudgetSettings);
      setNotifications(defaultNotifications);
      setAnalyticsPreferences(defaultAnalyticsPreferences);
      setIsInitialized(true);
    });

    return () => unsubscribeAuth();
  }, []);

  const value = useMemo(() => {
    const supportedRates = getSupportedRates(exchangeRates);

    return {
      currency,
      currencyCode: currency,
      currencySymbol,
      incomeCycles,
      budgetSettings,
      notifications,
      analyticsPreferences,
      exchangeRates: supportedRates,
      exchangeRatesUpdatedAt,
      isInitialized,
      convertFromBaseCurrency: (amountInNgn, currencyCode = currency) =>
        convertFromBase(amountInNgn, currencyCode, supportedRates),
      convertToBaseCurrency: (amountInSelectedCurrency, currencyCode = currency) =>
        convertToBase(amountInSelectedCurrency, currencyCode, supportedRates),
      formatDisplayAmount: (amountInNgn, options = {}, currencyCode = currency) =>
        formatBaseDisplayAmount(amountInNgn, currencyCode, supportedRates, options),
    };
  }, [
    analyticsPreferences,
    budgetSettings,
    currency,
    currencySymbol,
    exchangeRates,
    exchangeRatesUpdatedAt,
    incomeCycles,
    isInitialized,
    notifications,
  ]);

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};
