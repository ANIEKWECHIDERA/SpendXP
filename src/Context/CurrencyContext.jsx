/* eslint-disable react/prop-types */
import {
  createContext,
  useContext,
  useMemo,
  useState,
  useEffect,
  useCallback,
} from "react";
import { auth, db } from "../firebase-config";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import {
  defaultBudgetSettings,
  defaultNotifications,
  defaultAnalyticsPreferences,
  defaultOnboardingPreferences,
  normalizeNotifications,
  normalizeAnalyticsPreferences,
  normalizeOnboardingPreferences,
} from "../utils/settingsDefaults";
import {
  normalizeCategories,
  addCategoryToCollection,
  normalizeCategoryName,
  updateCategoryInCollection,
  removeCategoryFromCollection,
} from "../utils/categoryDefaults";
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
  const [onboardingPreferences, setOnboardingPreferences] = useState(
    defaultOnboardingPreferences
  );
  const [categories, setCategories] = useState(normalizeCategories());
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
              setOnboardingPreferences(
                normalizeOnboardingPreferences(data.onboarding)
              );
              setCategories(normalizeCategories(data.categories));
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
              setOnboardingPreferences(defaultOnboardingPreferences);
              setCategories(normalizeCategories());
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
      setOnboardingPreferences(defaultOnboardingPreferences);
      setCategories(normalizeCategories());
      setIsInitialized(true);
    });

    return () => unsubscribeAuth();
  }, []);

  const addCategory = useCallback(async (type, categoryName) => {
    const user = auth.currentUser;
    const normalizedName = normalizeCategoryName(categoryName);
    if (!user || !normalizedName) {
      return "";
    }

    const updatedCategories = addCategoryToCollection(
      categories,
      type,
      normalizedName
    );

    setCategories(updatedCategories);
    await setDoc(
      doc(db, "userSettings", user.uid),
      { categories: updatedCategories },
      { merge: true }
    );

    const matchingCategory = updatedCategories[type === "income" ? "income" : "expense"].find(
      (category) => category.toLowerCase() === normalizedName.toLowerCase()
    );

    return matchingCategory || normalizedName;
  }, [categories]);

  const renameCategory = useCallback(async (type, previousName, nextName) => {
    const user = auth.currentUser;
    const normalizedNextName = normalizeCategoryName(nextName);
    if (!user || !normalizedNextName) {
      return "";
    }

    const updatedCategories = updateCategoryInCollection(
      categories,
      type,
      previousName,
      normalizedNextName
    );

    setCategories(updatedCategories);
    await setDoc(
      doc(db, "userSettings", user.uid),
      { categories: updatedCategories },
      { merge: true }
    );

    return normalizedNextName;
  }, [categories]);

  const removeCategory = useCallback(async (type, categoryName) => {
    const user = auth.currentUser;
    if (!user) {
      return;
    }

    const updatedCategories = removeCategoryFromCollection(
      categories,
      type,
      categoryName
    );

    setCategories(updatedCategories);
    await setDoc(
      doc(db, "userSettings", user.uid),
      { categories: updatedCategories },
      { merge: true }
    );
  }, [categories]);

  const updateOnboardingPreferences = useCallback(async (updates) => {
    const user = auth.currentUser;
    if (!user) {
      return defaultOnboardingPreferences;
    }

    const nextPreferences = normalizeOnboardingPreferences({
      ...onboardingPreferences,
      ...updates,
    });

    setOnboardingPreferences(nextPreferences);
    await setDoc(
      doc(db, "userSettings", user.uid),
      { onboarding: nextPreferences },
      { merge: true }
    );

    return nextPreferences;
  }, [onboardingPreferences]);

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
      onboardingPreferences,
      categories,
      exchangeRates: supportedRates,
      exchangeRatesUpdatedAt,
      isInitialized,
      getCategoriesForType: (type) =>
        categories[type === "income" ? "income" : "expense"],
      addCategory,
      renameCategory,
      removeCategory,
      updateOnboardingPreferences,
      convertFromBaseCurrency: (amountInNgn, currencyCode = currency) =>
        convertFromBase(amountInNgn, currencyCode, supportedRates),
      convertToBaseCurrency: (amountInSelectedCurrency, currencyCode = currency) =>
        convertToBase(amountInSelectedCurrency, currencyCode, supportedRates),
      formatDisplayAmount: (amountInNgn, options = {}, currencyCode = currency) =>
        formatBaseDisplayAmount(amountInNgn, currencyCode, supportedRates, options),
    };
  }, [
    analyticsPreferences,
    categories,
    budgetSettings,
    currency,
    currencySymbol,
    exchangeRates,
    exchangeRatesUpdatedAt,
    incomeCycles,
    isInitialized,
    notifications,
    onboardingPreferences,
    addCategory,
    removeCategory,
    renameCategory,
    updateOnboardingPreferences,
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
