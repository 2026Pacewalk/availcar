import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  decimal,
  int,
  bigint,
  json,
  boolean,
  date,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export const dealers = mysqlTable("dealers", {
  id: serial("id").primaryKey(),
  dealerName: varchar("dealer_name", { length: 255 }).notNull(),
  ownerName: varchar("owner_name", { length: 255 }).notNull(),
  mobile: varchar("mobile", { length: 10 }).notNull().unique(),
  email: varchar("email", { length: 255 }).notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  state: varchar("state", { length: 100 }),
  address: text("address").notNull(),
  pincode: varchar("pincode", { length: 10 }),
  googleMapsLink: varchar("google_maps_link", { length: 500 }),
  latitude: varchar("latitude", { length: 30 }),
  longitude: varchar("longitude", { length: 30 }),
  slug: varchar("slug", { length: 300 }),
  whatsappNumber: varchar("whatsapp_number", { length: 15 }),
  workingHours: varchar("working_hours", { length: 255 }),
  about: text("about"),
  gst: varchar("gst", { length: 50 }),
  logo: varchar("logo", { length: 500 }),
  coverImage: varchar("cover_image", { length: 500 }),
  photos: json("photos"),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "suspended"]).default("pending").notNull(),
  plan: mysqlEnum("plan", ["free", "premium", "featured"]).default("free").notNull(),
  verified: boolean("verified").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});

