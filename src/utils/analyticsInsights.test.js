import test from "node:test";
import assert from "node:assert/strict";
import { buildAnalyticsInsights, buildHistoricalAnalytics, formatCompactAxisValue, previousPeriodRange } from "./analyticsInsights.js";

test("summarises a filtered historic period using recorded dates", () => {
  const items = [
    { id: "1", type: "expense", category: "Food", amount: 100, date: "2024-02-28" },
    { id: "2", type: "expense", category: "Food", amount: 50, date: "2024-02-29" },
    { id: "3", type: "expense", category: "Transport", amount: 50, date: "2024-02-29" },
    { id: "4", type: "income", amount: 400, date: "2024-02-28" },
  ];
  const result = buildAnalyticsInsights(items, { startDate: "2024-02-28", endDate: "2024-02-29" });
  assert.equal(result.expenses, 200);
  assert.equal(result.income, 400);
  assert.equal(result.net, 200);
  assert.equal(result.days, 2);
  assert.deepEqual(result.buckets.map((bucket) => bucket.amount), [100, 100]);
  assert.equal(result.rankedCategories[0].name, "Food");
  assert.equal(result.rankedCategories[0].share, 0.75);
  assert.deepEqual(result.highestDay, ["2024-02-28", 100]);
});

test("previous period has the same inclusive length across year boundaries", () => {
  assert.deepEqual(previousPeriodRange("2025-01-01", "2025-01-07"), { startDate: "2024-12-25", endDate: "2024-12-31" });
  assert.equal(previousPeriodRange("", "2025-01-07"), null);
  assert.equal(previousPeriodRange("2025-02-30", "2025-03-01"), null);
});

test("empty, excluded and invalid transactions do not invent spending", () => {
  const result = buildAnalyticsInsights([{ type: "expense", amount: 50, date: "bad" }, { type: "income", amount: 100, date: "2025-05-01" }], { startDate: "2025-05-01", endDate: "2025-05-01" });
  assert.equal(result.expenses, 0);
  assert.equal(result.income, 100);
  assert.equal(result.largestExpense, null);
  assert.equal(result.rankedCategories.length, 0);
  assert.equal(result.buckets[0].amount, 0);
});

test("long periods are bounded and keep all spending in the trend", () => {
  const result = buildAnalyticsInsights([{ type: "expense", category: "Food", amount: 50, date: "2020-01-01" }, { type: "expense", category: "Food", amount: 25, date: "2025-12-31" }], { startDate: "2020-01-01", endDate: "2025-12-31" });
  assert.ok(result.buckets.length <= 12);
  assert.equal(result.buckets.reduce((sum, bucket) => sum + bucket.amount, 0), 75);
  assert.equal(result.buckets.at(-1).end, "2025-12-31");
});

test("historical windows honor the selected dates, including leap days and partial months", () => {
  const items = [
    { type: "expense", amount: 50, date: "2024-02-28" },
    { type: "income", amount: 200, date: "2024-02-29" },
    { type: "expense", amount: 25, date: "2024-03-01" },
    { type: "expense", amount: 999, date: "2024-03-03" },
  ];
  const history = buildHistoricalAnalytics(items, { startDate: "2024-02-28", endDate: "2024-03-02" }, "2026-01-01");
  assert.equal(history.monthly[0].expenses, null);
  assert.equal(history.monthly[1].expenses, 50);
  assert.equal(history.monthly[1].partial, true);
  assert.equal(history.monthly[2].expenses, 25);
  assert.equal(history.monthly[3].expenses, null);
  assert.equal(history.weekly[3].expenses, 75);
  assert.equal(history.weekly[3].start, "2024-02-25");
  assert.equal(history.savings.at(-2).net, 150);
  assert.equal(history.savings.at(-1).net, null);
});

test("compact axes use readable units including negative values", () => {
  assert.equal(formatCompactAxisValue(3000000), "3M");
  assert.equal(formatCompactAxisValue(300000), "300k");
  assert.equal(formatCompactAxisValue(-20000), "-20k");
});
