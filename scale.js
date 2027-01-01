/* Exact rational arithmetic for recipe quantities. No unit conversions. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.RecipeScale = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  function gcd(a, b) { while (b) [a, b] = [b, a % b]; return a; }
  function rational(n, d = 1n) {
    if (d <= 0n || n < 0n) throw new Error("Use a non-negative quantity and a positive denominator.");
    const g = gcd(n, d);
    return { n: n / g, d: d / g };
  }
  function parseQuantity(raw) {
    const s = String(raw).trim();
    if (!s || s.length > 32) throw new Error("Enter a number, decimal, or fraction such as 1 1/2.");
    let m = s.match(/^(\d{1,9})\s+(\d{1,9})\s*\/\s*(\d{1,9})$/);
    if (m) {
      const whole = BigInt(m[1]), n = BigInt(m[2]), d = BigInt(m[3]);
      if (!d || n >= d) throw new Error("A mixed fraction needs a proper fraction, such as 1 1/2.");
      return rational(whole * d + n, d);
    }
    m = s.match(/^(\d{1,9})\s*\/\s*(\d{1,9})$/);
    if (m) {
      if (BigInt(m[2]) === 0n) throw new Error("A fraction denominator cannot be zero.");
      return rational(BigInt(m[1]), BigInt(m[2]));
    }
    m = s.match(/^(?:(\d{1,9})(?:\.(\d{1,6}))?|\.(\d{1,6}))$/);
    if (m) {
      const frac = m[2] || m[3] || "";
      return rational(BigInt(m[1] || "0") * 10n ** BigInt(frac.length) + BigInt(frac || "0"), 10n ** BigInt(frac.length));
    }
    throw new Error("Use a non-negative number, decimal, or fraction such as 1 1/2.");
  }
  function multiply(a, b) { return rational(a.n * b.n, a.d * b.d); }
  function divide(a, b) {
    if (!b.n) throw new Error("Servings must be greater than zero.");
    return rational(a.n * b.d, a.d * b.n);
  }
  function formatQuantity(q) {
    const whole = q.n / q.d, rem = q.n % q.d;
    if (!rem) return String(whole);
    // Use exact decimals only if they terminate within four places.
    for (let places = 1, factor = 10n; places <= 4; places++, factor *= 10n) {
      if ((q.n * factor) % q.d === 0n) {
        const scaled = q.n * factor / q.d;
        return String(scaled / factor) + "." + String(scaled % factor).padStart(places, "0");
      }
    }
    return (whole ? String(whole) + " " : "") + String(rem) + "/" + String(q.d);
  }
  function scaleRecipe(from, to, ingredients) {
    const a = parseQuantity(from), b = parseQuantity(to);
    if (!a.n || !b.n) throw new Error("Original and target servings must be greater than zero.");
    if (!Array.isArray(ingredients) || !ingredients.length || ingredients.length > 100) throw new Error("Add between 1 and 100 ingredients.");
    const factor = divide(b, a);
    return ingredients.map((item, i) => {
      const name = String(item.name || "").trim(), unit = String(item.unit || "").trim(), raw = String(item.quantity || "").trim();
      if (!name || name.length > 100 || unit.length > 40) throw new Error("Check the name and unit on ingredient " + (i + 1) + ".");
      let quantity = "";
      if (raw) {
        try { quantity = formatQuantity(multiply(parseQuantity(raw), factor)); }
        catch (err) { throw new Error("Ingredient " + (i + 1) + ": " + err.message); }
      }
      return { name, unit, quantity };
    });
  }
  function recipeText(items) {
    return items.map(x => (x.quantity ? [x.quantity, x.unit, x.name] : [x.name, x.unit]).filter(Boolean).join(" ")).join("\n");
  }
  return { parseQuantity, multiply, divide, formatQuantity, scaleRecipe, recipeText };
});
