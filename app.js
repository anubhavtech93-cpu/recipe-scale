"use strict";
const $ = id => document.getElementById(id);
let result = "";
function invalidate() {
  result = "";
  $("result").textContent = "Scale your recipe to see the result here.";
  $("copy").disabled = true;
  $("fallback").hidden = true;
  $("error").textContent = "";
  $("status").textContent = "";
}
function addRow(name = "", quantity = "", unit = "") {
  if ($("rows").children.length >= 100) return;
  const row = document.createElement("div");
  row.className = "row";
  for (const [label, value, placeholder, max] of [
    ["Ingredient", name, "e.g. flour", 100],
    ["Quantity", quantity, "e.g. 1/2", 32],
    ["Unit or note", unit, "e.g. cups", 40]
  ]) {
    const field = document.createElement("label");
    field.append(document.createTextNode(label));
    const input = document.createElement("input");
    input.value = value; input.placeholder = placeholder; input.maxLength = max;
    input.dataset.field = label;
    input.addEventListener("input", invalidate);
    field.append(input); row.append(field);
  }
  const remove = document.createElement("button");
  remove.type = "button"; remove.className = "remove"; remove.textContent = "Remove";
  remove.addEventListener("click", () => { row.remove(); invalidate(); });
  row.append(remove); $("rows").append(row);
}
function loadSample() {
  $("original").value = "2"; $("target").value = "4"; $("rows").replaceChildren();
  addRow("flour", "1 1/2", "cups"); addRow("milk", "3/4", "cup");
  addRow("salt", "", "to taste"); invalidate();
}
$("sample").addEventListener("click", loadSample);
$("add").addEventListener("click", () => { addRow(); invalidate(); });
$("original").addEventListener("input", invalidate);
$("target").addEventListener("input", invalidate);
$("calculate").addEventListener("click", () => {
  invalidate();
  try {
    const ingredients = Array.from($("rows").children, row => {
      const inputs = row.querySelectorAll("input");
      return { name: inputs[0].value, quantity: inputs[1].value, unit: inputs[2].value };
    });
    const scaled = RecipeScale.scaleRecipe($("original").value, $("target").value, ingredients);
    result = RecipeScale.recipeText(scaled);
    $("result").textContent = result; $("copy").disabled = false;
    $("status").textContent = "Recipe scaled.";
  } catch (err) { $("error").textContent = err.message; }
});
$("copy").addEventListener("click", async () => {
  if (!result) return;
  try { await navigator.clipboard.writeText(result); $("status").textContent = "Copied."; }
  catch {
    $("fallback").value = result; $("fallback").hidden = false;
    $("fallback").focus(); $("fallback").select();
    $("status").textContent = "Select and copy the text below.";
  }
});
loadSample();
