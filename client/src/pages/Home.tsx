import { useRef, useState } from "react";
import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { FileVideo, FileText, Image as ImageIcon } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  interventionNumber: z.string().optional(),
  clientType: z.enum(["comptoir", "installateur", "particulier"]),
  contactName: z.string().min(2, "Le nom est requis"),
  salesRep: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Email invalide").optional().or(z.literal("")),
  additionalInfo: z.string().optional(),
  productType: z.enum(["moteur", "telecommande", "box_domotique", "capteur", "autre"]),
  designation: z.string().min(2, "La désignation est requise"),
  productReference: z.string().min(2, "La référence est requise"),
  quantity: z.coerce.number().min(1, "Quantité minimum 1"),
  serialNumber: z.string().optional(),
  purchaseDate: z.string().optional(),
  faultDescription: z.string().min(10, "Veuillez décrire le problème (min 10 caractères)"),
  faultCategory: z.enum(["moteur", "telecommande", "alimentation", "connectivite", "installation", "autre"]),
  warrantyStatus: z.enum(["in_warranty", "out_of_warranty", "unknown"]),
});
type FormValues = z.infer<typeof formSchema>;

function SectionHeader({ number, title }: { number: string; title: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
      <div style={{ width: 40, height: 40, borderRadius: 4, background: "#003B5C", color: "white", fontWeight: 700, fontSize: "1.125rem", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "#F9B800" }} />
        {number}
      </div>
      <h3 style={{ margin: 0, fontSize: "1.125rem", fontWeight: 700, color: "#003B5C", textTransform: "uppercase", letterSpacing: "0.05em" }}>{title}</h3>
      <div style={{ flex: 1, height: 1, background: "#e2e8f0" }} />
    </div>
  );
}

