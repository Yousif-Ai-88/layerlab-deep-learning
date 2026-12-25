# Contributing to LayerLab

A small, reproducible correction is a good first contribution.

## Report an issue

Name the experiment, describe the starting values and the controls you changed, and give the expected and observed results. For math issues, include your calculation or a reliable reference. For display issues, include the browser and approximate screen size. Omit private information.

## Change the code

1. Work in a branch of your fork.
2. Keep calculations in `models.js` independent from the browser. Add a regression test for a numerical fix.
3. Keep visible instructions and explanations in plain English. Use keyboard-accessible controls and give new diagrams a readable text equivalent.
4. Run `node build.mjs`, `node --test test.mjs`, and `node build.mjs --check` with Node.js 20 or later.
5. Check the page at phone and desktop sizes, both color themes, keyboard navigation, and Study notes.
6. Include the regenerated page and diagram in the same pull request. Explain the change and how you verified it.

Please keep the application usable as one offline HTML file. Avoid remote scripts, analytics, private data, API keys, or a required backend.
