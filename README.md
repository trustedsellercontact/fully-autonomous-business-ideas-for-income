# fully-autonomous-business-ideas-for-income

A service that fixes Shopify stores so shoppers using a keyboard or screen reader can buy. The name is Tabworthy, with the tagline "Everyone checks out."

- `site/index.html`: the sales website. Fill in `EMAIL` and the two `PAY` links near the bottom before opening for business.
- `scan.js`: checks one page and writes a report to `reports/`. `node scan.js https://yourstore.com my-report`
- `batch.js`: checks the home page and one product page of several stores. `node batch.js store1.com store2.com`
- `look.js`: takes pictures of the sales website at three sizes.
- `demo/`: a made-up store page, before and after fixes.

Setup: `npm install`, and Playwright with Chromium must be available.

Automated checks miss many problems. A report is not proof of ADA or WCAG compliance.
