const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2
});

export function decimalToPaise(value: string | number): bigint {
  const raw = String(value).trim();
  const sign = raw.startsWith("-") ? -1n : 1n;
  const normalized = raw.replace(/^[+-]/, "");
  const [whole = "0", fraction = ""] = normalized.split(".");
  const paise = `${whole || "0"}${fraction.padEnd(2, "0").slice(0, 2)}`;
  return sign * BigInt(paise || "0");
}

export function paiseToDecimal(value: bigint): string {
  const sign = value < 0n ? "-" : "";
  const absolute = value < 0n ? -value : value;
  const whole = absolute / 100n;
  const fraction = (absolute % 100n).toString().padStart(2, "0");
  return `${sign}${whole}.${fraction}`;
}

export function addMoney(...values: string[]): string {
  return paiseToDecimal(values.reduce((sum, value) => sum + decimalToPaise(value), 0n));
}

export function multiplyMoney(value: string, quantity: number): string {
  return paiseToDecimal(decimalToPaise(value) * BigInt(quantity));
}

export function compareMoney(a: string, b: string): number {
  const left = decimalToPaise(a);
  const right = decimalToPaise(b);
  if (left === right) return 0;
  return left > right ? 1 : -1;
}

export function formatCurrency(value: string | number): string {
  return currencyFormatter.format(Number(paiseToDecimal(decimalToPaise(value))));
}

export function getVariantPrice(basePrice: string, priceModifier?: string): string {
  return addMoney(basePrice, priceModifier ?? "0");
}