function UploadBox({
  icon: Icon,
  label,
  onClick,
  fileName,
}: {
  icon: any;
  label: string;
  onClick: () => void;
  fileName?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ border: "2px dashed #cbd5e1", borderRadius: 6, padding: "1.5rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem", textAlign: "center", cursor: "pointer", background: "white", width: "100%" }}
    >
      <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b" }}>
        <Icon size={24} />
      </div>
      <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "#003B5C" }}>{label}</span>
      <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{fileName ?? "Appuyez pour prendre une photo"}</span>
    </button>
  );
}

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const invoiceInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const [photoName, setPhotoName] = useState<string>();
  const [invoiceName, setInvoiceName] = useState<string>();
  const [videoName, setVideoName] = useState<string>();
  const createTicket = useMutation({
    mutationFn: api.createTicket,
    onSuccess: (ticket) => { sessionStorage.setItem("lastTicketNumber", ticket.ticketNumber); setLocation("/success"); },
    onError: () => toast({ title: "Erreur", description: "Une erreur est survenue lors de l'envoi.", variant: "destructive" }),
  });
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { clientType: "particulier", contactName: "", interventionNumber: "", salesRep: "", phone: "", email: "", additionalInfo: "", productType: "moteur", designation: "", productReference: "", quantity: 1, serialNumber: "", purchaseDate: "", faultDescription: "", faultCategory: "moteur", warrantyStatus: "unknown" },
  });
  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "3rem 1rem" }}>
      <div style={{ background: "white", boxShadow: "0 20px 60px rgba(0,0,0,0.12)", borderRadius: 4, border: "1px solid #e2e8f0", overflow: "hidden" }}>
        <div style={{ borderBottom: "4px solid #F9B800", background: "#003B5C", padding: "2rem", textAlign: "center", color: "white" }}>
          <h1 style={{ margin: "0 0 0.5rem", fontSize: "1.875rem", fontWeight: 900, textTransform: "uppercase", letterSpacing: "-0.01em" }}>Fiche de prise en charge SAV</h1>
          <p style={{ margin: 0, color: "#cbd5e1", fontWeight: 500 }}>Demande de retour produit</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((d) => createTicket.mutate(d))} style={{ padding: "2.5rem 3rem" }}>
            <div style={{ marginBottom: "3rem" }}>
              <SectionHeader number="01" title="Informations générales" />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: "0.875rem", fontWeight: 700, color: "#003B5C" }}>Date de la demande</label>
                  <Input value={format(new Date(), "dd/MM/yyyy")} disabled style={{ background: "#f8fafc" }} />
                </div>
                <FormField control={form.control} name="interventionNumber" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700 }}>Numéro d'intervention</FormLabel><FormControl><Input placeholder="Ex: INT-2023..." {...field} /></FormControl><FormMessage /></FormItem>)} />
                <div style={{ gridColumn: "1 / -1" }}>
                  <FormField control={form.control} name="clientType" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700, display: "block", marginBottom: 12 }}>Type de client</FormLabel><FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} style={{ display: "flex", gap: "2rem" }}><FormItem style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}><FormControl><RadioGroupItem value="comptoir" /></FormControl><FormLabel style={{ margin: 0, cursor: "pointer" }}>Comptoir</FormLabel></FormItem><FormItem style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}><FormControl><RadioGroupItem value="installateur" /></FormControl><FormLabel style={{ margin: 0, cursor: "pointer" }}>Installateur</FormLabel></FormItem><FormItem style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}><FormControl><RadioGroupItem value="particulier" /></FormControl><FormLabel style={{ margin: 0, cursor: "pointer" }}>Particulier</FormLabel></FormItem></RadioGroup></FormControl><FormMessage /></FormItem>)} />
                </div>
                <FormField control={form.control} name="contactName" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700 }}>Nom du contact *</FormLabel><FormControl><Input placeholder="Jean Dupont" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="salesRep" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700 }}>Chargé commercial</FormLabel><FormControl><Input placeholder="Nom du commercial" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="phone" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700 }}>Téléphone</FormLabel><FormControl><Input type="tel" placeholder="06 12 34 56 78" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="email" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700 }}>Email</FormLabel><FormControl><Input type="email" placeholder="contact@exemple.com" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <div style={{ gridColumn: "1 / -1" }}>
                  <FormField control={form.control} name="additionalInfo" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700 }}>Informations supplémentaires</FormLabel><FormControl><Textarea placeholder="Précisions..." {...field} /></FormControl><FormMessage /></FormItem>)} />
                </div>
              </div>
            </div>

            <div style={{ marginBottom: "3rem" }}>
              <SectionHeader number="02" title="Produit" />
              <div style={{ border: "1px solid #e2e8f0", background: "#f8fafc", padding: "1.5rem", borderRadius: 4, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" }}>
                <FormField control={form.control} name="productType" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700 }}>Type de produit *</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger style={{ background: "white" }}><SelectValue placeholder="Sélectionnez" /></SelectTrigger></FormControl><SelectContent><SelectItem value="moteur">Moteur</SelectItem><SelectItem value="telecommande">Télécommande</SelectItem><SelectItem value="box_domotique">Box domotique</SelectItem><SelectItem value="capteur">Capteur</SelectItem><SelectItem value="autre">Autre</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="designation" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700 }}>Désignation *</FormLabel><FormControl><Input style={{ background: "white" }} placeholder="Nom du produit" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="productReference" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700 }}>Référence produit *</FormLabel><FormControl><Input style={{ background: "white" }} placeholder="Ex: 1240321" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="quantity" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700 }}>Quantité *</FormLabel><FormControl><Input style={{ background: "white" }} type="number" min="1" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="serialNumber" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700 }}>Numéro de série</FormLabel><FormControl><Input style={{ background: "white" }} placeholder="S/N" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="purchaseDate" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700 }}>Date d'achat</FormLabel><FormControl><Input style={{ background: "white" }} type="date" {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
            </div>

            <div style={{ marginBottom: "3rem" }}>
              <SectionHeader number="03" title="Description de la panne" />
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <FormField control={form.control} name="faultCategory" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700 }}>Catégorie panne *</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger style={{ maxWidth: 400 }}><SelectValue placeholder="Sélectionnez une catégorie" /></SelectTrigger></FormControl><SelectContent><SelectItem value="moteur">Problème moteur</SelectItem><SelectItem value="telecommande">Problème télécommande</SelectItem><SelectItem value="alimentation">Problème d'alimentation</SelectItem><SelectItem value="connectivite">Problème de connectivité</SelectItem><SelectItem value="installation">Problème d'installation</SelectItem><SelectItem value="autre">Autre problème</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="faultDescription" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700 }}>Description détaillée *</FormLabel><FormControl><Textarea placeholder="Décrivez le problème rencontré avec le maximum de détails..." style={{ minHeight: 120, resize: "vertical", fontSize: "1rem" }} {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
            </div>

            <div style={{ marginBottom: "3rem" }}>
              <SectionHeader number="04" title="Pièces jointes" />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1.5rem" }}>
                <input ref={photoInputRef} type="file" accept="image/*" capture="environment" hidden onChange={(event) => setPhotoName(event.target.files?.[0]?.name)} />
                <input ref={invoiceInputRef} type="file" accept="image/*" capture="environment" hidden onChange={(event) => setInvoiceName(event.target.files?.[0]?.name)} />
                <input ref={videoInputRef} type="file" accept="video/*" hidden onChange={(event) => setVideoName(event.target.files?.[0]?.name)} />
                <UploadBox icon={ImageIcon} label="Photo du produit" onClick={() => photoInputRef.current?.click()} fileName={photoName} />
                <UploadBox icon={FileText} label="Facture d'achat" onClick={() => invoiceInputRef.current?.click()} fileName={invoiceName} />
                <UploadBox icon={FileVideo} label="Vidéo de la panne" onClick={() => videoInputRef.current?.click()} fileName={videoName} />
              </div>
            </div>

            <div style={{ marginBottom: "3rem" }}>
              <SectionHeader number="05" title="Garantie" />
              <FormField control={form.control} name="warrantyStatus" render={({ field }) => (<FormItem><FormLabel style={{ color: "#003B5C", fontWeight: 700, fontSize: "1rem" }}>Situation garantie *</FormLabel><FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} style={{ display: "flex", gap: "2rem", background: "#f8fafc", padding: "1.5rem", borderRadius: 4, border: "1px solid #e2e8f0", marginTop: 8 }}><FormItem style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}><FormControl><RadioGroupItem value="in_warranty" /></FormControl><FormLabel style={{ margin: 0, fontWeight: 600, fontSize: "1rem", cursor: "pointer" }}>Dans la garantie</FormLabel></FormItem><FormItem style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}><FormControl><RadioGroupItem value="out_of_warranty" /></FormControl><FormLabel style={{ margin: 0, fontWeight: 600, fontSize: "1rem", cursor: "pointer" }}>Hors garantie</FormLabel></FormItem><FormItem style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}><FormControl><RadioGroupItem value="unknown" /></FormControl><FormLabel style={{ margin: 0, fontWeight: 600, fontSize: "1rem", cursor: "pointer" }}>Je ne sais pas</FormLabel></FormItem></RadioGroup></FormControl><FormMessage /></FormItem>)} />
            </div>

            <div style={{ paddingTop: "2rem", borderTop: "1px solid #e2e8f0", display: "flex", justifyContent: "flex-end" }}>
              <button type="submit" disabled={createTicket.isPending} style={{ background: "#F9B800", color: "#003B5C", fontWeight: 700, fontSize: "1.125rem", padding: "0.875rem 2.5rem", border: "none", borderRadius: 4, cursor: "pointer", boxShadow: "0 4px 12px rgba(249,184,0,0.3)", transition: "all 0.2s", opacity: createTicket.isPending ? 0.7 : 1 }}>
                {createTicket.isPending ? "Envoi en cours..." : "Envoyer la demande SAV"}
              </button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
