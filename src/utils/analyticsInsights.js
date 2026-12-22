const DAY_MS = 86400000;

const parseDateKey = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? time : null;
};

const dateKey = (time) => new Date(time).toISOString().slice(0, 10);

export function buildAnalyticsInsights(transactions, filters = {}, comparisonTransactions = []) {
  const valid = transactions.filter((item) => (item.type === "expense" || item.type === "income") && item.amount !== null && item.amount !== "" && Number.isFinite(Number(item.amount)) && parseDateKey(item.date) !== null);
  const expenseEntries = valid.filter((item) => item.type === "expense" && Number(item.amount) >= 0);
  const incomeEntries = valid.filter((item) => item.type === "income");
  const expenses = expenseEntries.reduce((sum, item) => sum + Number(item.amount), 0);
  const income = incomeEntries.reduce((sum, item) => sum + Number(item.amount), 0);
  const categories = new Map();
  const daily = new Map();
  for (const entry of expenseEntries) {
    const name = typeof entry.category === "string" && entry.category.trim() ? entry.category.trim() : "Uncategorised";
    categories.set(name, (categories.get(name) || 0) + Number(entry.amount));
    daily.set(entry.date, (daily.get(entry.date) || 0) + Number(entry.amount));
  }
  const rankedCategories = [...categories].filter(([, amount]) => amount > 0).map(([name, amount]) => ({ name, amount, share: expenses > 0 ? amount / expenses : 0 })).sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name));
  const dates = valid.map((item) => parseDateKey(item.date));
  const start = parseDateKey(filters.startDate) ?? (dates.length ? Math.min(...dates) : null);
  const end = parseDateKey(filters.endDate) ?? (dates.length ? Math.max(...dates) : null);
  const days = start !== null && end !== null && end >= start ? Math.floor((end - start) / DAY_MS) + 1 : 0;
  const bucketDays = days <= 14 ? 1 : Math.ceil(days / 12);
  const buckets = [];
  if (days > 0) {
    const count = Math.ceil(days / bucketDays);
    for (let index = 0; index < count; index += 1) {
      const bucketStart = start + index * bucketDays * DAY_MS;
      const bucketEnd = Math.min(end, bucketStart + (bucketDays - 1) * DAY_MS);
      buckets.push({ start: dateKey(bucketStart), end: dateKey(bucketEnd), amount: 0 });
    }
    for (const entry of expenseEntries) {
      const index = Math.floor((parseDateKey(entry.date) - start) / (bucketDays * DAY_MS));
      if (index >= 0 && index < buckets.length) buckets[index].amount += Number(entry.amount);
    }
  }
  const largestExpense = expenseEntries.reduce((largest, item) => !largest || Number(item.amount) > Number(largest.amount) ? item : largest, null);
  const highestDay = [...daily].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0] || null;
  const previousExpenses = comparisonTransactions.filter((item) => item.type === "expense" && Number.isFinite(Number(item.amount)) && Number(item.amount) >= 0).reduce((sum, item) => sum + Number(item.amount), 0);

  return { validCount: valid.length, expenseCount: expenseEntries.length, incomeCount: incomeEntries.length, expenses, income, net: income - expenses, rankedCategories, days, start: start === null ? "" : dateKey(start), end: end === null ? "" : dateKey(end), buckets, largestExpense, highestDay, previousExpenses };
}

export function previousPeriodRange(startDate, endDate) {
  const start = parseDateKey(startDate);
  const end = parseDateKey(endDate);
  if (start === null || end === null || end < start) return null;
  const days = Math.floor((end - start) / DAY_MS) + 1;
  return { startDate: dateKey(start - days * DAY_MS), endDate: dateKey(start - DAY_MS) };
}

export function formatCompactAxisValue(value) {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value).replace("K", "k");
}

export function buildHistoricalAnalytics(transactions, filters = {}, today) {
  const anchor = parseDateKey(filters.endDate) ?? parseDateKey(today);
  if (anchor === null) return { monthly: [], weekly: [], savings: [] };
  const start = parseDateKey(filters.startDate);
  const selectedEnd = Math.min(anchor, parseDateKey(filters.endDate) ?? anchor);
  const entries = transactions.filter((item) => {
    const time = parseDateKey(item.date);
    return time !== null && time <= selectedEnd && (start === null || time >= start) && item.amount !== null && item.amount !== "" && Number.isFinite(Number(item.amount));
  });
  const makeBucket = (from, to) => {
    const covered = (start === null || to >= start) && from <= selectedEnd;
    const matching = entries.filter((item) => {
      const time = parseDateKey(item.date);
      return time >= from && time <= to;
    });
    const expense = matching.filter((item) => item.type === "expense" && Number(item.amount) >= 0).reduce((sum, item) => sum + Number(item.amount), 0);
    const incomeEntries = matching.filter((item) => item.type === "income");
    const income = incomeEntries.reduce((sum, item) => sum + Number(item.amount), 0);
    return { start: dateKey(from), end: dateKey(to), partial: covered && ((start !== null && start > from) || selectedEnd < to), expenses: covered ? expense : null, net: covered && incomeEntries.length ? income - expense : null };
  };
  const anchorDate = new Date(anchor);
  const year = anchorDate.getUTCFullYear();
  const month = anchorDate.getUTCMonth();
  const monthBucket = (offset) => {
    const from = Date.UTC(year, month + offset, 1);
    const to = Date.UTC(year, month + offset + 1, 1) - DAY_MS;
    return makeBucket(from, to);
  };
  return {
    monthly: Array.from({ length: 12 }, (_, index) => monthBucket(index - month)),
    weekly: Array.from({ length: 4 }, (_, index) => {
      const to = anchor - (3 - index) * 7 * DAY_MS;
      return makeBucket(to - 6 * DAY_MS, to);
    }),
    savings: Array.from({ length: 12 }, (_, index) => monthBucket(index - 11)),
  };
}
