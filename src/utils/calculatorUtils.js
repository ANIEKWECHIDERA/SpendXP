export const tokenizeExpression = (expression = "") => {
  const sanitized = String(expression).replace(/\s+/g, "");
  const tokens = [];
  let currentNumber = "";

  for (let index = 0; index < sanitized.length; index += 1) {
    const char = sanitized[index];

    if (/\d|\./.test(char)) {
      currentNumber += char;
      continue;
    }

    if (currentNumber) {
      tokens.push(currentNumber);
      currentNumber = "";
    }

    if ("+-*/()%".includes(char)) {
      const previousToken = tokens[tokens.length - 1];
      const nextChar = sanitized[index + 1];
      const unaryMinus =
        char === "-" &&
        (tokens.length === 0 ||
          ["+", "-", "*", "/", "("].includes(previousToken)) &&
        /[\d.(]/.test(nextChar || "");

      if (unaryMinus) {
        currentNumber = "-";
        continue;
      }

      tokens.push(char);
      continue;
    }

    throw new Error(`Unsupported character: ${char}`);
  }

  if (currentNumber) {
    tokens.push(currentNumber);
  }

  return tokens;
};

const precedence = {
  "+": 1,
  "-": 1,
  "*": 2,
  "/": 2,
  "%": 3,
};

const toReversePolishNotation = (tokens) => {
  const output = [];
  const operators = [];

  tokens.forEach((token) => {
    if (!Number.isNaN(Number(token))) {
      output.push(token);
      return;
    }

    if (token === "%") {
      output.push(token);
      return;
    }

    if (token === "(") {
      operators.push(token);
      return;
    }

    if (token === ")") {
      while (operators.length && operators[operators.length - 1] !== "(") {
        output.push(operators.pop());
      }

      if (operators[operators.length - 1] !== "(") {
        throw new Error("Mismatched parentheses");
      }

      operators.pop();
      return;
    }

    while (
      operators.length &&
      operators[operators.length - 1] !== "(" &&
      precedence[operators[operators.length - 1]] >= precedence[token]
    ) {
      output.push(operators.pop());
    }

    operators.push(token);
  });

  while (operators.length) {
    const operator = operators.pop();
    if (operator === "(" || operator === ")") {
      throw new Error("Mismatched parentheses");
    }

    output.push(operator);
  }

  return output;
};

const evaluateReversePolishNotation = (tokens) => {
  const stack = [];

  tokens.forEach((token) => {
    if (!Number.isNaN(Number(token))) {
      stack.push(Number(token));
      return;
    }

    if (token === "%") {
      const value = stack.pop();
      if (value === undefined) {
        throw new Error("Invalid expression");
      }

      stack.push(value / 100);
      return;
    }

    const right = stack.pop();
    const left = stack.pop();

    if (left === undefined || right === undefined) {
      throw new Error("Invalid expression");
    }

    switch (token) {
      case "+":
        stack.push(left + right);
        break;
      case "-":
        stack.push(left - right);
        break;
      case "*":
        stack.push(left * right);
        break;
      case "/":
        if (right === 0) {
          throw new Error("Cannot divide by zero");
        }
        stack.push(left / right);
        break;
      default:
        throw new Error(`Unsupported operator: ${token}`);
    }
  });

  if (stack.length !== 1) {
    throw new Error("Invalid expression");
  }

  return stack[0];
};

export const evaluateExpression = (expression = "") => {
  if (!expression.trim()) {
    return null;
  }

  const tokens = tokenizeExpression(expression);
  const rpn = toReversePolishNotation(tokens);
  return evaluateReversePolishNotation(rpn);
};

export const formatCalculatorResult = (value) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "";
  }

  const normalized = Math.abs(value) < 1e-10 ? 0 : value;
  return Number(normalized.toFixed(2)).toString();
};

const formatCalculatorNumber = (value) => {
  const numberText = String(value);
  const sign = numberText.startsWith("-") ? "-" : "";
  const unsignedNumber = sign ? numberText.slice(1) : numberText;
  const [wholePart = "", decimalPart] = unsignedNumber.split(".");
  const formattedWholePart = wholePart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return decimalPart === undefined
    ? `${sign}${formattedWholePart}`
    : `${sign}${formattedWholePart}.${decimalPart}`;
};

