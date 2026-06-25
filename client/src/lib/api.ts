// API client — connects to the Express backend on port 3001
const BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error ?? res.statusText);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as T;
}

export interface Ticket {
  id: number;
  ticketNumber: string;
  status: "pending" | "in_progress" | "resolved" | "closed";
  createdAt: string;
  interventionNumber: string | null;
  clientType: "comptoir" | "installateur" | "particulier";
  contactName: string;
  salesRep: string | null;
  phone: string | null;
  email: string | null;
  additionalInfo: string | null;
  productType: "moteur" | "telecommande" | "box_domotique" | "capteur" | "autre";
  designation: string;
  productReference: string;
  serialNumber: string | null;
  quantity: number;
  purchaseDate: string | null;
  faultDescription: string;
  faultCategory: "moteur" | "telecommande" | "alimentation" | "connectivite" | "installation" | "autre";
  warrantyStatus: "in_warranty" | "out_of_warranty" | "unknown";
}

export interface TicketInput {
  interventionNumber?: string;
  clientType: "comptoir" | "installateur" | "particulier";
  contactName: string;
  salesRep?: string;
  phone?: string;
  email?: string;
  additionalInfo?: string;
  productType: "moteur" | "telecommande" | "box_domotique" | "capteur" | "autre";
  designation: string;
  productReference: string;
  serialNumber?: string;
  quantity: number;
  purchaseDate?: string;
  faultDescription: string;
  faultCategory: "moteur" | "telecommande" | "alimentation" | "connectivite" | "installation" | "autre";
  warrantyStatus: "in_warranty" | "out_of_warranty" | "unknown";
}

export interface TicketUpdateInput extends Partial<TicketInput> {
  status?: "pending" | "in_progress" | "resolved" | "closed";
}

export interface TicketStats {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
  inWarranty: number;
  outOfWarranty: number;
}

export const api = {
  listTickets: () => request<Ticket[]>("/tickets"),
  getTicket: (id: number) => request<Ticket>(`/tickets/${id}`),
  createTicket: (data: TicketInput) =>
    request<Ticket>("/tickets", { method: "POST", body: JSON.stringify(data) }),
  updateTicket: (id: number, data: TicketUpdateInput) =>
    request<Ticket>(`/tickets/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteTicket: (id: number) => request<void>(`/tickets/${id}`, { method: "DELETE" }),
  getStats: () => request<TicketStats>("/tickets/stats"),
};
