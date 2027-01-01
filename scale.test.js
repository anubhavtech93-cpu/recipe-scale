const { test } = require("node:test");
const assert = require("node:assert/strict");
const s = require("./scale.js");
const fmt = x => s.formatQuantity(s.parseQuantity(x));
test("whole and decimal input", () => {
  assert.equal(fmt("12"), "12"); assert.equal(fmt(".25"), "0.25");
  assert.equal(fmt("1.500"), "1.5"); assert.equal(fmt("0"), "0");
});
test("fractions and mixed numbers", () => {
  assert.equal(fmt("1/3"), "1/3"); assert.equal(fmt("2 1/3"), "2 1/3");
  assert.equal(fmt("7/3"), "2 1/3"); assert.equal(fmt("3/4"), "0.75");
});
test("reject invalid and negative quantities", () => {
  for (const x of ["", "-1", "1/0", "1 3/2", "1e2", "NaN", "a", "1.2345678", "123456789012345678901234567890123"]) {
    assert.throws(() => s.parseQuantity(x), x);
  }
});
test("scales with exact arithmetic", () => {
  const items = [{name:"flour",quantity:"1 1/2",unit:"cups"},{name:"milk",quantity:"3/4",unit:"cup"}];
  assert.deepEqual(s.scaleRecipe("2","4",items), [
    {name:"flour",quantity:"3",unit:"cups"},{name:"milk",quantity:"1.5",unit:"cup"}
  ]);
  assert.equal(items[0].quantity,"1 1/2");
});
test("supports fractional servings and repeating results", () => {
  assert.equal(s.scaleRecipe("3","2",[{name:"rice",quantity:"1",unit:"cup"}])[0].quantity, "2/3");
  assert.equal(s.scaleRecipe("1/2","1",[{name:"salt",quantity:"0.1",unit:"g"}])[0].quantity, "0.2");
});
test("unquantified ingredients and units are preserved", () => {
  const items = s.scaleRecipe("2","3",[{name:"salt",quantity:"",unit:"to taste"},{name:"milk",quantity:"2",unit:"ml"}]);
  assert.deepEqual(items[0],{name:"salt",quantity:"",unit:"to taste"});
  assert.equal(s.recipeText(items),"salt to taste\n3 ml milk");
});
test("zero or invalid servings fail", () => {
  for (const [a,b] of [["0","1"],["1","0"],["-2","1"],["","2"]]) {
    assert.throws(() => s.scaleRecipe(a,b,[{name:"rice",quantity:"1"}]));
  }
});
test("invalid ingredients give actionable errors", () => {
  assert.throws(() => s.scaleRecipe("1","2",[]), /ingredient/);
  assert.throws(() => s.scaleRecipe("1","2",[{name:"",quantity:"1"}]), /ingredient 1/);
  assert.throws(() => s.scaleRecipe("1","2",[{name:"rice",quantity:"1/0"}]), /Ingredient 1/);
});
test("decimal scaling avoids binary floating-point artifacts", () => {
  assert.equal(s.scaleRecipe("1","3",[{name:"oil",quantity:"0.1",unit:"l"}])[0].quantity, "0.3");
});
test("very small exact amounts remain fractions rather than rounding to zero", () => {
  assert.equal(fmt("0.000001"),"1/1000000");
});
