import React, { createContext, useContext, useState, useEffect } from "react";
import { auth, db } from "../firebase-config";
import { doc, onSnapshot } from "firebase/firestore";

// Currency options with symbols
const currencies = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "JPY", symbol: "¥" },
  { code: "NGN", symbol: "₦" },
];

const CurrencyContext = createContext();

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState("NGN"); // Default currency code
  const [currencySymbol, setCurrencySymbol] = useState("₦"); // Default symbol

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      const settingsRef = doc(db, "userSettings", user.uid);
      const unsubscribe = onSnapshot(
        settingsRef,
        (doc) => {
          if (doc.exists()) {
            const userCurrency = doc.data().currency || "NGN";
            setCurrency(userCurrency);
            const selectedCurrency = currencies.find(
              (c) => c.code === userCurrency
            );
            setCurrencySymbol(selectedCurrency ? selectedCurrency.symbol : "₦");
          }
        },
        (err) => {
          console.error("Failed to fetch currency:", err);
        }
      );
      return () => unsubscribe();
    }
  }, []);

  return (
    <CurrencyContext.Provider value={{ currency, currencySymbol, setCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
};
