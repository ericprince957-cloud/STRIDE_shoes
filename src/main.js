const ENDPOINT = process.env.APPWRITE_FUNCTION_API_ENDPOINT || "https://fra.cloud.appwrite.io/v1";
const PROJECT = process.env.APPWRITE_FUNCTION_PROJECT_ID || "stride-commerce";
const KEY = process.env.APPWRITE_FUNCTION_API_KEY;
const DB = "stride_store";

const cleanPhone = (value = "") => String(value).replace(/[^+0-9]/g, "");
const orderNumber = () => "STR-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
const api = async (path, method = "GET", body) => {
  const response = await fetch(ENDPOINT + path, {
    method,
    headers: { "X-Appwrite-Project": PROJECT, "X-Appwrite-Key": KEY, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Appwrite request failed (" + response.status + ")");
  return data;
};
const queryUrl = (path, queries) => path + "?" + queries.map(q => "queries[]=" + encodeURIComponent(JSON.stringify(q))).join("&");
const send = (res, data, status = 200) => res.json(data, status);

export default async ({ req, res, log, error }) => {
  if (req.method === "OPTIONS") return res.empty(204, { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "content-type" });
  try {
    if (req.method === "POST" && (req.path === "/" || req.path === "/orders")) {
      const input = req.bodyJson || {};
      const customer = input.customer || {};
      const lines = Array.isArray(input.items) ? input.items : [];
      if (!customer.name || !customer.phone || !customer.address || !customer.city || !customer.state || !lines.length) {
        return send(res, { error: "Please provide your name, phone, delivery address, city, state and at least one item." }, 400);
      }
      if (String(customer.name).length > 160 || String(customer.address).length > 2000 || String(customer.phone).length > 30) {
        return send(res, { error: "Some customer details are too long." }, 400);
      }
      const verified = [];
      for (const line of lines) {
        const productId = String(line.productId || "");
        const quantity = Math.floor(Number(line.quantity));
        if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) return send(res, { error: "One or more cart items are invalid." }, 400);
        const product = await api("/tablesdb/" + DB + "/tables/products/rows/" + encodeURIComponent(productId));
        if (!product.active || Number(product.stock || 0) < quantity) return send(res, { error: product.name + " is unavailable in the requested quantity." }, 409);
        verified.push({ product_id: product.$id, name: product.name, quantity, size: String(line.size || ""), color: String(line.color || ""), unit_price: Number(product.price), line_total: Number(product.price) * quantity });
      }
      const subtotal = verified.reduce((sum, line) => sum + line.line_total, 0);
      const settings = await api(queryUrl("/tablesdb/" + DB + "/tables/store_settings/rows", [{ method: "limit", values: [1] }]));
      const config = settings.rows?.[0] || {};
      const shipping = Number(config.shipping_fee || 0);
      const freeThreshold = Number(config.free_shipping_threshold || 0);
      const deliveryFee = freeThreshold > 0 && subtotal >= freeThreshold ? 0 : shipping;
      const number = orderNumber();
      const row = await api("/tablesdb/" + DB + "/tables/orders/rows", "POST", {
        rowId: "ord-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8),
        data: {
          order_number: number, customer_name: String(customer.name).trim(),
          customer_email: customer.email ? String(customer.email).trim() : null,
          customer_phone: cleanPhone(customer.phone),
          delivery_address: [customer.address, customer.city, customer.state].map(x => String(x || "").trim()).filter(Boolean).join(", "),
          items_json: JSON.stringify(verified), subtotal, delivery_fee: deliveryFee, total: subtotal + deliveryFee,
          payment_status: "pending", payment_reference: "DEMO-PENDING", order_status: "pending",
          tracking_note: "Order received. Payment is in demo mode and has not been collected."
        }
      });
      log("Guest order created: " + number);
      return send(res, { success: true, order: { id: row.$id, orderNumber: number, subtotal, deliveryFee, total: subtotal + deliveryFee, paymentStatus: "pending", orderStatus: "pending", items: verified } }, 201);
    }
    if (req.method === "GET" && (req.path === "/track" || req.path === "/orders/track")) {
      const number = String(req.query?.orderNumber || "").trim().toUpperCase();
      const phone = cleanPhone(req.query?.phone || "");
      if (!number || !phone) return send(res, { error: "Order reference and phone number are required." }, 400);
      const found = await api(queryUrl("/tablesdb/" + DB + "/tables/orders/rows", [{ method: "equal", attribute: "order_number", values: [number] }, { method: "limit", values: [1] }]));
      const order = found.rows?.[0];
      if (!order || cleanPhone(order.customer_phone) !== phone) return send(res, { error: "We couldn't find an order matching those details." }, 404);
      return send(res, { success: true, order: { orderNumber: order.order_number, customerName: order.customer_name, items: JSON.parse(order.items_json || "[]"), subtotal: order.subtotal, deliveryFee: order.delivery_fee || 0, total: order.total, paymentStatus: order.payment_status, orderStatus: order.order_status, trackingNote: order.tracking_note, createdAt: order.$createdAt } });
    }
    return send(res, { error: "Route not found." }, 404);
  } catch (err) {
    error(err?.stack || String(err));
    return send(res, { error: "The store could not complete this request. Please try again." }, 500);
  }
};
