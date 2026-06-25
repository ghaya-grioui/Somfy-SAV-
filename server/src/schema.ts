import { pgTable, text, serial, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";

export const clientTypeEnum = pgEnum("client_type", ["comptoir", "installateur", "particulier"]);
export const productTypeEnum = pgEnum("product_type", ["moteur", "telecommande", "box_domotique", "capteur", "autre"]);
export const faultCategoryEnum = pgEnum("fault_category", ["moteur", "telecommande", "alimentation", "connectivite", "installation", "autre"]);
export const warrantyStatusEnum = pgEnum("warranty_status", ["in_warranty", "out_of_warranty", "unknown"]);
export const ticketStatusEnum = pgEnum("ticket_status", ["pending", "in_progress", "resolved", "closed"]);

export const ticketsTable = pgTable("tickets", {
  id: serial("id").primaryKey(),
  ticketNumber: text("ticket_number").notNull().unique(),
  status: ticketStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  interventionNumber: text("intervention_number"),
  clientType: clientTypeEnum("client_type").notNull(),
  contactName: text("contact_name").notNull(),
  salesRep: text("sales_rep"),
  phone: text("phone"),
  email: text("email"),
  additionalInfo: text("additional_info"),
  productType: productTypeEnum("product_type").notNull(),
  designation: text("designation").notNull(),
  productReference: text("product_reference").notNull(),
  serialNumber: text("serial_number"),
  quantity: integer("quantity").notNull().default(1),
  purchaseDate: text("purchase_date"),
  faultDescription: text("fault_description").notNull(),
  faultCategory: faultCategoryEnum("fault_category").notNull(),
  warrantyStatus: warrantyStatusEnum("warranty_status").notNull(),
});

export type InsertTicket = typeof ticketsTable.$inferInsert;
export type Ticket = typeof ticketsTable.$inferSelect;
