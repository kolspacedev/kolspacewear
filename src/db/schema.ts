import { pgTable, serial, varchar, text, integer, jsonb ,decimal, timestamp, boolean , uuid, numeric} from 'drizzle-orm/pg-core';

export const products = pgTable("products", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    price: numeric("price", { precision: 10, scale: 2 }).notNull(),
    image: varchar("image", { length: 500 }).notNull(),
    gallery: jsonb("gallery").notNull(),
    description: varchar("description", { length: 1000 }),
    category: varchar("category", { length: 100 }),
    fit: varchar("fit", { length: 100 }),
    sizes: jsonb("sizes"),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    material: varchar("material", { length: 100 }),
    weight: numeric("weight"),
    stock: numeric("stock"),
    preOrderClose: timestamp("pre_order_close"),
    isPreOrder: boolean("is_pre_order").default(false).notNull(),
    isFeatured: integer("is_featured").default(1).notNull(),
  });

  export type Product = typeof products.$inferSelect;
  export type NewProduct = typeof products.$inferInsert;

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: varchar('order_number', { length: 50 }).unique().notNull(),
  customerName: varchar('customer_name', { length: 255 }).notNull(),
  customerEmail: varchar('customer_email', { length: 255 }).notNull(),
  customerPhone: varchar('customer_phone', { length: 20 }).notNull(),
  address: text('address').notNull(),
  totalAmount: decimal('total_amount', { precision: 10, scale: 2 }).notNull(),
  status: varchar('status', { length: 50 }).default('pending'),
  trackingNumber: varchar('tracking_number', { length: 100 }),
  paymentId: varchar('payment_id', { length: 100 }),
  paymentStatus: varchar('payment_status', { length: 50 }).default('pending'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').references(() => orders.id),
  productId: integer('product_id').references(() => products.id),
  quantity: integer('quantity').notNull(),
  price: decimal('price', { precision: 10, scale: 2 }).notNull(),
});

export const admins = pgTable('admins', {
  id: uuid('id').primaryKey().defaultRandom(),
  username: varchar('username', { length: 50 }).unique().notNull(),
  password: varchar('password', { length: 255 }).notNull(),
  email: varchar('email', { length: 100 }).unique().notNull(),
  fullName: varchar('full_name', { length: 100 }).notNull(),
  role: varchar('role', { length: 20 }).notNull().default('admin'), // 'admin' | 'super_admin'
  isActive: boolean('is_active').default(true).notNull(),
  lastLogin: timestamp('last_login'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

import { relations } from "drizzle-orm";

export const productsRelations = relations(products, ({ one, many }) => ({}))