/* eslint-disable react/prop-types */
import { useState } from "react";
import { motion } from "framer-motion";
import Swal from "../../utils/feedback";
import { useSettings } from "../../Context/CurrencyContext";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../ui/tabs";

const categoryTypes = [
  { key: "expense", label: "Expense Categories" },
  { key: "income", label: "Income Categories" },
];

const CategoriesSection = ({
  loading,
  setLoading,
  setError,
  setSuccess,
  expanded,
  toggleSection,
}) => {
  const { categories, addCategory, renameCategory, removeCategory } =
    useSettings();
  const [drafts, setDrafts] = useState({ expense: "", income: "" });
  const [editingKey, setEditingKey] = useState(null);
  const [editingValue, setEditingValue] = useState("");
  const [activeTab, setActiveTab] = useState("expense");

  const handleAddCategory = async (type) => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const savedCategory = await addCategory(type, drafts[type]);
      if (!savedCategory) {
        setError("Enter a category name before saving.");
        return;
      }

      setDrafts((prev) => ({ ...prev, [type]: "" }));
      setSuccess(`${savedCategory} added to ${type} categories.`);
    } catch (err) {
      setError("Failed to add category: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartEdit = (type, category) => {
    setEditingKey(`${type}:${category}`);
    setEditingValue(category);
  };

  const handleSaveEdit = async (type, previousName) => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const updatedName = await renameCategory(type, previousName, editingValue);
      if (!updatedName) {
        setError("Enter a category name before saving.");
        return;
      }

      setEditingKey(null);
      setEditingValue("");
      setSuccess(`${previousName} renamed to ${updatedName}.`);
    } catch (err) {
      setError("Failed to rename category: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveCategory = async (type, category) => {
    const result = await Swal.fire({
      title: "Remove category?",
      text: `This removes "${category}" from future selection lists. Existing transactions and budgets will keep their current label.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#003F51",
      cancelButtonColor: "#FFE379",
      confirmButtonText: "Remove",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) {
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await removeCategory(type, category);
      if (editingKey === `${type}:${category}`) {
        setEditingKey(null);
        setEditingValue("");
      }
      setSuccess(`${category} removed from ${type} categories.`);
    } catch (err) {
      setError("Failed to remove category: " + err.message);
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
        Categories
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
          className="mt-1 space-y-6 rounded-b-lg bg-white p-4 shadow-md"
        >
          <div className="rounded-lg bg-gray-50 p-3 text-xs text-gray-600">
            Manage the category lists used across transaction entry, budgets,
            and transaction editing. Renaming or removing a category here does
            not rewrite existing historical records automatically.
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <TabsList className="w-full sm:w-auto">
                {categoryTypes.map(({ key, label }) => (
                  <TabsTrigger
                    key={key}
                    value={key}
                    className="flex-1 sm:flex-none"
                  >
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
              <span className="text-xs text-gray-500">
                {categories[activeTab].length} total
              </span>
            </div>

            {categoryTypes.map(({ key, label }) => (
              <TabsContent key={key} value={key} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#003F51]">
                    {label}
                  </h3>
                  <span className="text-xs text-gray-500">
                    {categories[key].length} total
                  </span>
                </div>

                <div className="space-y-2">
                  {categories[key].map((category) => {
                    const currentEditKey = `${key}:${category}`;
                    const isEditing = editingKey === currentEditKey;

                    return (
                      <div
                        key={currentEditKey}
                        className="rounded-lg border border-gray-200 p-3"
                      >
                        {isEditing ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={editingValue}
                              onChange={(e) => setEditingValue(e.target.value)}
                              className="w-full rounded-md border border-gray-300 p-2 text-sm focus:border-[#003F51] focus:ring-[#003F51]"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(key, category)}
                                disabled={loading}
                                className="flex-1 rounded-md bg-[#003F51] py-2 text-sm font-medium text-white hover:bg-[#002F3D] disabled:opacity-50"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingKey(null);
                                  setEditingValue("");
                                }}
                                className="flex-1 rounded-md bg-[#FFE379] py-2 text-sm font-medium text-[#003F51] hover:bg-[#FFD94C]"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <span className="break-words text-sm text-[#003F51]">
                              {category}
                            </span>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(key, category)}
                                className="flex-1 rounded-md bg-[#003F51] px-3 py-2 text-sm font-medium text-white hover:bg-[#002F3D] sm:flex-none"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveCategory(key, category)}
                                className="flex-1 rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100 sm:flex-none"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2 rounded-lg border border-dashed border-gray-300 p-3">
                  <label className="block text-sm font-medium text-[#003F51]">
                    Add new {key} category
                  </label>
                  <input
                    type="text"
                    value={drafts[key]}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    placeholder={`Enter ${key} category name`}
                    className="w-full rounded-md border border-gray-300 p-2 text-sm focus:border-[#003F51] focus:ring-[#003F51]"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddCategory(key)}
                    disabled={loading}
                    className="w-full rounded-md bg-[#003F51] py-2 text-sm font-medium text-white hover:bg-[#002F3D] disabled:opacity-50"
                  >
                    Add {key} category
                  </button>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </motion.div>
      )}
    </section>
  );
};

export default CategoriesSection;
