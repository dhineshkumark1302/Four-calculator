"use strict";

// Separate arithmetic functions for each operation (no eval() used)
function add(a, b) {
  return a + b;
}

function subtract(a, b) {
  return a - b;
}

function multiply(a, b) {
  return a * b;
}

function divide(a, b) {
  if (b === 0) {
    throw new Error("Cannot divide by zero. Please enter a non-zero second number.");
  }
  return a / b;
}

// Operation map linking button keys to functions and display symbols
const OPERATIONS = {
  add: { symbol: "+", label: "Addition", fn: add },
  subtract: { symbol: "−", label: "Subtraction", fn: subtract },
  multiply: { symbol: "×", label: "Multiplication", fn: multiply },
  divide: { symbol: "÷", label: "Division", fn: divide }
};

// Format numbers cleanly (avoiding -0 and tiny floating-point noise like 0.30000000000000004)
function formatNumber(value) {
  if (Object.is(value, -0)) {
    return "0";
  }
  if (Number.isInteger(value)) {
    return String(value);
  }
  return String(Number(value.toPrecision(12)));
}

// Parse and validate a single raw text input using Number()
function parseInput(rawValue, fieldName) {
  const trimmed = rawValue.trim();

  if (trimmed === "") {
    return { error: `Please enter the ${fieldName}. Neither input can be blank.` };
  }

  const numericValue = Number(trimmed);

  if (Number.isNaN(numericValue)) {
    return { error: `${fieldName} must be a valid number (for example: 10 or 3.5).` };
  }

  if (!Number.isFinite(numericValue)) {
    return { error: `${fieldName} must be a finite number.` };
  }

  return { value: numericValue };
}

// Compute a result from raw strings and an operation key
function calculate(firstRaw, secondRaw, operationKey) {
  const operation = OPERATIONS[operationKey];
  if (!operation) {
    return { error: "Please select a valid operation." };
  }

  const first = parseInput(firstRaw, "First Number");
  const second = parseInput(secondRaw, "Second Number");

  if (first.error && second.error) {
    const firstBlank = firstRaw.trim() === "";
    const secondBlank = secondRaw.trim() === "";
    if (firstBlank && secondBlank) {
      return {
        error: "Please enter both First Number and Second Number.",
        invalidFields: ["first", "second"]
      };
    }
    return {
      error: "Please enter valid numbers in both fields.",
      invalidFields: ["first", "second"]
    };
  }

  if (first.error) {
    return { error: first.error, invalidFields: ["first"] };
  }

  if (second.error) {
    return { error: second.error, invalidFields: ["second"] };
  }

  try {
    const value = operation.fn(first.value, second.value);
    return {
      first: first.value,
      second: second.value,
      symbol: operation.symbol,
      label: operation.label,
      value,
      formattedValue: formatNumber(value),
      expression: `${formatNumber(first.value)} ${operation.symbol} ${formatNumber(second.value)} =`
    };
  } catch (err) {
    return {
      error: err.message,
      invalidFields: ["second"]
    };
  }
}

// Initialize browser UI only when running inside a document
if (typeof document !== "undefined") {
  const form = document.getElementById("calculator-form");
  const firstInput = document.getElementById("first-number");
  const secondInput = document.getElementById("second-number");
  const operationButtons = document.querySelectorAll("[data-operation]");
  const clearButton = document.getElementById("btn-clear");
  const resultPanel = document.getElementById("result-panel");
  const resultLabel = document.getElementById("result-label");
  const resultExpression = document.getElementById("result-expression");
  const resultValue = document.getElementById("result-value");
  const errorMessage = document.getElementById("error-message");

  function setActiveButton(activeKey) {
    operationButtons.forEach((button) => {
      button.classList.toggle("is-active", button.dataset.operation === activeKey);
    });
  }

  function clearValidationStyles() {
    firstInput.classList.remove("input-invalid");
    secondInput.classList.remove("input-invalid");
    errorMessage.hidden = true;
    errorMessage.textContent = "";
  }

  function showResult(outcome) {
    clearValidationStyles();
    resultPanel.classList.remove("has-error");
    resultPanel.classList.add("has-result");
    resultLabel.textContent = outcome.label;
    resultExpression.textContent = outcome.expression;
    resultValue.textContent = outcome.formattedValue;
  }

  function showError(message, invalidFields = [], shortLabel = "Error") {
    clearValidationStyles();

    if (invalidFields.includes("first")) {
      firstInput.classList.add("input-invalid");
    }
    if (invalidFields.includes("second")) {
      secondInput.classList.add("input-invalid");
    }

    resultPanel.classList.remove("has-result");
    resultPanel.classList.add("has-error");
    resultLabel.textContent = "Error";
    resultExpression.textContent = "Calculation could not be completed";
    resultValue.textContent = shortLabel;

    errorMessage.textContent = message;
    errorMessage.hidden = false;
  }

  function resetCalculator() {
    firstInput.value = "";
    secondInput.value = "";
    setActiveButton(null);
    clearValidationStyles();
    resultPanel.classList.remove("has-result", "has-error");
    resultLabel.textContent = "Result";
    resultExpression.textContent = "Waiting for your calculation";
    resultValue.textContent = "—";
    firstInput.focus();
  }

  function handleOperationClick(operationKey) {
    setActiveButton(operationKey);
    const outcome = calculate(firstInput.value, secondInput.value, operationKey);

    if (outcome.error) {
      const shortLabel = outcome.error.includes("divide by zero")
        ? "Cannot divide by zero"
        : "Invalid input";
      showError(outcome.error, outcome.invalidFields, shortLabel);
      return;
    }

    showResult(outcome);
  }

  operationButtons.forEach((button) => {
    button.addEventListener("click", () => {
      handleOperationClick(button.dataset.operation);
    });
  });

  clearButton.addEventListener("click", resetCalculator);

  // Prevent Enter key from reloading the page
  form.addEventListener("submit", (event) => {
    event.preventDefault();
  });

  // Remove stale error styling as soon as the user starts correcting an input
  [firstInput, secondInput].forEach((input) => {
    input.addEventListener("input", () => {
      input.classList.remove("input-invalid");
      if (!errorMessage.hidden) {
        errorMessage.hidden = true;
        errorMessage.textContent = "";
      }
    });
  });
}

// Export functions for automated testing in Node.js (ignored in browser)
if (typeof module !== "undefined" && module.exports) {
  module.exports = { add, subtract, multiply, divide, parseInput, calculate, formatNumber };
}
