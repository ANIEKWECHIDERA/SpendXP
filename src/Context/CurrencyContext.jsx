// src/context/SettingsContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";
import { auth, db } from "../firebase-config";
import { doc, onSnapshot } from "firebase/firestore";

const currencies = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "JPY", symbol: "¥" },
  { code: "NGN", symbol: "₦" },
];

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [currency, setCurrency] = useState("NGN");
  const [currencySymbol, setCurrencySymbol] = useState("₦");
  const [incomeCycles, setIncomeCycles] = useState({
    salary: { amount: 0, dayOfMonth: 1 },
    recurring: [],
  });
  const [budgetSettings, setBudgetSettings] = useState({
    monthlySavingsGoal: 0,
    monthlyExpenseLimit: 0,
  });
  const [isInitialized, setIsInitialized] = useState(false); // Track initialization

  useEffect(() => {
    // Listen to auth state changes to ensure user is available
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        const settingsRef = doc(db, "userSettings", user.uid);
        const unsubscribeSnapshot = onSnapshot(
          settingsRef,
          (docSnapshot) => {
            if (docSnapshot.exists()) {
              const data = docSnapshot.data();
              const userCurrency = data.currency || "NGN";
              setCurrency(userCurrency);
              const selectedCurrency = currencies.find(
                (c) => c.code === userCurrency
              );
              setCurrencySymbol(
                selectedCurrency ? selectedCurrency.symbol : "₦"
              );
              setIncomeCycles(
                data.incomeCycles || {
                  salary: { amount: 0, dayOfMonth: 1 },
                  recurring: [],
                }
              );
              setBudgetSettings({
                monthlySavingsGoal: data.monthlySavingsGoal || 0,
                monthlyExpenseLimit: data.monthlyExpenseLimit || 0,
              });
            } else {
              // If document doesn't exist, set defaults but allow updates
              setCurrency("NGN");
              setCurrencySymbol("₦");
              setIncomeCycles({
                salary: { amount: 0, dayOfMonth: 1 },
                recurring: [],
              });
              setBudgetSettings({
                monthlySavingsGoal: 0,
                monthlyExpenseLimit: 0,
              });
            }
            setIsInitialized(true); // Mark as initialized once data is fetched
          },
          (err) => {
            console.error("Failed to fetch settings:", err);
            setIsInitialized(true); // Mark initialized even on error to avoid infinite loading
          }
        );
        return () => unsubscribeSnapshot();
      } else {
        // Reset to defaults if no user is signed in
        setCurrency("NGN");
        setCurrencySymbol("₦");
        setIncomeCycles({
          salary: { amount: 0, dayOfMonth: 1 },
          recurring: [],
        });
        setBudgetSettings({ monthlySavingsGoal: 0, monthlyExpenseLimit: 0 });
        setIsInitialized(true);
      }
    });

    return () => unsubscribeAuth();
  }, []); // No dependencies; runs once and listens to auth changes

  return (
    <SettingsContext.Provider
      value={{
        currency,
        currencySymbol,
        incomeCycles,
        budgetSettings,
        isInitialized,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};
