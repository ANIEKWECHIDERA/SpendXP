/* eslint-disable react/prop-types */
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import {
  IoCalculator,
  IoClose,
  IoBackspace,
  IoList,
  IoTimeOutline,
  IoFlashOutline,
} from "react-icons/io5";
import { auth, db } from "../firebase-config";
import { useSettings } from "../Context/CurrencyContext";
import {
  buildCalculatorSummaries,
  formatCalculatorDisplayValue,
  formatCalculatorExpression,
  evaluateExpression,
  formatCalculatorResult,
  getActiveExpressionSegment,
} from "../utils/calculatorUtils";

const KEY_LAYOUT = [
  [
    { label: "C", value: "clear", variant: "utility" },
    { label: "(", value: "(", variant: "utility" },
    { label: ")", value: ")", variant: "utility" },
    { label: "⌫", value: "backspace", variant: "utility" },
  ],
  [
    { label: "7", value: "7" },
    { label: "8", value: "8" },
    { label: "9", value: "9" },
    { label: "÷", value: "/" },
  ],
  [
    { label: "4", value: "4" },
    { label: "5", value: "5" },
    { label: "6", value: "6" },
    { label: "×", value: "*" },
  ],
  [
    { label: "1", value: "1" },
    { label: "2", value: "2" },
    { label: "3", value: "3" },
    { label: "-", value: "-" },
  ],
  [
    { label: "0", value: "0" },
    { label: ".", value: "." },
    { label: "%", value: "%" },
    { label: "+", value: "+" },
  ],
];

const APPENDABLE_ROUTES = new Set([
  "/dashboard",
  "/analytics",
  "/input",
  "/settings",
  "/wealth",
]);

const HISTORY_STORAGE_KEY = "spendxp-calculator-history";

const isNumericInput = (value) => /^\d$/.test(value) || value === ".";

