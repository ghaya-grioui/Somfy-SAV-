import { useEffect, useState } from "react";
import { Link } from "wouter";
import { CheckCircle, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Success() {
  const [ticketNumber, setTicketNumber] = useState<string | null>(null);
  useEffect(() => {
    const stored = sessionStorage.getItem("lastTicketNumber");
    if (stored) setTicketNumber(stored);
  }, []);
  return (
    <div className="w-full max-w-2xl mx-auto py-20 px-4 flex flex-col items-center text-center">
      <div className="w-20 h-20 rounded-full bg-[#003B5C] flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="w-10 h-10 text-[#F9B800]" />
      </div>
      <h1 className="text-3xl font-extrabold text-[#003B5C] mb-3 uppercase tracking-tight">Demande enregistrée</h1>
      <p className="text-lg text-gray-500 mb-8">Votre demande SAV a bien été enregistrée</p>
      {ticketNumber && (
        <div className="bg-white border-2 border-[#F9B800] rounded-sm shadow-md px-10 py-8 mb-8 w-full">
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest mb-2">Numéro de dossier</p>
          <p className="text-4xl font-extrabold text-[#003B5C] tracking-wider font-mono">{ticketNumber}</p>
          <div className="mt-4 h-1 w-24 bg-[#F9B800] mx-auto rounded-full" />
        </div>
      )}
      <p className="text-sm text-gray-500 mb-8 max-w-md">Notre équipe SAV va prendre en charge votre demande dans les meilleurs délais. Conservez ce numéro de dossier pour tout suivi ultérieur.</p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href="/"><Button style={{ backgroundColor: "#F9B800", color: "#003B5C" }} className="font-bold px-8 py-5 h-auto rounded-sm shadow-md hover:opacity-90 transition-all">Nouvelle demande SAV</Button></Link>
        <Link href="/tickets"><Button variant="outline" className="border-[#003B5C] text-[#003B5C] font-bold px-8 py-5 h-auto rounded-sm hover:bg-[#003B5C] hover:text-white transition-all"><FileText className="w-4 h-4 mr-2" />Voir les dossiers</Button></Link>
      </div>
    </div>
  );
}
