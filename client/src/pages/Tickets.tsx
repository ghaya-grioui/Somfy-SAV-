import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Download, Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { api, type Ticket, type TicketInput, type TicketUpdateInput } from "@/lib/api";

function statusLabel(s: string) { return { pending:"En attente",in_progress:"En cours",resolved:"Résolu",closed:"Clôturé" }[s] ?? s; }
function productLabel(p: string) { return { moteur:"Moteur",telecommande:"Télécommande",box_domotique:"Box domotique",capteur:"Capteur",autre:"Autre" }[p] ?? p; }
function warrantyLabel(w: string) { return { in_warranty:"Garantie",out_of_warranty:"Hors garantie",unknown:"Inconnu" }[w] ?? w; }

function StatCard({ label, value, accent }: { label: string; value: number|undefined; accent?: boolean }) {
  return (
    <div className={"bg-white rounded-sm border p-6 shadow-sm " + (accent ? "border-[#F9B800] border-l-4" : "border-gray-200")}>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</p>
      {value === undefined ? <Skeleton className="h-9 w-16" /> : <p className="text-4xl font-extrabold text-[#003B5C]">{value}</p>}
    </div>
  );
}

export default function Tickets() {
  const queryClient = useQueryClient();
  const { data: tickets, isLoading } = useQuery({ queryKey: ["tickets"], queryFn: api.listTickets });
  const { data: stats } = useQuery({ queryKey: ["stats"], queryFn: api.getStats });
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [editForm, setEditForm] = useState<Partial<TicketInput & { interventionNumber: string; salesRep: string; phone: string; email: string; additionalInfo: string; serialNumber: string; purchaseDate: string }>>({});

  const deleteTicket = useMutation({
    mutationFn: api.deleteTicket,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["tickets"] }),
        queryClient.invalidateQueries({ queryKey: ["stats"] }),
      ]);
    },
  });

  const updateTicket = useMutation({
    mutationFn: ({ id, data }: { id: number; data: TicketUpdateInput }) => api.updateTicket(id, data),
    onSuccess: async () => {
      setEditingTicket(null);
      setEditForm({});
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["tickets"] }),
        queryClient.invalidateQueries({ queryKey: ["stats"] }),
      ]);
    },
  });

  useEffect(() => {
    if (!editingTicket) {
      return;
    }

    setEditForm({
      interventionNumber: editingTicket.interventionNumber ?? "",
      clientType: editingTicket.clientType,
      contactName: editingTicket.contactName,
      salesRep: editingTicket.salesRep ?? "",
      phone: editingTicket.phone ?? "",
      email: editingTicket.email ?? "",
      additionalInfo: editingTicket.additionalInfo ?? "",
      productType: editingTicket.productType,
      designation: editingTicket.designation,
      productReference: editingTicket.productReference,
      serialNumber: editingTicket.serialNumber ?? "",
      quantity: editingTicket.quantity,
      purchaseDate: editingTicket.purchaseDate ?? "",
      faultDescription: editingTicket.faultDescription,
      faultCategory: editingTicket.faultCategory,
      warrantyStatus: editingTicket.warrantyStatus,
    });
  }, [editingTicket]);

  const handleDelete = (ticketId: number, ticketNumber: string) => {
    const confirmed = window.confirm(`Supprimer le dossier ${ticketNumber} ? Cette action est définitive.`);
    if (!confirmed) {
      return;
    }

    deleteTicket.mutate(ticketId);
  };

  const handleEditSave = () => {
    if (!editingTicket) {
      return;
    }

    updateTicket.mutate({ id: editingTicket.id, data: editForm });
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-[#003B5C] uppercase tracking-tight">Dossiers SAV</h1>
          <p className="text-gray-500 text-sm mt-1">Suivi des demandes de prise en charge</p>
        </div>
        <div className="flex items-center gap-3">
          <Button asChild variant="secondary" className="font-bold rounded-sm shadow-md h-auto py-3 px-6">
            <a href="/api/tickets/export/xlsx">
              <Download className="w-4 h-4 mr-2" />Exporter Excel
            </a>
          </Button>
          <Link href="/"><Button style={{ backgroundColor: "#F9B800", color: "#003B5C" }} className="font-bold rounded-sm shadow-md h-auto py-3 px-6 hover:opacity-90 transition-all"><Plus className="w-4 h-4 mr-2" />Nouvelle demande</Button></Link>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
        <StatCard label="Total" value={stats?.total} accent />
        <StatCard label="En attente" value={stats?.pending} />
        <StatCard label="En cours" value={stats?.inProgress} />
        <StatCard label="Résolus" value={stats?.resolved} />
        <StatCard label="Garantie" value={stats?.inWarranty} />
        <StatCard label="Hors garantie" value={stats?.outOfWarranty} />
      </div>
      <div className="bg-white rounded-sm border border-gray-200 shadow-sm overflow-hidden">
        <div className="border-b border-gray-200 px-6 py-4 bg-[#003B5C]">
          <h2 className="text-sm font-bold text-white uppercase tracking-widest">Liste des dossiers</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-gray-200">
              <tr>
                {["N° Dossier","Date","Contact","Produit","Type client","Garantie","Résolu","Statut","Action"].map(h => (
                  <th key={h} className="px-6 py-3 text-left font-bold text-[#003B5C] uppercase tracking-wide text-xs">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? Array.from({length:4}).map((_,i) => (
                <tr key={i}>{Array.from({length:9}).map((_,j) => <td key={j} className="px-6 py-4"><Skeleton className="h-4 w-full" /></td>)}</tr>
              )) : tickets && tickets.length > 0 ? tickets.map(t => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-[#003B5C] text-xs">{t.ticketNumber}</td>
                  <td className="px-6 py-4 text-gray-500 text-xs whitespace-nowrap">{new Date(t.createdAt).toLocaleDateString("fr-FR")}</td>
                  <td className="px-6 py-4 font-medium text-[#003B5C]">{t.contactName}</td>
                  <td className="px-6 py-4"><div className="font-medium">{t.designation}</div><div className="text-xs text-gray-500">{productLabel(t.productType)}</div></td>
                  <td className="px-6 py-4 capitalize text-gray-500">{t.clientType}</td>
                  <td className="px-6 py-4">
                    <span className={"inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold " + (t.warrantyStatus==="in_warranty" ? "bg-green-100 text-green-800" : t.warrantyStatus==="out_of_warranty" ? "bg-red-100 text-red-800" : "bg-slate-100 text-slate-600")}>{warrantyLabel(t.warrantyStatus)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <label className="inline-flex items-center gap-3 cursor-pointer select-none rounded-md border border-gray-200 bg-white px-3 py-2 shadow-sm hover:border-[#F9B800] hover:bg-amber-50 transition-colors">
                      <input
                        type="checkbox"
                        checked={t.status === "resolved"}
                        disabled={updateTicket.isPending && updateTicket.variables?.id === t.id}
                        onChange={(event) => updateTicket.mutate({ id: t.id, data: { status: event.target.checked ? "resolved" : "pending" } })}
                        style={{ width: 22, height: 22, accentColor: "#F9B800", cursor: "pointer" }}
                      />
                      <span className="text-sm font-bold text-[#003B5C]">Résolu</span>
                    </label>
                  </td>
                  <td className="px-6 py-4"><span className={"inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold " + (t.status==="in_progress" ? "bg-[#003B5C] text-white" : t.status==="pending" ? "bg-yellow-100 text-[#003B5C]" : "bg-gray-100 text-gray-600")}>{statusLabel(t.status)}</span></td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        className="h-8 px-3 bg-[#003B5C] text-white hover:bg-[#002944]"
                        onClick={() => setEditingTicket(t)}
                      >
                        <Pencil className="w-4 h-4 mr-2" />
                        Mise à jour
                      </Button>
                      <Button
                        size="sm"
                        className="h-8 px-3 bg-[#F9B800] text-[#003B5C] hover:bg-[#e0a700]"
                        disabled={deleteTicket.isPending && deleteTicket.variables === t.id}
                        onClick={() => handleDelete(t.id, t.ticketNumber)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Supprimer
                      </Button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={9} className="px-6 py-16 text-center text-gray-500"><p className="font-medium">Aucun dossier SAV</p><p className="text-sm mt-1">Soumettez votre première demande via le formulaire.</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingTicket ? (
        <div className="mt-10 bg-white rounded-sm border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-xl font-extrabold text-[#003B5C] uppercase tracking-tight">Mise à jour du dossier</h3>
              <p className="text-sm text-gray-500">{editingTicket.ticketNumber}</p>
            </div>
            <Button variant="outline" onClick={() => { setEditingTicket(null); setEditForm({}); }}>
              Fermer
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#003B5C] mb-2">Nom du contact</label>
              <Input value={editForm.contactName ?? ""} onChange={(e) => setEditForm((current: any) => ({ ...current, contactName: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#003B5C] mb-2">Numéro d'intervention</label>
              <Input value={editForm.interventionNumber ?? ""} onChange={(e) => setEditForm((current: any) => ({ ...current, interventionNumber: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#003B5C] mb-2">Type client</label>
              <Select value={editForm.clientType ?? "particulier"} onValueChange={(value) => setEditForm((current: any) => ({ ...current, clientType: value }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="comptoir">Comptoir</SelectItem>
                  <SelectItem value="installateur">Installateur</SelectItem>
                  <SelectItem value="particulier">Particulier</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#003B5C] mb-2">Chargé commercial</label>
              <Input value={editForm.salesRep ?? ""} onChange={(e) => setEditForm((current: any) => ({ ...current, salesRep: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#003B5C] mb-2">Téléphone</label>
              <Input value={editForm.phone ?? ""} onChange={(e) => setEditForm((current: any) => ({ ...current, phone: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#003B5C] mb-2">Email</label>
              <Input value={editForm.email ?? ""} onChange={(e) => setEditForm((current: any) => ({ ...current, email: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#003B5C] mb-2">Type de produit</label>
              <Select value={editForm.productType ?? "moteur"} onValueChange={(value) => setEditForm((current: any) => ({ ...current, productType: value }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="moteur">Moteur</SelectItem>
                  <SelectItem value="telecommande">Télécommande</SelectItem>
                  <SelectItem value="box_domotique">Box domotique</SelectItem>
                  <SelectItem value="capteur">Capteur</SelectItem>
                  <SelectItem value="autre">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#003B5C] mb-2">Référence produit</label>
              <Input value={editForm.productReference ?? ""} onChange={(e) => setEditForm((current: any) => ({ ...current, productReference: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#003B5C] mb-2">Désignation</label>
              <Input value={editForm.designation ?? ""} onChange={(e) => setEditForm((current: any) => ({ ...current, designation: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#003B5C] mb-2">Quantité</label>
              <Input type="number" min="1" value={editForm.quantity ?? 1} onChange={(e) => setEditForm((current: any) => ({ ...current, quantity: Number(e.target.value) }))} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#003B5C] mb-2">Catégorie panne</label>
              <Select value={editForm.faultCategory ?? "moteur"} onValueChange={(value) => setEditForm((current: any) => ({ ...current, faultCategory: value }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="moteur">Moteur</SelectItem>
                  <SelectItem value="telecommande">Télécommande</SelectItem>
                  <SelectItem value="alimentation">Alimentation</SelectItem>
                  <SelectItem value="connectivite">Connectivité</SelectItem>
                  <SelectItem value="installation">Installation</SelectItem>
                  <SelectItem value="autre">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#003B5C] mb-2">Garantie</label>
              <Select value={editForm.warrantyStatus ?? "unknown"} onValueChange={(value) => setEditForm((current: any) => ({ ...current, warrantyStatus: value }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_warranty">Dans la garantie</SelectItem>
                  <SelectItem value="out_of_warranty">Hors garantie</SelectItem>
                  <SelectItem value="unknown">Je ne sais pas</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-[#003B5C] mb-2">Description de la panne</label>
              <Textarea value={editForm.faultDescription ?? ""} onChange={(e) => setEditForm((current: any) => ({ ...current, faultDescription: e.target.value }))} />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => { setEditingTicket(null); setEditForm({}); }}>
              Annuler
            </Button>
            <Button
              className="bg-[#003B5C] text-white hover:bg-[#002944]"
              onClick={handleEditSave}
              disabled={updateTicket.isPending}
            >
              Sauvegarder les modifications
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
