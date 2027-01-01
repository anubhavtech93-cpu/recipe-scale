# Recipe Scale

A small offline recipe scaler for home cooks. Enter the original and target servings, then add ingredient quantities and units. It keeps the units you entered and leaves unquantified ingredients unchanged.

## Use

Open `index.html` in a modern browser. Keep `style.css`, `scale.js`, and `app.js` beside it. No account, API key, internet or installation is required.

1. Edit the preloaded sample or use **Load sample** to reset to it.
2. Enter servings and ingredients. Quantities accept whole numbers, decimals, fractions (`3/4`) and mixed fractions (`1 1/2`).
3. For an ingredient without a quantity, leave it blank and write a note such as “to taste” in the unit field.
4. Select **Scale recipe**, then **Copy result**. If browser clipboard access is unavailable, copy the selected text manually.

Changes invalidate the old result. Amounts use exact rational arithmetic; terminating decimals up to four places are shown as decimals and other results as fractions. No weight/volume conversions are made. Check cooking time, pan size and seasoning separately. Data stays in the current page and is cleared on reload.

## Tests

With Node.js 18 or newer, run:

    node --test scale.test.js
    node --check app.js

`scale.js` contains the calculation and validation logic; `app.js` connects it to the accessible form. The tests cover fractions, decimal accuracy, scaling, validation and unquantified ingredients.

Original AI-assisted project created with OpenAI assistance.
