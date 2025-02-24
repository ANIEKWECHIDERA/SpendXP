// CurrencySection.jsx
import React, { useState, useEffect } from "react";
// import { auth, db } from "../firebase-config";
// import { doc, setDoc, getDoc } from "firebase/firestore";
import { motion } from "framer-motion";

const CurrencySection = ({
  loading,
  setLoading,
  error,
  setError,
  success,
  setSuccess,
  expanded,
  toggleSection,
}) => {
  const [currency, setCurrency] = useState("USD");

  const currencies = [
    { code: "USD", symbol: "$" },
    { code: "EUR", symbol: "€" },
    { code: "GBP", symbol: "£" },
    { code: "JPY", symbol: "¥" },
    { code: "NGN", symbol: "₦" },
  ];

  useEffect(() => {
    const fetchCurrency = async () => {
      const user = auth.currentUser;
      if (user) {
        const settingsDoc = await getDoc(doc(db, "userSettings", user.uid));
        if (settingsDoc.exists() && settingsDoc.data().currency) {
          setCurrency(settingsDoc.data().currency);
        }
      }
    };
    fetchCurrency();
  }, []);

  const handleSaveCurrency = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const user = auth.currentUser;
    try {
      await setDoc(
        doc(db, "userSettings", user.uid),
        { currency },
        { merge: true }
      );
      setSuccess("Currency updated successfully!");
    } catch (err) {
      setError("Failed to update currency: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mb-4">
      <button
        onClick={toggleSection}
        className="w-full flex justify-between items-center p-4 bg-white rounded-lg shadow-md text-[#003F51] font-semibold"
      >
        Currency
        <svg
          className={`w-5 h-5 transform ${expanded ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {expanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-white p-4 rounded-b-lg shadow-md mt-1"
        >
          <form onSubmit={handleSaveCurrency} className="space-y-6">
            <div>
              <label
                htmlFor="currency"
                className="block text-sm font-medium text-[#003F51]"
              >
                Select Currency
              </label>
              <select
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
              >
                {currencies.map((curr) => (
                  <option key={curr.code} value={curr.code}>
                    {curr.code} ({curr.symbol})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2 bg-[#003F51] text-white rounded-md font-medium hover:bg-[#002F3D] transition-colors duration-150 ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Saving..." : "Save Currency"}
            </button>
          </form>
        </motion.div>
      )}
    </section>
  );
};

export default CurrencySection;
