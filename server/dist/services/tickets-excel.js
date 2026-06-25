import ExcelJS from "exceljs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
const exportDirectory = path.resolve(process.cwd(), "data");
export const ticketsWorkbookPath = path.join(exportDirectory, "somfy_sav_tickets.xlsx");
const worksheetName = "Tickets";
const columns = [
    { header: "ID", key: "id", width: 8 },
    { header: "N° Dossier", key: "ticketNumber", width: 18 },
    { header: "Date", key: "createdAt", width: 20 },
    { header: "Statut", key: "status", width: 14 },
    { header: "N° Intervention", key: "interventionNumber", width: 18 },
    { header: "Type client", key: "clientType", width: 16 },
    { header: "Nom du contact", key: "contactName", width: 24 },
    { header: "Commercial", key: "salesRep", width: 20 },
    { header: "Téléphone", key: "phone", width: 18 },
    { header: "Email", key: "email", width: 28 },
    { header: "Infos complémentaires", key: "additionalInfo", width: 28 },
    { header: "Type produit", key: "productType", width: 16 },
    { header: "Désignation", key: "designation", width: 24 },
    { header: "Référence produit", key: "productReference", width: 22 },
    { header: "N° série", key: "serialNumber", width: 18 },
    { header: "Quantité", key: "quantity", width: 10 },
    { header: "Date d'achat", key: "purchaseDate", width: 16 },
    { header: "Description panne", key: "faultDescription", width: 34 },
    { header: "Catégorie panne", key: "faultCategory", width: 18 },
    { header: "Garantie", key: "warrantyStatus", width: 16 },
];
function formatDateTime(value) {
    const parsed = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return String(value);
    }
    return parsed.toLocaleString("fr-FR", {
        dateStyle: "short",
        timeStyle: "short",
    });
}
function toText(value) {
    return value ?? "";
}
export async function rebuildTicketsWorkbook(tickets) {
    await mkdir(exportDirectory, { recursive: true });
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(worksheetName);
    sheet.columns = columns.map((column) => ({
        header: column.header,
        key: column.key,
        width: column.width,
    }));
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.autoFilter = {
        from: "A1",
        to: `${String.fromCharCode(64 + columns.length)}1`,
    };
    sheet.getRow(1).font = { bold: true };
    sheet.getRow(1).alignment = { vertical: "middle", horizontal: "center" };
    tickets.forEach((ticket) => {
        sheet.addRow({
            id: ticket.id,
            ticketNumber: ticket.ticketNumber,
            createdAt: formatDateTime(ticket.createdAt),
            status: ticket.status,
            interventionNumber: toText(ticket.interventionNumber),
            clientType: ticket.clientType,
            contactName: ticket.contactName,
            salesRep: toText(ticket.salesRep),
            phone: toText(ticket.phone),
            email: toText(ticket.email),
            additionalInfo: toText(ticket.additionalInfo),
            productType: ticket.productType,
            designation: ticket.designation,
            productReference: ticket.productReference,
            serialNumber: toText(ticket.serialNumber),
            quantity: ticket.quantity,
            purchaseDate: toText(ticket.purchaseDate),
            faultDescription: ticket.faultDescription,
            faultCategory: ticket.faultCategory,
            warrantyStatus: ticket.warrantyStatus,
        });
    });
    await workbook.xlsx.writeFile(ticketsWorkbookPath);
}
