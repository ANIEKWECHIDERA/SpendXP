export const hasIncomeCycleConfigured = (incomeCycles) => {
  const salaryAmount = Number(incomeCycles?.salary?.amount || 0);
  const recurringCycles = incomeCycles?.recurring || [];

  return salaryAmount > 0 || recurringCycles.some((cycle) => Number(cycle?.amount || 0) > 0);
};

export const hasNotificationAutomationConfigured = (notifications) =>
  Boolean(
    notifications?.dailyReminder ||
      notifications?.weeklySummary ||
      notifications?.dailyExpenseReport
  );

export const hasMeaningfulBudgetSetup = (budgets, budgetSettings) =>
  (budgets?.length || 0) > 0 ||
  Number(budgetSettings?.monthlySavingsGoal || 0) > 0 ||
  Number(budgetSettings?.monthlyExpenseLimit || 0) > 0;

export const hasCustomCategories = (categories) => {
  const expenseCount = categories?.expense?.length || 0;
  const incomeCount = categories?.income?.length || 0;

  return expenseCount > 8 || incomeCount > 5;
};

export const buildOnboardingSteps = ({
  transactionCount = 0,
  budgets = [],
  budgetSettings,
  incomeCycles,
  notifications,
  categories,
}) => {
  const steps = [
    {
      id: "first-transaction",
      index: 1,
      title: "Log your first transaction",
      description:
        "Add at least one expense or income entry so the dashboard and analytics can start learning from real activity.",
      done: transactionCount > 0,
      to: "/input",
      actionLabel: "Add Transaction",
      completedActionLabel: "Add Another",
    },
    {
      id: "income-cycle",
      index: 2,
      title: "Set up income cycles",
      description:
        "Define your salary or recurring income so savings guidance and timing-based reporting stay realistic.",
      done: hasIncomeCycleConfigured(incomeCycles),
      to: "/settings",
      actionLabel: "Set Income",
      completedActionLabel: "Review Income",
    },
    {
      id: "budget-plan",
      index: 3,
      title: "Create a budget plan",
      description:
        "Add category budgets or monthly targets to turn plain tracking into actionable control.",
      done: hasMeaningfulBudgetSetup(budgets, budgetSettings),
      to: "/dashboard",
      actionLabel: "Set Budget",
      completedActionLabel: "Review Budget",
    },
    {
      id: "automation",
      index: 4,
      title: "Turn on reminders and tune categories",
      description:
        "Configure notifications and customize categories so SpendXP matches the way you actually spend and report money.",
      done:
        hasNotificationAutomationConfigured(notifications) ||
        hasCustomCategories(categories),
      to: "/settings",
      actionLabel: "Open Settings",
      completedActionLabel: "Refine Settings",
    },
  ];

  return steps;
};

export const shouldShowOnboardingChecklist = ({
  isReady,
  onboardingPreferences,
  steps,
}) =>
  Boolean(
    isReady &&
      !onboardingPreferences?.checklistDismissed &&
      steps.some((step) => !step.done)
  );
