import { useEffect, useState } from "react";
import { auth, db } from "../../firebase-config";
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import { motion } from "framer-motion";
import Swal from "../../utils/feedback";
import {
  CURRENCIES,
  getCurrencySymbol,
  getCurrencyName,
} from "../../utils/currencyUtils";
import { useSettings } from "../../Context/CurrencyContext";

const CurrencySection = ({
  loading,
  setLoading,
  setError,
  setSuccess,
  expanded,
  toggleSection,
}) => {
  const [currency, setCurrency] = useState("NGN");
  const { exchangeRatesUpdatedAt } = useSettings();

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const settingsRef = doc(db, "userSettings", user.uid);
    const unsubscribe = onSnapshot(
      settingsRef,
      (docSnapshot) => {
        if (docSnapshot.exists() && docSnapshot.data().currency) {
          setCurrency(docSnapshot.data().currency);
        } else {
          setCurrency("NGN");
        }
      },
      (err) => {
        console.error("Failed to fetch currency:", err);
        setError("Failed to load currency: " + err.message);
      }
    );

    return () => unsubscribe();
  }, [setError]);

  const handleSaveCurrency = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const user = auth.currentUser;
    if (!user) {
      setError("You must be signed in to save settings.");
      setLoading(false);
      return;
    }

    try {
      await setDoc(doc(db, "userSettings", user.uid), { currency }, { merge: true });
      setSuccess("Currency updated successfully!");
      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Currency updated successfully!",
        confirmButtonColor: "#003F51",
      });
    } catch (err) {
      setError("Failed to update currency: " + err.message);
      console.error("Error saving currency:", err);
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
                Select Display Currency
              </label>
              <select
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
              >
                {CURRENCIES.map((curr) => (
                  <option key={curr.code} value={curr.code}>
                    {curr.code} ({getCurrencySymbol(curr.code)}) -{" "}
                    {getCurrencyName(curr.code)}
                  </option>
                ))}
              </select>
            </div>
            <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-600">
              SpendXP stores values in NGN and converts them for display using
              the latest available average exchange data.
              <div className="mt-1 font-semibold text-[#003F51]">
                Rates last updated: {exchangeRatesUpdatedAt}
              </div>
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
