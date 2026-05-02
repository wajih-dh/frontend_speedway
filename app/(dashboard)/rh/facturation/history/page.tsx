"use client";
import React, { useState, useEffect } from "react";
import { 
  Search, Filter, Eye, Download, ChevronLeft, ChevronRight
} from "lucide-react";

interface Invoice {
  _id: string;
  invoice_number: string;
  client_name: string;
  created_at: string;
  total_ttc: number;
  status: string;
  pdf_url?: string;
}

export default function InvoiceHistory() {
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const itemsPerPage = 5;

  useEffect(() => { setMounted(true); }, []);

  // Fetch invoices from backend API
  useEffect(() => {
    const fetchInvoices = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("/api/history");
        if (!response.ok) {
          throw new Error("Failed to fetch invoices");
        }
        const data = await response.json();
        setInvoices(data);
      } catch (err) {
        console.error("Error fetching invoices:", err);
        setError("Erreur lors du chargement des factures");
      } finally {
        setLoading(false);
      }
    };
    fetchInvoices();
  }, []);

  // Filtrage des factures selon la recherche
  const filteredInvoices = invoices.filter(inv => 
    inv.client_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    inv.invoice_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calcul de la pagination
  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentInvoices = filteredInvoices.slice(indexOfFirstItem, indexOfLastItem);

  // Format date
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
  };

  // Format amount
  const formatAmount = (amount: number) => {
    return amount.toLocaleString("fr-FR", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  };

  // Get full URL for PDF (handles both /static and full URLs)
const getFullPdfUrl = (pdfUrl: string | undefined) => {
    if (!pdfUrl) return null;
    if (pdfUrl.startsWith("http")) return pdfUrl;
    // Convert /static/uploads/invoices/... to /static/uploads/invoices/... (next.js rewrite)
    return pdfUrl;
  };

  // Handle PDF view - opens in new tab
  const handleView = (invoiceId: string, pdfUrl: string | undefined) => {
    if (!pdfUrl) {
      alert("PDF non disponible pour cette facture");
      return;
    }
    // Use the new API endpoint for viewing
    const url = `/api/history/${invoiceId}/download`;
    window.open(url, "_blank");
  };

  // Handle PDF download - uses API endpoint with proper CORS headers
  const handleDownload = async (invoiceId: string, invoiceNum: string) => {
    try {
      const response = await fetch(`/api/history/${invoiceId}/download`);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to download PDF");
      }
      
      const blob = await response.blob();
      
      // Create download link with proper filename
      const filename = `${invoiceNum}.pdf`;
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = filename;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl);
        document.body.removeChild(link);
      }, 100);
    } catch (err) {
      console.error("Download error:", err);
      alert("Erreur lors du téléchargement du PDF");
    }
  };

  if (!mounted) return null;

  return (
    <div className="p-6 space-y-6 bg-gray-50 dark:bg-black min-h-screen transition-colors duration-300">
      
      {/* Header */}
      <div className="flex justify-between items-center bg-white dark:bg-black p-6 rounded-[2rem] shadow-sm border border-slate-100 dark:border-white/5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Historique des Factures</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-1">Consulter et gérer vos anciennes factures</p>
        </div>
        <div className="bg-[#ff5722]/10 text-[#ff5722] dark:text-[#ff5722] px-4 py-2 rounded-xl text-xs font-black uppercase">
          Total: {invoices.length} Factures
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white dark:bg-black p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-white/5">
        
        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-100 dark:border-white/5">
          <div className="relative flex-1 max-w-md">
            <div className="relative flex items-center bg-slate-50 dark:bg-[#111] px-4 py-3 rounded-xl border border-transparent focus-within:border-[#ff5722] focus-within:shadow-[0_0_20px_rgba(255,87,34,0.2)] transition-all duration-300">
              <Search size={16} className="text-slate-400 group-focus-within:text-[#ff5722]" />
              <input 
                type="text" 
                placeholder="Rechercher par client ou N° facture..." 
                value={searchTerm}
                onChange={(e) => {setSearchTerm(e.target.value); setCurrentPage(1);}}
                className="flex-1 ml-3 bg-transparent text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>
          </div>
          <button className="flex items-center gap-2 text-[#ff5722] font-black text-[10px] uppercase tracking-widest hover:text-[#ff5722]/70 transition-all">
            <Filter size={14} /> Filtrer par statut
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ff5722]"></div>
            </div>
          ) : error ? (
            <div className="text-center py-10 text-red-500 text-sm">{error}</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest border-b border-slate-50 dark:border-white/5">
                  <th className="pb-4 text-left">N° Facture</th>
                  <th className="pb-4 text-left">Client</th>
                  <th className="pb-4 text-left">Date</th>
                  <th className="pb-4 text-left">Montant TTC</th>
                  <th className="pb-4 text-left">Statut</th>
                  <th className="pb-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-white/5">
                {currentInvoices.length > 0 ? currentInvoices.map((inv) => (
                  <tr key={inv._id} className="group">
                    <td className="py-4 font-black text-[#ff5722] text-xs">{inv.invoice_number}</td>
                    <td className="py-4 font-bold text-slate-700 dark:text-slate-300 text-sm">{inv.client_name}</td>
                    <td className="py-4 text-xs text-slate-400 dark:text-slate-500 font-bold uppercase">{formatDate(inv.created_at)}</td>
                    <td className="py-4 font-black text-slate-900 dark:text-white text-sm">{formatAmount(inv.total_ttc)} DT</td>
                    <td className="py-4">
                      <InvoiceStatus status={inv.status} />
                    </td>
<td className="py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          className="p-2 text-slate-400 dark:text-slate-500 hover:text-[#ff5722] hover:bg-[#ff5722]/10 rounded-lg transition-all" 
                          title="Voir"
                          onClick={() => handleView(inv._id, inv.pdf_url)}
                        >
                          <Eye size={16}/>
                        </button>
                        <button 
                          className="p-2 text-slate-400 dark:text-slate-500 hover:text-[#ff5722] hover:bg-[#ff5722]/10 rounded-lg transition-all" 
                          title="Télécharger"
                          onClick={() => handleDownload(inv._id, inv.invoice_number)}
                        >
                          <Download size={16}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400 dark:text-slate-500 text-xs italic font-medium">
                      {searchTerm ? `Aucune facture trouvée pour "${searchTerm}"` : "Aucune facture disponible"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        {filteredInvoices.length > 0 && (
          <div className="flex items-center justify-between mt-6 pt-6 border-t border-slate-100 dark:border-white/5">
            <span className="text-[10px] font-black text-[#ff5722] uppercase tracking-widest">
              Page {currentPage} sur {totalPages || 1}
            </span>
            <div className="flex gap-2">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-xl border border-slate-200 dark:border-white/10 text-[#ff5722] hover:bg-[#ff5722]/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft size={18}/>
              </button>
              <button 
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-2 rounded-xl border border-slate-200 dark:border-white/10 text-[#ff5722] hover:bg-[#ff5722]/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                <ChevronRight size={18}/>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const InvoiceStatus = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    "paid": "bg-green-500/10 text-green-600 dark:text-green-400 border-green-200/50 dark:border-green-500/20",
    "pending": "bg-[#ff5722]/10 text-[#ff5722] dark:text-[#ff5722] border-[#ff5722]/20 dark:border-[#ff5722]/20",
    "cancelled": "bg-red-500/10 text-red-600 dark:text-red-400 border-red-200/50 dark:border-red-500/20",
  };
  
  const statusLabels: Record<string, string> = {
    "paid": "Payée",
    "pending": "En attente",
    "cancelled": "Annulée",
  };
  
  return (
    <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-tight border ${styles[status] || styles.pending}`}>
      {statusLabels[status] || status}
    </span>
  );
};
