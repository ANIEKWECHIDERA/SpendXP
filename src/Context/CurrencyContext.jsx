// CurrencyContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";
// import { auth, db } from "../firebase-config";
// import { doc, onSnapshot } from "firebase/firestore";

const CurrencyContext = createContext();

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState("USD");

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      const settingsRef = doc(db, "userSettings", user.uid);
      const unsubscribe = onSnapshot(settingsRef, (doc) => {
        if (doc.exists()) {
          setCurrency(doc.data().currency || "USD");
        }
      });
      return () => unsubscribe();
    }
  }, []);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);
