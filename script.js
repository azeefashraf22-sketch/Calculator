const screen = document.getElementById("screen");
const keys = document.querySelector(".keys");

let expr = "";         
let justEvaluated = false;

const isOp = (ch) => ["+","-","*","/"].includes(ch);

function updateScreen(value) {
  screen.value = value === "" ? "0" : value;
}

function appendValue(v) {
  if (justEvaluated && /[0-9.]/.test(v)) {
    expr = "";
  }
  justEvaluated = false;

  if (v === ".") {
    const parts = expr.split(/[\+\-\*\/]/);
    const last = parts[parts.length - 1];
    if (last.includes(".")) return;
    if (last === "") expr += "0";
  }

  if (expr === "" && isOp(v) && v !== "-") return;

  if (isOp(v) && expr !== "" && isOp(expr.slice(-1))) {
    expr = expr.slice(0, -1) + v;
    updateScreen(expr);
    return;
  }

  expr += v;
  updateScreen(expr);
}

function clearAll() {
  expr = "";
  justEvaluated = false;
  updateScreen("0");
}

function delOne() {
  if (justEvaluated) { clearAll(); return; }
  expr = expr.slice(0, -1);
  updateScreen(expr);
}

function applyPercent() {
  if (expr === "" || isOp(expr.slice(-1))) return;

  const match = expr.match(/(\d+(\.\d+)?)$/);
  if (!match) return;

  const numStr = match[0];
  const start = match.index;
  const num = parseFloat(numStr);
  const replaced = (num / 100).toString();

  expr = expr.slice(0, start) + replaced;
  updateScreen(expr);
  justEvaluated = false;
}

function safeEvaluate(s) {
  if (!/^[0-9+\-*/.() ]+$/.test(s)) throw new Error("Invalid chars");
  if (s === "" || isOp(s.trim().slice(-1))) throw new Error("Incomplete");

  const result = Function("return (" + s + ")")();

  if (!Number.isFinite(result)) throw new Error("Math error");
  const out = Number.isInteger(result) ? String(result) : String(+result.toFixed(10));
  return out;
}

function equals() {
  try {
    const out = safeEvaluate(expr);
    expr = out;
    updateScreen(out);
    justEvaluated = true;
  } catch (e) {
    updateScreen("Error");
    expr = "";
    justEvaluated = true;
  }
}

keys.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const val = btn.dataset.value;
  const action = btn.dataset.action;

  if (val) appendValue(val);
  else if (action === "clear") clearAll();
  else if (action === "del") delOne();
  else if (action === "percent") applyPercent();
  else if (action === "equals") equals();
});

window.addEventListener("keydown", (e) => {
  const k = e.key;

  if ((k >= "0" && k <= "9") || k === ".") return appendValue(k);
  if (["+", "-", "*", "/"].includes(k)) return appendValue(k);
  if (k === "Enter" || k === "=") { e.preventDefault(); return equals(); }
  if (k === "Backspace") return delOne();
  if (k === "Escape") return clearAll();
  if (k === "%") return applyPercent();
});