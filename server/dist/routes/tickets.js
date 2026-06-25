import { Router } from "express";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { eq, desc, count } from "drizzle-orm";
import { ticketsTable } from "../schema.js";
import { z } from "zod";
import { rebuildTicketsWorkbook, ticketsWorkbookPath } from "../services/tickets-excel.js";
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);
const router = Router();
const CreateTicketSchema = z.object({
    interventionNumber: z.string().optional(),
    clientType: z.enum(["comptoir", "installateur", "particulier"]),
    contactName: z.string().min(1),
    salesRep: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().optional(),
    additionalInfo: z.string().optional(),
    productType: z.enum(["moteur", "telecommande", "box_domotique", "capteur", "autre"]),
    designation: z.string().min(1),
    productReference: z.string().min(1),
    serialNumber: z.string().optional(),
    quantity: z.number().int().min(1),
    purchaseDate: z.string().optional(),
    faultDescription: z.string().min(1),
    faultCategory: z.enum(["moteur", "telecommande", "alimentation", "connectivite", "installation", "autre"]),
    warrantyStatus: z.enum(["in_warranty", "out_of_warranty", "unknown"]),
});
const UpdateTicketSchema = CreateTicketSchema.partial().extend({
    status: z.enum(["pending", "in_progress", "resolved", "closed"]).optional(),
});
function generateTicketNumber() {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 90000) + 10000;
    return `SAV-${year}-${random}`;
}
// GET /api/tickets/stats  — must be before /:id
router.get("/tickets/stats", async (_req, res) => {
    try {
        const [total] = await db.select({ count: count() }).from(ticketsTable);
        const [pending] = await db.select({ count: count() }).from(ticketsTable).where(eq(ticketsTable.status, "pending"));
        const [inProgress] = await db.select({ count: count() }).from(ticketsTable).where(eq(ticketsTable.status, "in_progress"));
        const [resolved] = await db.select({ count: count() }).from(ticketsTable).where(eq(ticketsTable.status, "resolved"));
        const [inWarranty] = await db.select({ count: count() }).from(ticketsTable).where(eq(ticketsTable.warrantyStatus, "in_warranty"));
        const [outOfWarranty] = await db.select({ count: count() }).from(ticketsTable).where(eq(ticketsTable.warrantyStatus, "out_of_warranty"));
        res.json({
            total: Number(total.count),
            pending: Number(pending.count),
            inProgress: Number(inProgress.count),
            resolved: Number(resolved.count),
            inWarranty: Number(inWarranty.count),
            outOfWarranty: Number(outOfWarranty.count),
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});
// GET /api/tickets
router.get("/tickets", async (_req, res) => {
    try {
        const tickets = await db.select().from(ticketsTable).orderBy(desc(ticketsTable.createdAt));
        res.json(tickets);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});
// GET /api/tickets/export/xlsx
router.get("/tickets/export/xlsx", async (_req, res) => {
    try {
        const tickets = await db.select().from(ticketsTable).orderBy(desc(ticketsTable.createdAt));
        await rebuildTicketsWorkbook(tickets);
        res.download(ticketsWorkbookPath, "somfy_sav_tickets.xlsx");
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});
// POST /api/tickets
router.post("/tickets", async (req, res) => {
    const parsed = CreateTicketSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: "Invalid request", details: parsed.error.issues });
        return;
    }
    try {
        const [ticket] = await db.insert(ticketsTable).values({
            ...parsed.data,
            ticketNumber: generateTicketNumber(),
            status: "pending",
        }).returning();
        try {
            const tickets = await db.select().from(ticketsTable).orderBy(desc(ticketsTable.createdAt));
            await rebuildTicketsWorkbook(tickets);
        }
        catch (syncErr) {
            console.error("Failed to sync Excel export", syncErr);
        }
        res.status(201).json(ticket);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});
// GET /api/tickets/:id
router.get("/tickets/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
        res.status(400).json({ error: "Invalid ID" });
        return;
    }
    try {
        const [ticket] = await db.select().from(ticketsTable).where(eq(ticketsTable.id, id));
        if (!ticket) {
            res.status(404).json({ error: "Not found" });
            return;
        }
        res.json(ticket);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});
// DELETE /api/tickets/:id
router.delete("/tickets/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
        res.status(400).json({ error: "Invalid ID" });
        return;
    }
    try {
        const [deletedTicket] = await db.delete(ticketsTable).where(eq(ticketsTable.id, id)).returning({ id: ticketsTable.id });
        if (!deletedTicket) {
            res.status(404).json({ error: "Not found" });
            return;
        }
        try {
            const tickets = await db.select().from(ticketsTable).orderBy(desc(ticketsTable.createdAt));
            await rebuildTicketsWorkbook(tickets);
        }
        catch (syncErr) {
            console.error("Failed to sync Excel export after delete", syncErr);
        }
        res.status(204).send();
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});
// PUT /api/tickets/:id
router.put("/tickets/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
        res.status(400).json({ error: "Invalid ID" });
        return;
    }
    const parsed = UpdateTicketSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: "Invalid request", details: parsed.error.issues });
        return;
    }
    try {
        const [existingTicket] = await db.select().from(ticketsTable).where(eq(ticketsTable.id, id));
        if (!existingTicket) {
            res.status(404).json({ error: "Not found" });
            return;
        }
        const [updatedTicket] = await db.update(ticketsTable).set(parsed.data).where(eq(ticketsTable.id, id)).returning();
        try {
            const tickets = await db.select().from(ticketsTable).orderBy(desc(ticketsTable.createdAt));
            await rebuildTicketsWorkbook(tickets);
        }
        catch (syncErr) {
            console.error("Failed to sync Excel export after update", syncErr);
        }
        res.json(updatedTicket);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});
export default router;
