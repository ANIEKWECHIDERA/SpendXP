export const DEFAULT_CATEGORIES = {
  expense: [
    "Transport",
    "Food",
    "Utilities",
    "Entertainment",
    "Rent",
    "Data",
    "Airtime",
    "Other",
  ],
  income: ["Salary", "Freelance", "Investments", "Gifts", "Other"],
};

const normalizeCategoryList = (categories) => {
  if (!Array.isArray(categories)) {
    return [];
  }

  return categories
    .map((category) =>
      typeof category === "string" ? category.trim() : ""
    )
    .filter(Boolean);
};

const mergeUniqueCategories = (...categoryGroups) => {
  const seen = new Set();

  return categoryGroups.flat().filter((category) => {
    const key = category.toLowerCase();
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
};

const hasOwnCategoryList = (storedCategories, type) =>
  Object.prototype.hasOwnProperty.call(storedCategories || {}, type) &&
  Array.isArray(storedCategories?.[type]);

export const normalizeCategoryName = (categoryName) => {
  if (typeof categoryName !== "string") {
    return "";
  }

  return categoryName.trim().replace(/\s+/g, " ");
};

export const normalizeCategories = (storedCategories = {}) => ({
  expense: hasOwnCategoryList(storedCategories, "expense")
    ? mergeUniqueCategories(normalizeCategoryList(storedCategories.expense))
    : [...DEFAULT_CATEGORIES.expense],
  income: hasOwnCategoryList(storedCategories, "income")
    ? mergeUniqueCategories(normalizeCategoryList(storedCategories.income))
    : [...DEFAULT_CATEGORIES.income],
});

export const addCategoryToCollection = (
  currentCategories,
  type,
  categoryName
) => {
  const normalizedType = type === "income" ? "income" : "expense";
  const normalizedName = normalizeCategoryName(categoryName);

  if (!normalizedName) {
    return normalizeCategories(currentCategories);
  }

  const safeCategories = normalizeCategories(currentCategories);
  const existingCategories = safeCategories[normalizedType];
  const alreadyExists = existingCategories.some(
    (category) => category.toLowerCase() === normalizedName.toLowerCase()
  );

  if (alreadyExists) {
    return safeCategories;
  }

  return {
    ...safeCategories,
    [normalizedType]: [...existingCategories, normalizedName],
  };
};

export const updateCategoryInCollection = (
  currentCategories,
  type,
  previousName,
  nextName
) => {
  const normalizedType = type === "income" ? "income" : "expense";
  const normalizedPreviousName = normalizeCategoryName(previousName);
  const normalizedNextName = normalizeCategoryName(nextName);
  const safeCategories = normalizeCategories(currentCategories);

  if (!normalizedPreviousName || !normalizedNextName) {
    return safeCategories;
  }

  return {
    ...safeCategories,
    [normalizedType]: safeCategories[normalizedType].map((category) =>
      category.toLowerCase() === normalizedPreviousName.toLowerCase()
        ? normalizedNextName
        : category
    ),
  };
};

export const removeCategoryFromCollection = (
  currentCategories,
  type,
  categoryName
) => {
  const normalizedType = type === "income" ? "income" : "expense";
  const normalizedName = normalizeCategoryName(categoryName);
  const safeCategories = normalizeCategories(currentCategories);

  if (!normalizedName) {
    return safeCategories;
  }

  return {
    ...safeCategories,
    [normalizedType]: safeCategories[normalizedType].filter(
      (category) => category.toLowerCase() !== normalizedName.toLowerCase()
    ),
  };
};