export const cars = mysqlTable("cars", {
  id: serial("id").primaryKey(),
  dealerId: bigint("dealer_id", { mode: "number", unsigned: true }).notNull(),
  sellerType: mysqlEnum("seller_type", ["dealer", "individual"]).default("dealer").notNull(),
  brand: varchar("brand", { length: 100 }).notNull(),
  model: varchar("model", { length: 100 }).notNull(),
  variant: varchar("variant", { length: 100 }).notNull(),
  year: int("year").notNull(),
  price: decimal("price", { precision: 12, scale: 2 }).notNull(),
  kmDriven: int("km_driven").notNull(),
  fuelType: mysqlEnum("fuel_type", ["petrol", "diesel", "cng", "electric", "hybrid"]).notNull(),
  transmission: mysqlEnum("transmission", ["manual", "automatic"]).notNull(),
  ownership: int("ownership").notNull(),
  registrationCity: varchar("registration_city", { length: 100 }),
  rto: varchar("rto", { length: 50 }),
  insuranceValidity: varchar("insurance_validity", { length: 50 }),
  mileage: varchar("mileage", { length: 20 }),
  engine: varchar("engine", { length: 50 }),
  color: varchar("color", { length: 50 }),
  condition: mysqlEnum("condition", ["excellent", "good", "fair", "poor"]).default("good").notNull(),
  features: json("features"),
  description: text("description"),
  images: json("images").notNull(),
  status: mysqlEnum("status", ["available", "sold", "reserved"]).default("available").notNull(),
  featured: boolean("featured").default(false).notNull(),
  bodyType: mysqlEnum("body_type", ["hatchback", "sedan", "suv", "muv", "coupe", "convertible", "pickup", "wagon"]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});

export const leads = mysqlTable("leads", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  mobile: varchar("mobile", { length: 10 }).notNull(),
  city: varchar("city", { length: 100 }),
  carId: bigint("car_id", { mode: "number", unsigned: true }),
  dealerId: bigint("dealer_id", { mode: "number", unsigned: true }),
  sellerType: mysqlEnum("seller_type", ["dealer", "individual"]).default("dealer").notNull(),
  sellerName: varchar("seller_name", { length: 255 }),
  carTitle: varchar("car_title", { length: 255 }),
  sourcePage: varchar("source_page", { length: 255 }),
  leadType: mysqlEnum("lead_type", ["contact", "loan", "sell", "whatsapp", "call"]).notNull(),
  status: mysqlEnum("status", ["new", "contacted", "followup", "interested", "not_interested", "closed", "fake"]).default("new").notNull(),
  remarks: text("remarks"),
  followUpDate: date("follow_up_date"),
  assignedTo: varchar("assigned_to", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const loanInquiries = mysqlTable("loan_inquiries", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  mobile: varchar("mobile", { length: 10 }).notNull(),
  city: varchar("city", { length: 100 }),
  loanAmount: decimal("loan_amount", { precision: 12, scale: 2 }),
  carId: bigint("car_id", { mode: "number", unsigned: true }),
  dealerId: bigint("dealer_id", { mode: "number", unsigned: true }),
  employmentType: mysqlEnum("employment_type", ["salaried", "self_employed", "business"]),
  monthlyIncome: decimal("monthly_income", { precision: 12, scale: 2 }),
  message: text("message"),
  status: mysqlEnum("status", ["new", "contacted", "documents_pending", "approved", "rejected", "disbursed"]).default("new").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sellCarLeads = mysqlTable("sell_car_leads", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  mobile: varchar("mobile", { length: 10 }).notNull(),
  city: varchar("city", { length: 100 }),
  brand: varchar("brand", { length: 100 }),
  model: varchar("model", { length: 100 }),
  year: int("year"),
  kmDriven: int("km_driven"),
  expectedPrice: decimal("expected_price", { precision: 12, scale: 2 }),
  message: text("message"),
  status: mysqlEnum("status", ["new", "contacted", "inspection_scheduled", "sold", "rejected"]).default("new").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const testimonials = mysqlTable("testimonials", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  avatar: varchar("avatar", { length: 500 }),
  rating: int("rating").default(5).notNull(),
  text: text("text").notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const pageViews = mysqlTable("page_views", {
  id: serial("id").primaryKey(),
  page: varchar("page", { length: 255 }),
  referrer: varchar("referrer", { length: 500 }),
  userAgent: text("user_agent"),
  ip: varchar("ip", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notifications = mysqlTable("notifications", {
  id: serial("id").primaryKey(),
  dealerId: bigint("dealer_id", { mode: "number", unsigned: true }),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message"),
  type: mysqlEnum("type", ["lead", "loan", "system", "dealer"]).default("system").notNull(),
  read: boolean("read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const recentlyViewed = mysqlTable("recently_viewed", {
  id: serial("id").primaryKey(),
  carId: bigint("car_id", { mode: "number", unsigned: true }).notNull(),
  sessionId: varchar("session_id", { length: 64 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const wishlist = mysqlTable("wishlist", {
  id: serial("id").primaryKey(),
  carId: bigint("car_id", { mode: "number", unsigned: true }).notNull(),
  sessionId: varchar("session_id", { length: 64 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const clickTracking = mysqlTable("click_tracking", {
  id: serial("id").primaryKey(),
  carId: bigint("car_id", { mode: "number", unsigned: true }),
  dealerId: bigint("dealer_id", { mode: "number", unsigned: true }),
  clickType: mysqlEnum("click_type", ["contact", "whatsapp", "call", "loan", "share"]).notNull(),
  sourcePage: varchar("source_page", { length: 255 }),
  mobile: varchar("mobile", { length: 10 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const blogs = mysqlTable("blogs", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  excerpt: text("excerpt"),
  content: text("content"),
  category: mysqlEnum("category", ["buying_guide", "selling_guide", "loan_guide", "inspection", "budget_guide", "dealer_tips", "ev_guide", "city_guide", "news"]).notNull(),
  image: varchar("image", { length: 500 }),
  author: varchar("author", { length: 255 }),
  tags: json("tags"),
  published: boolean("published").default(false).notNull(),
  views: int("views").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});

export const individualSellers = mysqlTable("individual_sellers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  mobile: varchar("mobile", { length: 10 }).notNull().unique(),
  email: varchar("email", { length: 255 }),
  password: varchar("password", { length: 255 }).notNull(),
  city: varchar("city", { length: 100 }),
  address: text("address"),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "suspended"]).default("pending").notNull(),
  verified: boolean("verified").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});

// ─── Master Data Tables ───

export const masterBrands = mysqlTable("master_brands", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  logo: varchar("logo", { length: 500 }),
  active: boolean("active").default(true).notNull(),
  sortOrder: int("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const masterModels = mysqlTable("master_models", {
  id: serial("id").primaryKey(),
  brandId: bigint("brand_id", { mode: "number", unsigned: true }).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const masterVariants = mysqlTable("master_variants", {
  id: serial("id").primaryKey(),
  modelId: bigint("model_id", { mode: "number", unsigned: true }).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const masterStates = mysqlTable("master_states", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const masterCities = mysqlTable("master_cities", {
  id: serial("id").primaryKey(),
  stateId: bigint("state_id", { mode: "number", unsigned: true }),
  name: varchar("name", { length: 100 }).notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const masterRto = mysqlTable("master_rto", {
  id: serial("id").primaryKey(),
  cityId: bigint("city_id", { mode: "number", unsigned: true }),
  code: varchar("code", { length: 20 }).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const masterFeatures = mysqlTable("master_features", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  category: varchar("category", { length: 50 }),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const masterDropdowns = mysqlTable("master_dropdowns", {
  id: serial("id").primaryKey(),
  category: varchar("category", { length: 50 }).notNull(),
  value: varchar("value", { length: 100 }).notNull(),
  label: varchar("label", { length: 100 }).notNull(),
  active: boolean("active").default(true).notNull(),
  sortOrder: int("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Subscription & Billing ───

export const plans = mysqlTable("plans", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
  slug: varchar("slug", { length: 50 }).notNull().unique(),
  description: text("description"),
  monthlyPrice: int("monthly_price").notNull(),
  yearlyPrice: int("yearly_price").notNull(),
  maxListings: int("max_listings").notNull(),
  maxImages: int("max_images").notNull(),
  maxVideos: int("max_videos").notNull().default(0),
  features: json("features").$type<string[]>(),
  badgeText: varchar("badge_text", { length: 50 }),
  badgeColor: varchar("badge_color", { length: 20 }),
  sortOrder: int("sort_order").default(0),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const subscriptions = mysqlTable("subscriptions", {
  id: serial("id").primaryKey(),
  dealerId: bigint("dealer_id", { mode: "number", unsigned: true }),
  sellerId: bigint("seller_id", { mode: "number", unsigned: true }),
  planId: bigint("plan_id", { mode: "number", unsigned: true }).notNull(),
  billingCycle: varchar("billing_cycle", { length: 10, enum: ["monthly", "yearly"] }).notNull(),
  amount: int("amount").notNull(),
  discountAmount: int("discount_amount").default(0),
  couponCode: varchar("coupon_code", { length: 50 }),
  status: varchar("status", { length: 20, enum: ["active", "cancelled", "expired", "pending", "grace"] }).default("active").notNull(),
  startDate: timestamp("start_date").defaultNow().notNull(),
  endDate: timestamp("end_date").notNull(),
  graceEndDate: timestamp("grace_end_date"),
  autoRenew: boolean("auto_renew").default(true).notNull(),
  razorpayOrderId: varchar("razorpay_order_id", { length: 100 }),
  razorpayPaymentId: varchar("razorpay_payment_id", { length: 100 }),
  razorpaySignature: varchar("razorpay_signature", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const transactions = mysqlTable("transactions", {
  id: serial("id").primaryKey(),
  dealerId: bigint("dealer_id", { mode: "number", unsigned: true }),
  sellerId: bigint("seller_id", { mode: "number", unsigned: true }),
  subscriptionId: bigint("subscription_id", { mode: "number", unsigned: true }),
  type: varchar("type", { length: 30, enum: ["subscription", "featured_boost", "verification", "wallet_topup", "addon", "refund"] }).notNull(),
  amount: int("amount").notNull(),
  gstAmount: int("gst_amount").default(0),
  totalAmount: int("total_amount").notNull(),
  status: varchar("status", { length: 20, enum: ["pending", "success", "failed", "refunded"] }).default("pending").notNull(),
  razorpayOrderId: varchar("razorpay_order_id", { length: 100 }),
  razorpayPaymentId: varchar("razorpay_payment_id", { length: 100 }),
  description: varchar("description", { length: 255 }),
  metadata: json("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const invoices = mysqlTable("invoices", {
  id: serial("id").primaryKey(),
  invoiceNumber: varchar("invoice_number", { length: 50 }).notNull().unique(),
  dealerId: bigint("dealer_id", { mode: "number", unsigned: true }),
  sellerId: bigint("seller_id", { mode: "number", unsigned: true }),
  transactionId: bigint("transaction_id", { mode: "number", unsigned: true }),
  planName: varchar("plan_name", { length: 100 }),
  amount: int("amount").notNull(),
  gstRate: int("gst_rate").default(18),
  gstAmount: int("gst_amount").default(0),
  totalAmount: int("total_amount").notNull(),
  billingPeriod: varchar("billing_period", { length: 50 }),
  dueDate: timestamp("due_date"),
  paidDate: timestamp("paid_date"),
  status: varchar("status", { length: 20, enum: ["draft", "sent", "paid", "overdue", "cancelled"] }).default("draft").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const coupons = mysqlTable("coupons", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  description: varchar("description", { length: 255 }),
  type: varchar("type", { length: 20, enum: ["percentage", "fixed"] }).notNull(),
  value: int("value").notNull(),
  minOrderAmount: int("min_order_amount").default(0),
  maxDiscountAmount: int("max_discount_amount"),
  applicablePlans: json("applicable_plans").$type<number[]>(),
  applicableCycles: json("applicable_cycles").$type<string[]>(),
  targetType: varchar("target_type", { length: 20, enum: ["all", "dealer", "individual", "first_time", "referral"] }).default("all").notNull(),
  maxUses: int("max_uses"),
  currentUses: int("current_uses").default(0),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const featuredBoosts = mysqlTable("featured_boosts", {
  id: serial("id").primaryKey(),
  carId: bigint("car_id", { mode: "number", unsigned: true }).notNull(),
  dealerId: bigint("dealer_id", { mode: "number", unsigned: true }),
  sellerId: bigint("seller_id", { mode: "number", unsigned: true }),
  durationDays: int("duration_days").notNull(),
  amount: int("amount").notNull(),
  startDate: timestamp("start_date").defaultNow().notNull(),
  endDate: timestamp("end_date").notNull(),
  status: varchar("status", { length: 20, enum: ["active", "expired", "pending"] }).default("active").notNull(),
  razorpayPaymentId: varchar("razorpay_payment_id", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const wallets = mysqlTable("wallets", {
  id: serial("id").primaryKey(),
  dealerId: bigint("dealer_id", { mode: "number", unsigned: true }),
  sellerId: bigint("seller_id", { mode: "number", unsigned: true }),
  balance: int("balance").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const siteSettings = mysqlTable("site_settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const walletTransactions = mysqlTable("wallet_transactions", {
  id: serial("id").primaryKey(),
  walletId: bigint("wallet_id", { mode: "number", unsigned: true }).notNull(),
  type: varchar("type", { length: 20, enum: ["credit", "debit"] }).notNull(),
  amount: int("amount").notNull(),
  description: varchar("description", { length: 255 }),
  referenceType: varchar("reference_type", { length: 50 }),
  referenceId: bigint("reference_id", { mode: "number", unsigned: true }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Dealer = typeof dealers.$inferSelect;
export type IndividualSeller = typeof individualSellers.$inferSelect;
export type Car = typeof cars.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type LoanInquiry = typeof loanInquiries.$inferSelect;
export type SellCarLead = typeof sellCarLeads.$inferSelect;
export type Testimonial = typeof testimonials.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type MasterBrand = typeof masterBrands.$inferSelect;
export type MasterModel = typeof masterModels.$inferSelect;
export type MasterVariant = typeof masterVariants.$inferSelect;
export type MasterState = typeof masterStates.$inferSelect;
export type MasterCity = typeof masterCities.$inferSelect;
export type MasterRto = typeof masterRto.$inferSelect;
export type MasterFeature = typeof masterFeatures.$inferSelect;
export type MasterDropdown = typeof masterDropdowns.$inferSelect;
export type Plan = typeof plans.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type Invoice = typeof invoices.$inferSelect;
export type Coupon = typeof coupons.$inferSelect;
export type FeaturedBoost = typeof featuredBoosts.$inferSelect;
export type Wallet = typeof wallets.$inferSelect;
export type WalletTransaction = typeof walletTransactions.$inferSelect;
