import assert from "node:assert/strict";

const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;
function normalizeBdPhone(raw) {
  const digits = raw.replace(/[^\d]/g, "");
  return digits.length === 13 && digits.startsWith("8801") ? digits.slice(2) : digits;
}
function extractBdPhoneFromText(text) {
  const match = text.replace(/[-\s]/g, "").match(/(?:\+?88)?(01[3-9]\d{8})/);
  return match ? match[1] : null;
}
function computeRemainingCod(unitPrice, quantity, deliveryFee, advancePaid = 0) {
  const gross = Math.max(0, unitPrice * quantity + deliveryFee);
  const clampedAdvance = Math.min(gross, Math.max(0, Number(advancePaid) || 0));
  return { gross, advancePaid: clampedAdvance, codAmount: Math.max(0, gross - clampedAdvance) };
}
function computeNetProfitSummary(orders) {
  let deliveredRevenue = 0, productCost = 0, returnDeliveryLoss = 0;
  for (const o of orders) {
    if (o.status === "delivered") {
      deliveredRevenue += o.unit_price * o.quantity;
      productCost += o.unit_cost * o.quantity;
    } else if (o.status === "cancelled" && o.consignment_id) {
      returnDeliveryLoss += o.delivery_fee;
    }
  }
  return { deliveredRevenue, productCost, returnDeliveryLoss, netProfit: deliveredRevenue - productCost - returnDeliveryLoss };
}

assert.equal(normalizeBdPhone("+8801712-345678"), "01712345678");
assert.equal(BD_PHONE_REGEX.test(normalizeBdPhone("01712345678")), true);
assert.equal(BD_PHONE_REGEX.test(normalizeBdPhone("01212345678")), false);
assert.equal(extractBdPhoneFromText("Uttara sector 7, +880 1911-223344"), "01911223344");
assert.deepEqual(computeRemainingCod(890, 2, 130, 200), { gross: 1910, advancePaid: 200, codAmount: 1710 });
assert.deepEqual(computeRemainingCod(890, 1, 70, 5000), { gross: 960, advancePaid: 960, codAmount: 0 });
assert.deepEqual(
  computeNetProfitSummary([
    { status: "delivered", unit_price: 1150, unit_cost: 620, quantity: 2, delivery_fee: 70, consignment_id: "1" },
    { status: "cancelled", unit_price: 890, unit_cost: 420, quantity: 1, delivery_fee: 130, consignment_id: "2" },
    { status: "cancelled", unit_price: 890, unit_cost: 420, quantity: 1, delivery_fee: 70, consignment_id: null },
  ]),
  { deliveredRevenue: 2300, productCost: 1240, returnDeliveryLoss: 130, netProfit: 930 }
);

console.log("self-check passed: all BD phone, COD advance, and net profit assertions succeeded.");

function isValidPromo(entered, expected = "AVENOXVIP") {
  return String(entered || "").trim().toUpperCase() === expected.trim().toUpperCase();
}
assert.equal(isValidPromo(" avenoxvip "), true);
assert.equal(isValidPromo("WRONG"), false);
console.log("self-check passed: promo code validation verified.");