export const formatCalculatorExpression = (expression = "") =>
  String(expression).replace(
    /-?(?:\d+(?:\.\d*)?|\.\d+)/g,
    formatCalculatorNumber
  );

export const formatCalculatorDisplayValue = (value) => {
  if (value === "--" || value === null || value === undefined) {
    return value || "";
  }

  return formatCalculatorNumber(value);
};

export const getActiveExpressionSegment = (expression = "") => {
  if (!expression) {
    return "";
  }

  const segments = expression
    .split(/(?=[+\-*/()%])|(?<=[+\-*/()%])/)
    .filter(Boolean);
  const reversed = [...segments].reverse();
  const activeSegment = reversed.find((segment) => !"+-*/()%".includes(segment));

  return activeSegment || "";
};

const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const startOfWeek = (date) => {
  const nextDate = new Date(date);
  const day = nextDate.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  nextDate.setDate(nextDate.getDate() + diff);
  nextDate.setHours(0, 0, 0, 0);
  return nextDate;
};

const sumTransactions = (transactions, matcher) =>
  transactions.reduce((total, transaction) => {
    if (matcher(transaction)) {
      return total + Number(transaction.amount || 0);
    }

    return total;
  }, 0);

export const buildCalculatorSummaries = (
  transactions = [],
  today = new Date()
) => {
  const todayKey = formatDateKey(today);
  const weekStart = startOfWeek(today);
  const monthPrefix = todayKey.slice(0, 7);

  const isThisWeek = (dateValue) => {
    if (!dateValue) return false;
    const parsedDate = new Date(dateValue);
    if (Number.isNaN(parsedDate.getTime())) return false;

    const normalized = new Date(parsedDate);
    normalized.setHours(0, 0, 0, 0);
    return normalized >= weekStart && normalized <= today;
  };

  const todayExpenses = sumTransactions(
    transactions,
    (transaction) =>
      transaction.type === "expense" && transaction.date === todayKey
  );
  const todayIncome = sumTransactions(
    transactions,
    (transaction) =>
      transaction.type === "income" && transaction.date === todayKey
  );
  const weeklyExpenses = sumTransactions(
    transactions,
    (transaction) => transaction.type === "expense" && isThisWeek(transaction.date)
  );
  const weeklyIncome = sumTransactions(
    transactions,
    (transaction) => transaction.type === "income" && isThisWeek(transaction.date)
  );
  const monthlyExpenses = sumTransactions(
    transactions,
    (transaction) =>
      transaction.type === "expense" &&
      String(transaction.date || "").startsWith(monthPrefix)
  );
  const monthlyIncome = sumTransactions(
    transactions,
    (transaction) =>
      transaction.type === "income" &&
      String(transaction.date || "").startsWith(monthPrefix)
  );

  return [
    { key: "today-expenses", label: "Today Expenses", value: todayExpenses },
    { key: "today-income", label: "Today Income", value: todayIncome },
    { key: "week-expenses", label: "Week Expenses", value: weeklyExpenses },
    { key: "week-income", label: "Week Income", value: weeklyIncome },
    { key: "month-expenses", label: "Month Expenses", value: monthlyExpenses },
    { key: "month-income", label: "Month Income", value: monthlyIncome },
    {
      key: "month-net",
      label: "Month Net",
      value: monthlyIncome - monthlyExpenses,
    },
  ];
};

export const buildSelectionCalculatorSummaries = (
  transactions = [],
  label = "Current selection"
) => {
  const totalExpenses = sumTransactions(
    transactions,
    (transaction) => transaction.type === "expense"
  );
  const totalIncome = sumTransactions(
    transactions,
    (transaction) => transaction.type === "income"
  );

  return {
    label,
    items: [
      {
        key: "selection-expenses",
        label: "Selected Expenses",
        value: totalExpenses,
      },
      {
        key: "selection-income",
        label: "Selected Income",
        value: totalIncome,
      },
      {
        key: "selection-net",
        label: "Selected Net",
        value: totalIncome - totalExpenses,
      },
      {
        key: "selection-count",
        label: "Entries",
        value: transactions.length,
        isCount: true,
      },
    ],
  };
};
