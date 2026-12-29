const exprEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const historyPanel = document.getElementById("historyPanel");
const historyList = document.getElementById("historyList");
const historyToggle = document.getElementById("historyToggle");
const clearHistoryBtn = document.getElementById("clearHistory");

let current = "0";
let previous = "";
let operator = null;
let resetNext = false;
let history = JSON.parse(localStorage.getItem("calc_history") || "[]");

function formatNum(num) {
  if (!Number.isFinite(num)) return "Error";
  return Number(num.toPrecision(12)).toString();
}

function updateDisplay() {
  const sym = { "+": "+", "-": "−", "*": "×", "/": "÷" };
  exprEl.textContent = operator && previous ? `${previous} ${sym[operator]}` : "\u00A0";
  resultEl.textContent = current;
}

function compute(a, b, op) {
  const x = parseFloat(a);
  const y = parseFloat(b);
  if (Number.isNaN(x) || Number.isNaN(y)) return "Error";
  switch (op) {
    case "+": return formatNum(x + y);
    case "-": return formatNum(x - y);
    case "*": return formatNum(x * y);
    case "/": return y === 0 ? "Cannot ÷ 0" : formatNum(x / y);
    default: return formatNum(y);
  }
}

function addHistory(expression, value) {
  history.unshift({ expression, value });
  history = history.slice(0, 20);
  localStorage.setItem("calc_history", JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = "";
  if (history.length === 0) {
    historyList.innerHTML = `<li class="history-expr" style="text-align:center;padding:12px;">No calculations yet</li>`;
    return;
  }
  history.forEach((item) => {
    const li = document.createElement("li");
    li.className = "history-item";
    li.innerHTML = `<div class="history-expr">${item.expression}</div><div class="history-val">${item.value}</div>`;
    li.addEventListener("click", () => {
      current = String(item.value);
      resetNext = true;
      updateDisplay();
    });
    historyList.appendChild(li);
  });
}

function handleValue(val) {
  if (["+", "-", "*", "/"].includes(val)) {
    if (operator && !resetNext && previous) {
      current = compute(previous, current, operator);
    }
    previous = current;
    operator = val;
    resetNext = true;
    updateDisplay();
    return;
  }

  if (current === "Error" || current === "Cannot ÷ 0") resetNext = true;

  if (resetNext) {
    current = val === "." ? "0." : val;
    resetNext = false;
  } else if (val === ".") {
    if (!current.includes(".")) current += ".";
  } else {
    current = current === "0" ? val : current + val;
  }
  updateDisplay();
}

function handleAction(action) {
  const sym = { "+": "+", "-": "−", "*": "×", "/": "÷" };
  switch (action) {
    case "clear":
      current = "0";
      previous = "";
      operator = null;
      resetNext = false;
      break;
    case "backspace":
      if (!resetNext && current.length > 1) current = current.slice(0, -1);
      else current = "0";
      break;
    case "negate":
      if (current !== "0" && !Number.isNaN(parseFloat(current))) {
        current = current.startsWith("-") ? current.slice(1) : `-${current}`;
      }
      break;
    case "percent":
      if (!Number.isNaN(parseFloat(current))) {
        current = formatNum(parseFloat(current) / 100);
      }
      break;
    case "sqrt": {
      const n = parseFloat(current);
      if (n < 0) current = "Error";
      else {
        const res = formatNum(Math.sqrt(n));
        addHistory(`√(${current})`, res);
        current = res;
        resetNext = true;
      }
      break;
    }
    case "square": {
      const n = parseFloat(current);
      const res = formatNum(n * n);
      addHistory(`(${current})²`, res);
      current = res;
      resetNext = true;
      break;
    }
    case "equals":
      if (operator && previous) {
        const exprText = `${previous} ${sym[operator]} ${current}`;
        const res = compute(previous, current, operator);
        if (res !== "Error" && res !== "Cannot ÷ 0") addHistory(exprText, res);
        current = res;
        previous = "";
        operator = null;
        resetNext = true;
      }
      break;
  }
  updateDisplay();
}

document.querySelector(".keys").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  if (btn.dataset.value) handleValue(btn.dataset.value);
  else if (btn.dataset.action) handleAction(btn.dataset.action);
});

document.addEventListener("keydown", (e) => {
  if (/^[0-9.]$/.test(e.key) || ["+", "-", "*", "/"].includes(e.key)) handleValue(e.key);
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); handleAction("equals"); }
  else if (e.key === "Backspace") handleAction("backspace");
  else if (e.key === "Escape") handleAction("clear");
  else if (e.key === "%") handleAction("percent");
});

historyToggle.addEventListener("click", () => historyPanel.classList.toggle("hidden"));
clearHistoryBtn.addEventListener("click", () => {
  history = [];
  localStorage.removeItem("calc_history");
  renderHistory();
});

renderHistory();
updateDisplay();
