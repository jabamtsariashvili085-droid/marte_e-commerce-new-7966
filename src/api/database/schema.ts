import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// ─── Better Auth tables (re-exported for drizzle) ────────────────────────────
export { user, session, account, verification } from "./auth-schema";

// ─── Products ─────────────────────────────────────────────────────────────────
export const products = sqliteTable("products", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nameKa: text("name_ka").notNull(),
  nameRu: text("name_ru").notNull(),
  brand: text("brand").notNull(),
  category: text("category").notNull(),
  subcategory: text("subcategory"),
  price: real("price").notNull(),
  originalPrice: real("original_price"),
  image: text("image").notNull(),
  images: text("images").notNull().default("[]"),   // JSON array
  badge: text("badge"),                              // 'new' | 'sale' | 'popular'
  inStock: integer("in_stock", { mode: "boolean" }).notNull().default(true),
  stockCount: integer("stock_count").notNull().default(0),
  barcode: text("barcode").notNull().default(""),
  sku: text("sku").notNull().default(""),
  specs: text("specs").notNull().default("{}"),      // JSON object
  descriptionKa: text("description_ka").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  descriptionRu: text("description_ru").notNull().default(""),
  rating: real("rating").notNull().default(5),
  reviewCount: integer("review_count").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),
});

// ─── Orders ───────────────────────────────────────────────────────────────────
export const orders = sqliteTable("orders", {
  id: text("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone"),
  address: text("address"),
  city: text("city"),
  items: text("items").notNull().default("[]"),      // JSON array of {productId, name, price, qty}
  subtotal: real("subtotal").notNull(),
  tax: real("tax").notNull(),
  shipping: real("shipping").notNull().default(0),
  total: real("total").notNull(),
  status: text("status").notNull().default("pending"),
  paymentMethod: text("payment_method"),
  paymentStatus: text("payment_status").default("pending"),
  createdAt: integer("created_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),
});

// ─── POS Sales ────────────────────────────────────────────────────────────────
export const posSales = sqliteTable("pos_sales", {
  id: text("id").primaryKey(),
  items: text("items").notNull().default("[]"),
  subtotal: real("subtotal").notNull(),
  tax: real("tax").notNull(),
  total: real("total").notNull(),
  paymentMethod: text("payment_method").notNull().default("card"),
  cashReceived: real("cash_received"),
  cashChange: real("cash_change"),
  receiptNumber: text("receipt_number"),
  finaSync: integer("fina_sync", { mode: "boolean" }).default(false),
  createdAt: integer("created_at", { mode: "timestamp" }),
});
