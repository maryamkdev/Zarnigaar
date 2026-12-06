const pkr = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
});

export function formatPrice(amount: number) {
  return pkr.format(amount).replace("PKR", "Rs.");
}

export function generateOrderNumber() {
  const date = new Date();
  const stamp = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ZN-${stamp}-${rand}`;
}

type OrderMessageDetails = {
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  address: string;
  city: string;
  province: string;
  postal_code: string;
  subtotal: number;
  shipping: number;
  discount_total: number;
  discount_code: string | null;
  total: number;
  order_items: { name: string; size: string | null; color: string | null; quantity: number; line_total: number }[];
};

export function formatAdvancePaymentOrder(order: OrderMessageDetails) {
  return [
    `Hello Zarnigaar! I'd like to pay in advance for order ${order.order_number}.`,
    "",
    `Name: ${order.customer_name}`,
    `Phone: ${order.customer_phone}`,
    `Email: ${order.customer_email}`,
    `Delivery: ${order.address}, ${order.city}, ${order.province} ${order.postal_code}`,
    "",
    "Items:",
    ...order.order_items.map(item =>
      `- ${item.name}${[item.size, item.color].filter(Boolean).length ? ` (${[item.size, item.color].filter(Boolean).join(" / ")})` : ""} x ${item.quantity} — ${formatPrice(item.line_total)}`
    ),
    "",
    `Subtotal: ${formatPrice(order.subtotal)}`,
    `Shipping: ${order.shipping === 0 ? "Free" : formatPrice(order.shipping)}`,
    ...(order.discount_total > 0 ? [`Discount${order.discount_code ? ` (${order.discount_code})` : ""}: -${formatPrice(order.discount_total)}`] : []),
    `Total: ${formatPrice(order.total)}`,
    "Payment: Advance Payment — awaiting payment instructions.",
    "Please send me the payment details. Thank you!",
  ].join("\n");
}
