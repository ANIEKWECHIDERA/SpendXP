/* eslint-disable react/prop-types */
import { useMemo } from "react";
import { Bar, Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip, Filler } from "chart.js";
import { useSettings } from "../../Context/CurrencyContext";
import { buildHistoricalAnalytics, formatCompactAxisValue } from "../../utils/analyticsInsights";

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip, Filler);

const localToday = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};
const monthLabel = (value) => new Date(`${value}T00:00:00Z`).toLocaleDateString(undefined, { month: "short", year: "2-digit", timeZone: "UTC" });
const dayLabel = (value) => new Date(`${value}T00:00:00Z`).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" });

export default function HistoricalCharts({ transactions, filters }) {
  const { convertFromBaseCurrency, currencySymbol, formatDisplayAmount } = useSettings();
  const history = useMemo(() => buildHistoricalAnalytics(transactions, filters, localToday()), [transactions, filters]);
  const anchor = filters.endDate || localToday();
  const canShowSavings = filters.type === "all" && !filters.category && !filters.amountMin && !filters.amountMax;
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { callbacks: { label: (context) => formatDisplayAmount(context.parsed.y) } } },
    scales: {
      x: { grid: { display: false }, ticks: { color: "#78909C", maxRotation: 0, autoSkip: true, maxTicksLimit: 6 } },
      y: { beginAtZero: true, grid: { color: "#EDF2F3" }, ticks: { maxTicksLimit: 5, color: "#78909C", callback: (value) => `${currencySymbol}${formatCompactAxisValue(convertFromBaseCurrency(value))}` } },
    },
  };
  const chart = (buckets, key, label, isLine = false) => {
    const values = buckets.map((bucket) => bucket[key]);
    if (!values.some((value) => value !== null)) return <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[#DCE8EB] p-5 text-center text-sm text-[#78909C]">{isLine ? "No months with recorded income in this selection." : "This window is outside the selected period."}</div>;
    const labels = buckets.map((bucket) => key === "expenses" && buckets.length === 4 ? `${dayLabel(bucket.start)} - ${dayLabel(bucket.end)}` : monthLabel(bucket.start));
    const data = { labels, datasets: [{ label, data: values, backgroundColor: isLine ? "rgba(27, 101, 114, 0.12)" : "#1B6572", borderColor: "#1B6572", borderRadius: 5, maxBarThickness: 36, fill: isLine, tension: 0.25, pointRadius: 3, spanGaps: false }] };
    return isLine ? <Line data={data} options={options} aria-label={label} role="img" /> : <Bar data={data} options={options} aria-label={label} role="img" />;
  };
  return <section className="space-y-4" aria-labelledby="historical-views">
    <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#78909C]">Explore the pattern</p><h2 id="historical-views" className="mt-1 text-lg font-semibold text-[#003F51]">A longer view of your money</h2><p className="mt-1 text-sm leading-6 text-[#607D8B]">These views use your active filters and end on {dayLabel(anchor)}. Months or weeks outside the selected period are blank; partial periods contain only matching entries.</p></div>
    <div className="grid gap-4 lg:grid-cols-2">
      <article className="rounded-2xl border border-[#E2EAEC] bg-white p-5 sm:p-6"><h3 className="text-base font-semibold text-[#003F51]">Monthly Expenses</h3><p className="mt-1 text-xs text-[#78909C]">Calendar year ending {anchor.slice(0, 4)} · filtered spending</p><div className="mt-5 h-56 sm:h-64">{chart(history.monthly, "expenses", "Monthly expenses")}</div></article>
      <article className="rounded-2xl border border-[#E2EAEC] bg-white p-5 sm:p-6"><h3 className="text-base font-semibold text-[#003F51]">Weekly Expenses (Last 4 Weeks)</h3><p className="mt-1 text-xs text-[#78909C]">Four consecutive seven-day windows ending on the selected date.</p><div className="mt-5 h-56 sm:h-64">{chart(history.weekly, "expenses", "Weekly expenses")}</div></article>
      <article className="rounded-2xl border border-[#E2EAEC] bg-white p-5 sm:p-6 lg:col-span-2"><h3 className="text-base font-semibold text-[#003F51]">Savings Trend (12 Months)</h3><p className="mt-1 text-xs leading-5 text-[#78909C]">Recorded monthly income minus expenses, not a confirmed savings balance. Months without recorded income are blank.</p><div className="mt-5 h-56 sm:h-64">{canShowSavings ? chart(history.savings, "net", "Monthly recorded net cash flow", true) : <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-[#DCE8EB] p-5 text-center text-sm text-[#78909C]">Clear category, type, and amount filters to compare income with expenses.</div>}</div></article>
    </div>
  </section>;
}