const formatHistoryTimestamp = (isoString) => {
  const parsedDate = new Date(isoString);
  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toLocaleString("en-NG", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const CalculatorOverlayModal = ({
  title,
  icon,
  isOpen,
  onClose,
  loading,
  children,
}) => (
  <AnimatePresence>
    {isOpen ? (
      <>
        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 z-10 bg-black/35"
          aria-label={`Close ${title}`}
        />
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.98 }}
          transition={{ duration: 0.18 }}
          className="absolute inset-x-3 top-24 z-20 overflow-hidden rounded-2xl border border-[#D9E5E9] bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#E5EDF0] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-[#607D8B]">{icon}</span>
              <h3 className="text-sm font-semibold text-[#003F51]">{title}</h3>
            </div>
            <div className="flex items-center gap-3">
              {loading ? (
                <span className="text-xs font-medium text-[#607D8B]">
                  Loading...
                </span>
              ) : null}
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1 text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-[#003F51]"
                aria-label={`Close ${title} modal`}
              >
                <IoClose size={18} />
              </button>
            </div>
          </div>
          <div className="max-h-64 overflow-y-auto p-3">{children}</div>
        </motion.div>
      </>
    ) : null}
  </AnimatePresence>
);

const GlobalCalculator = () => {
  const location = useLocation();
  const [user] = useAuthState(auth);
  const { formatDisplayAmount } = useSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [expression, setExpression] = useState("");
  const [evaluatedResult, setEvaluatedResult] = useState("");
  const [hasEvaluated, setHasEvaluated] = useState(false);
  const [history, setHistory] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [summaryContext, setSummaryContext] = useState(null);

  useEffect(() => {
    try {
      const savedHistory = JSON.parse(
        localStorage.getItem(HISTORY_STORAGE_KEY) || "[]"
      );
      if (Array.isArray(savedHistory)) {
        setHistory(savedHistory);
      }
    } catch (error) {
      console.error("Failed to parse calculator history:", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = "auto";
      setIsShortcutsModalOpen(false);
      setIsHistoryModalOpen(false);
      return undefined;
    }

    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !user) {
      return undefined;
    }

    let isMounted = true;

    const loadTransactions = async () => {
      setTransactionsLoading(true);

      try {
        const transactionsQuery = query(
          collection(db, "transactions"),
          where("userId", "==", user.uid)
        );
        const snapshot = await getDocs(transactionsQuery);

        if (!isMounted) return;

        setTransactions(
          snapshot.docs.map((docSnapshot) => ({
            id: docSnapshot.id,
            ...docSnapshot.data(),
          }))
        );
      } catch (error) {
        console.error("Failed to load calculator transaction summaries:", error);
      } finally {
        if (isMounted) {
          setTransactionsLoading(false);
        }
      }
    };

    loadTransactions();

    return () => {
      isMounted = false;
    };
  }, [isOpen, user]);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setIsOpen(false);
    }
  }, [user]);

  useEffect(() => {
    const handleSummaryContext = (event) => {
      setSummaryContext(event.detail || null);
    };

    window.addEventListener("spendxp-calculator-context", handleSummaryContext);

    return () => {
      window.removeEventListener(
        "spendxp-calculator-context",
        handleSummaryContext
      );
    };
  }, []);

  const fallbackSummaries = useMemo(
    () => ({
      label: "Live account totals",
      items: buildCalculatorSummaries(transactions),
    }),
    [transactions]
  );

  const activeSummaries = useMemo(() => {
    if (
      summaryContext?.path === location.pathname &&
      Array.isArray(summaryContext?.items)
    ) {
      return summaryContext;
    }

    return fallbackSummaries;
  }, [fallbackSummaries, location.pathname, summaryContext]);

  const visibleSummaryItems = useMemo(() => {
    if (Array.isArray(activeSummaries?.items) && activeSummaries.items.length > 0) {
      return activeSummaries.items;
    }

    if (Array.isArray(fallbackSummaries?.items)) {
      return fallbackSummaries.items;
    }

    return [];
  }, [activeSummaries, fallbackSummaries]);

  const previewText = useMemo(() => {
    if (hasEvaluated) {
      return evaluatedResult || "--";
    }

    return getActiveExpressionSegment(expression) || "0";
  }, [evaluatedResult, expression, hasEvaluated]);

  const liveResult = useMemo(() => {
    try {
      return evaluateExpression(expression);
    } catch {
      return null;
    }
  }, [expression]);

  const computedResultText = useMemo(
    () => formatCalculatorResult(liveResult),
    [liveResult]
  );

  const canApplyToForm =
    location.pathname === "/input" &&
    (hasEvaluated ? Boolean(evaluatedResult) : Boolean(computedResultText));

  const commitNextExpression = useCallback((value) => {
    setExpression(value);
    setHasEvaluated(false);
    setEvaluatedResult("");
  }, []);

  const appendToExpression = useCallback(
    (nextValue) => {
      if (hasEvaluated) {
        if (isNumericInput(nextValue)) {
          commitNextExpression(nextValue);
          return;
        }

        const baseValue = evaluatedResult || computedResultText || expression;
        commitNextExpression(`${baseValue}${nextValue}`);
        return;
      }

      setExpression((currentValue) => `${currentValue}${nextValue}`);
    },
    [
      commitNextExpression,
      computedResultText,
      evaluatedResult,
      expression,
      hasEvaluated,
    ]
  );

  const handleEvaluate = useCallback(() => {
    if (liveResult === null) {
      return;
    }

    const nextResult = computedResultText;
    setEvaluatedResult(nextResult);
    setHasEvaluated(true);
    setHistory((currentHistory) =>
      [
        {
          expression,
          result: nextResult,
          createdAt: new Date().toISOString(),
        },
        ...currentHistory,
      ].slice(0, 12)
    );
  }, [computedResultText, expression, liveResult]);

  const handleBackspace = useCallback(() => {
    if (hasEvaluated) {
      commitNextExpression(expression.slice(0, -1));
      return;
    }

    setExpression((currentValue) => currentValue.slice(0, -1));
  }, [commitNextExpression, expression, hasEvaluated]);

  const handleClear = useCallback(() => {
    setExpression("");
    setHasEvaluated(false);
    setEvaluatedResult("");
  }, []);

  const insertPastedValue = useCallback((text) => {
    const normalized = text.trim().replace(/,/g, "").replace(/\s+/g, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
    if (!normalized || !/^[\d.+\-*/()%]+$/.test(normalized) || !/\d/.test(normalized)) {
      return false;
    }
    if (hasEvaluated) commitNextExpression(normalized);
    else setExpression((current) => current + normalized);
    return true;
  }, [commitNextExpression, hasEvaluated]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handlePaste = (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.matches("input, textarea") || target.isContentEditable)) return;
      event.preventDefault();
      insertPastedValue(event.clipboardData.getData("text"));
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [isOpen, insertPastedValue]);

  const handleSummaryInsert = (value, isCount = false) => {
    const nextValue = isCount ? String(value) : formatCalculatorResult(value);
    appendToExpression(nextValue);
    setIsShortcutsModalOpen(false);
  };

  const handleApplyToForm = () => {
    const amount = hasEvaluated ? evaluatedResult : computedResultText;
    if (!amount) {
      return;
    }

    window.dispatchEvent(
      new CustomEvent("spendxp-calculator-apply", {
        detail: { amount },
      })
    );
    setIsOpen(false);
  };

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const activeTag = document.activeElement?.tagName;
      if (
        activeTag === "INPUT" ||
        activeTag === "TEXTAREA" ||
        document.activeElement?.isContentEditable
      ) {
        return;
      }

      if (/^\d$/.test(event.key)) {
        event.preventDefault();
        appendToExpression(event.key);
        return;
      }

      if (["+", "-", "*", "/", "(", ")", ".", "%"].includes(event.key)) {
        event.preventDefault();
        appendToExpression(event.key);
        return;
      }

      if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        handleEvaluate();
        return;
      }

      if (event.key === "Backspace") {
        event.preventDefault();
        handleBackspace();
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        if (isHistoryModalOpen) {
          setIsHistoryModalOpen(false);
          return;
        }
        if (isShortcutsModalOpen) {
          setIsShortcutsModalOpen(false);
          return;
        }
        setIsOpen(false);
        return;
      }

      if (event.key.toLowerCase() === "c") {
        event.preventDefault();
        handleClear();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    appendToExpression,
    handleBackspace,
    handleClear,
    handleEvaluate,
    isHistoryModalOpen,
    isOpen,
    isShortcutsModalOpen,
  ]);

  if (!user || !APPENDABLE_ROUTES.has(location.pathname)) {
    return null;
  }

  const buttonPositionClass =
    location.pathname === "/dashboard" || location.pathname === "/wealth"
      ? "bottom-[10.5rem] right-6"
      : location.pathname === "/analytics"
      ? "bottom-[5.75rem] right-6"
      : "bottom-6 right-6";

  return (
    <>
      <motion.button
        type="button"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        onClick={() => setIsOpen(true)}
        className={`fixed z-30 rounded-full bg-[#FFE379] p-4 text-[#003F51] shadow-lg transition-colors duration-200 hover:bg-[#FFD94C] ${buttonPositionClass}`}
        aria-label="Open calculator"
      >
        <IoCalculator size={24} />
      </motion.button>

      <AnimatePresence>
        {isOpen ? (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40 bg-black/50"
              aria-label="Close calculator overlay"
            />
            <motion.section
              initial={{ opacity: 0, y: 48 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 48 }}
              transition={{ duration: 0.22 }}
              className="fixed bottom-24 left-4 right-4 z-50 ml-auto flex h-[min(78vh,42rem)] w-auto max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl sm:left-auto sm:right-6 sm:w-[26rem]"
              aria-label="Calculator panel"
            >
              <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4 sm:px-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#78909C]">
                    SpendXP Tools
                  </p>
                  <h2 className="text-lg font-semibold text-[#003F51] sm:text-xl">
                    Smart Calculator
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-full p-2 text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-[#003F51]"
                  aria-label="Close calculator"
                >
                  <IoClose size={22} />
                </button>
              </div>

              <div className="relative flex flex-1 flex-col overflow-hidden px-4 pb-4 pt-4 sm:px-6">
                <div className="rounded-2xl bg-[#003F51] px-4 py-4 text-white">
                  <p className="min-h-[28px] break-all text-right text-sm text-[#C6D6DC] sm:text-base">
                    {formatCalculatorExpression(expression) || "0"}
                  </p>
                  <p className="mt-2 min-h-[40px] break-all text-right text-2xl font-semibold sm:text-3xl">
                    {formatCalculatorDisplayValue(previewText)}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsShortcutsModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#E8F0F2] px-3 py-2 text-xs font-semibold text-[#003F51] transition-colors duration-150 hover:bg-[#DDE8EB]"
                  >
                    <IoFlashOutline size={14} />
                    Data shortcuts
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsHistoryModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#E8F0F2] px-3 py-2 text-xs font-semibold text-[#003F51] transition-colors duration-150 hover:bg-[#DDE8EB]"
                  >
                    <IoList size={14} />
                    History
                  </button>
                </div>

                <CalculatorOverlayModal
                  title={activeSummaries.label}
                  icon={<IoFlashOutline size={15} />}
                  isOpen={isShortcutsModalOpen}
                  onClose={() => setIsShortcutsModalOpen(false)}
                  loading={transactionsLoading}
                >
                  {visibleSummaryItems.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                      {visibleSummaryItems.map((summary) => (
                        <button
                          key={summary.key}
                          type="button"
                          onClick={() =>
                            handleSummaryInsert(summary.value, summary.isCount)
                          }
                          className="rounded-xl border border-[#D9E5E9] bg-white px-3 py-3 text-left transition-colors duration-150 hover:border-[#003F51] hover:bg-[#F6FAFB]"
                        >
                          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#607D8B]">
                            {summary.label}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-[#003F51] sm:text-base">
                            {summary.isCount
                              ? summary.value
                              : formatDisplayAmount(summary.value)}
                          </p>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl border border-dashed border-[#D9E5E9] bg-white px-3 py-3 text-sm text-[#607D8B]">
                      No shortcut values are available yet.
                    </p>
                  )}
                </CalculatorOverlayModal>

                <CalculatorOverlayModal
                  title="Calculation History"
                  icon={<IoTimeOutline size={15} />}
                  isOpen={isHistoryModalOpen}
                  onClose={() => setIsHistoryModalOpen(false)}
                >
                  {history.length > 0 ? (
                    <div className="space-y-2">
                      {history.map((entry, index) => (
                        <button
                          key={`${entry.createdAt}-${index}`}
                          type="button"
                          onClick={() => {
                            setExpression(entry.expression);
                            setEvaluatedResult(entry.result);
                            setHasEvaluated(true);
                            setIsHistoryModalOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-xl border border-[#E5EDF0] bg-white px-3 py-2 text-left transition-colors duration-150 hover:border-[#003F51] hover:bg-[#F6FAFB]"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#003F51]">
                              {formatCalculatorExpression(entry.expression)}
                            </p>
                            <p className="text-xs text-[#78909C]">
                              {formatHistoryTimestamp(entry.createdAt)}
                            </p>
                          </div>
                          <p className="ml-3 shrink-0 text-sm font-semibold text-[#003F51]">
                            {formatCalculatorDisplayValue(entry.result)}
                          </p>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl border border-dashed border-[#D9E5E9] bg-white px-3 py-3 text-sm text-[#607D8B]">
                      No saved calculations yet.
                    </p>
                  )}
                </CalculatorOverlayModal>

                <div className="mt-3 grid flex-1 grid-rows-5 gap-2 pb-2">
                  {KEY_LAYOUT.map((row, rowIndex) => (
                    <div
                      key={`row-${rowIndex}`}
                      className="grid grid-cols-4 gap-2"
                    >
                      {row.map((keyConfig) => (
                        <button
                          key={keyConfig.label}
                          type="button"
                          onClick={() => {
                            if (keyConfig.value === "clear") {
                              handleClear();
                              return;
                            }
                            if (keyConfig.value === "backspace") {
                              handleBackspace();
                              return;
                            }

                            appendToExpression(keyConfig.value);
                          }}
                          className={`rounded-2xl px-3 py-3 text-lg font-semibold shadow-sm transition-colors duration-150 ${
                            keyConfig.variant === "utility"
                              ? "bg-[#E8F0F2] text-[#003F51] hover:bg-[#DDE8EB]"
                              : "border border-[#D9E5E9] bg-white text-[#003F51] hover:border-[#003F51] hover:bg-[#F6FAFB]"
                          }`}
                          aria-label={
                            keyConfig.value === "backspace"
                              ? "Backspace"
                              : keyConfig.value === "clear"
                              ? "Clear"
                              : keyConfig.label
                          }
                        >
                          {keyConfig.value === "backspace" ? (
                            <IoBackspace className="mx-auto" size={18} />
                          ) : (
                            keyConfig.label
                          )}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex gap-3 pb-1">
                  {canApplyToForm ? (
                    <button
                      type="button"
                      onClick={handleApplyToForm}
                      className="flex-1 rounded-2xl bg-[#003F51] px-4 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#084757]"
                    >
                      Use result in amount field
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleEvaluate}
                    className="flex-1 rounded-2xl bg-[#003F51] px-4 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#084757]"
                  >
                    =
                  </button>
                </div>
              </div>
            </motion.section>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
};

export default GlobalCalculator;
