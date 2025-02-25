import React, { useState } from "react";
import { db, auth } from "../firebase-config";
import { collection, addDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import Header from "../components/Header";
import { useNavigate } from "react-router-dom";

const CreateExpense = () => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0], // Default to today
    category: "",
    description: "",
    amount: "",
    type: "expense",
    currency: "USD",
    receipt: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate(); // Added for navigation

  // Categories based on type
  const expenseCategories = [
    "Transport",
    "Food",
    "Utilities",
    "Entertainment",
    "Rent",
    "Data",
    "Airtime",
    "Other",
  ];
  const incomeCategories = [
    "Salary",
    "Freelance",
    "Investments",
    "Gifts",
    "Other",
  ];

  // Currency options
  const currencies = [
    { code: "USD", symbol: "$" },
    { code: "EUR", symbol: "€" },
    { code: "GBP", symbol: "£" },
    { code: "JPY", symbol: "¥" },
    { code: "NGN", symbol: "₦" },
  ];

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
      ...(name === "type" ? { category: "" } : {}),
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const user = auth.currentUser;
    if (!user) {
      setError("You must be signed in to add a transaction.");
      setLoading(false);
      return;
    }

    try {
      const transactionData = {
        userId: user.uid, // Added userId
        date: formData.date,
        category: formData.category,
        description: formData.description,
        amount: parseFloat(formData.amount),
        type: formData.type,
        currency: formData.currency,
        timestamp: new Date().toISOString(),
      };

      // Save to Firestore
      await addDoc(collection(db, "transactions"), transactionData);
      setSuccess("Transaction added successfully!");
      setFormData({
        date: new Date().toISOString().split("T")[0],
        category: "",
        description: "",
        amount: "",
        type: formData.type,
        currency: "USD",
        receipt: null,
      });
      navigate("/dashboard"); // Redirect to dashboard on success
    } catch (err) {
      setError("Failed to save transaction: " + err.message);
      console.error("Firestore error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Dynamic categories and title based on type
  const currentCategories =
    formData.type === "expense" ? expenseCategories : incomeCategories;
  const formTitle =
    formData.type === "expense" ? "Create Expense" : "Add Income";

  return (
    <>
      <Header />
      <div className="bg-gray-50 flex items-center justify-center my-10 p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md bg-white rounded-lg shadow-md p-6"
        >
          <h1
            className={`text-2xl font-semibold mb-6 text-center ${
              formData.type === "expense" ? "text-[#003F51]" : "text-[#003F51]"
            }`}
          >
            {formTitle}
          </h1>

          {/* Type Radio Buttons */}
          <div className="flex gap-6 mb-6 justify-center">
            <label className="flex items-center text-sm font-medium text-[#003F51]">
              <input
                type="radio"
                name="type"
                value="expense"
                checked={formData.type === "expense"}
                onChange={handleChange}
                className="mr-2 accent-[#003F51]"
              />
              Expense
            </label>
            <label className="flex items-center text-sm font-medium text-[#003F51]">
              <input
                type="radio"
                name="type"
                value="income"
                checked={formData.type === "income"}
                onChange={handleChange}
                className="mr-2 accent-[#003F51]"
              />
              Income
            </label>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Date Selector */}
            <div>
              <label
                htmlFor="date"
                className="block text-sm font-medium text-[#003F51]"
              >
                Date
              </label>
              <input
                type="date"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                max={new Date().toISOString().split("T")[0]}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                required
              />
            </div>

            {/* Category Dropdown */}
            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium text-[#003F51]"
              >
                Category
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                required
              >
                <option value="" disabled>
                  Select a category
                </option>
                {currentCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-[#003F51]"
              >
                Description
              </label>
              <input
                type="text"
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder={
                  formData.type === "expense"
                    ? "e.g., Groceries at Supermarket"
                    : "e.g., Monthly Salary"
                }
                className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
              />
            </div>

            {/* Amount and Currency */}
            <div className="flex gap-2">
              <div className="flex-1">
                <label
                  htmlFor="amount"
                  className="block text-sm font-medium text-[#003F51]"
                >
                  Amount
                </label>
                <input
                  type="number"
                  id="amount"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                  required
                />
              </div>
              {/* <div className="w-24">
                <label
                  htmlFor="currency"
                  className="block text-sm font-medium text-[#003F51]"
                >
                  Currency
                </label>
                <select
                  id="currency"
                  name="currency"
                  value={formData.currency}
                  onChange={handleChange}
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-[#003F51] focus:border-[#003F51]"
                >
                  {currencies.map((curr) => (
                    <option key={curr.code} value={curr.code}>
                      {curr.code} ({curr.symbol})
                    </option>
                  ))}
                </select>
              </div> */}
            </div>

            {/* Feedback Messages */}
            {error && <p className="text-red-500 text-sm">{error}</p>}
            {success && <p className="text-green-500 text-sm">{success}</p>}

            {/* Save Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2 mt-4 rounded-md text-white font-medium transition-colors duration-150 ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : formData.type === "expense"
                  ? "bg-[#003F51] hover:bg-[#002F3D]"
                  : "bg-[#003F51] hover:bg-[#002F3D] text-[#003F51]"
              }`}
            >
              {loading
                ? "Saving..."
                : `Save ${formData.type === "expense" ? "Expense" : "Income"}`}
            </button>
          </form>
        </motion.div>
      </div>
    </>
  );
};

export default CreateExpense;
