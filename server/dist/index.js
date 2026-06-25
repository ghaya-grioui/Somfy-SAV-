import "dotenv/config";
import express from "express";
import cors from "cors";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { desc } from "drizzle-orm";
import ticketsRouter from "./routes/tickets.js";
import { ticketsTable } from "./schema.js";
import { rebuildTicketsWorkbook } from "./services/tickets-excel.js";
const app = express();
const PORT = process.env.PORT || 3001;
if (!process.env.DATABASE_URL) {
    console.error("ERROR: DATABASE_URL environment variable is required.");
    console.error("Create a .env file in the server/ directory with:");
    console.error("DATABASE_URL=postgresql://user:password@localhost:5432/somfy_sav");
    process.exit(1);
}
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool);
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
app.use("/api", ticketsRouter);
app.get("/api/healthz", (_req, res) => {
    res.json({ status: "ok" });
});
app.listen(PORT, () => {
    console.log(`SOMFY SAV API server running on http://localhost:${PORT}`);
});
void (async () => {
    try {
        const tickets = await db.select().from(ticketsTable).orderBy(desc(ticketsTable.createdAt));
        await rebuildTicketsWorkbook(tickets);
        console.log("Excel export synchronized at startup.");
    }
    catch (err) {
        console.error("Failed to initialize Excel export", err);
    }
})();
