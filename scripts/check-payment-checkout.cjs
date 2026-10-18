const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync("lib/payment-checkout.ts", "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleExports = {};
vm.runInNewContext(outputText, { exports: moduleExports, URL, URLSearchParams, window: { location: { assign: () => {} } } });

assert.equal(moduleExports.isTrustedPaystackCheckoutUrl("https://checkout.paystack.com/pay/abc"), true);
for (const value of ["http://checkout.paystack.com/pay/abc", "https://checkout.paystack.com.evil.test/pay/x", "https://checkout.paystack.com:8443/pay/x", "https://user@checkout.paystack.com/pay/x", null]) {
  assert.equal(moduleExports.isTrustedPaystackCheckoutUrl(value), false, String(value));
}
assert.equal(moduleExports.readPaymentReference(new URLSearchParams("reference=abc-123")), "abc-123");
assert.equal(moduleExports.readPaymentReference(new URLSearchParams("trxref=abc-123")), "abc-123");
assert.equal(moduleExports.readPaymentReference(new URLSearchParams("reference=abc&trxref=def")), null);
assert.equal(moduleExports.readPaymentReference(new URLSearchParams("reference=%3Cscript%3E")), null);
console.log("10 payment checkout safety checks passed.");
