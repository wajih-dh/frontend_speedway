"use client";
import React, { useState, useEffect } from "react";
import { Plus, Trash2, Save, Send, FileText, User, Hash, Building, Mail, Loader2, CheckCircle } from "lucide-react";

interface Company {
  id: string;
  name: string;
  logo_url: string;
  matricule_fiscale: string;
  address: string;
}

interface InvoiceItem {
  description: string;
  quantity: number;
  price_unit: number;
}

interface InvoiceCreate {
  company_id: string;
  client_name: string;
  client_email?: string;
  tva_rate: number;
  articles: InvoiceItem[];
}

export default function InvoiceBuilder() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [items, setItems] = useState<InvoiceItem[]>([
    { description: "", quantity: 1, price_unit: 0 }
  ]);
  const [tvaRate, setTvaRate] = useState(19.0);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [generatedPdfUrl, setGeneratedPdfUrl] = useState<string | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState("");

  // Fetch companies
  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const res = await fetch("/api/companies", {
        credentials: "include",
      });
      if (!res.ok) return;
      const data = await res.json();
      setCompanies(data.companies || []);
    } catch (error) {
      console.error("Error fetching companies", error);
    }
  };

  // Calculations
  const subtotal = items.reduce((acc, item) => acc + (item.quantity * item.price_unit), 0);
  const tvaAmount = subtotal * (tvaRate / 100);
  const timbreFiscal = 1.000;
  const totalTTC = subtotal + tvaAmount + timbreFiscal;

  const addItem = () => {
    setItems([...items, { description: "", quantity: 1, price_unit: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: Number(value) || (field === 'description' ? value : 0) };
    setItems(newItems);
  };

  // Handle PDF download - saves to disk
  const handleDownloadPdf = async (pdfUrl: string) => {
    try {
      const fullUrl = pdfUrl.startsWith("http") ? pdfUrl : `http://localhost:8000${pdfUrl}`;
      
      const response = await fetch(fullUrl);
      if (!response.ok) {
        throw new Error("Failed to fetch PDF");
      }
      
      const blob = await response.blob();
      const filename = pdfUrl.split("/").pop() || "invoice.pdf";
      
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = filename;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      
      setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl);
        document.body.removeChild(link);
      }, 100);
    } catch (err) {
      console.error("Download error:", err);
      alert("Erreur lors du téléchargement du PDF");
    }
  };

  const handleSave = async () => {
    if (!selectedCompanyId || !clientName || !clientEmail || items.some(item => !item.description)) {
      alert("Please fill all required fields including client email");
      return;
    }

    setIsLoading(true);
    const payload: InvoiceCreate = {
      company_id: selectedCompanyId,
      client_name: clientName,
      client_email: clientEmail || undefined,
      tva_rate: tvaRate,
      articles: items
    };

    try {
      const res = await fetch("/api/invoices/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      
      if (data.status === "success") {
        // Auto-download PDF to user's disk
        if (data.pdf_url) {
          await handleDownloadPdf(data.pdf_url);
        }
        
        // Show success
        setSuccessMessage(`Facture ${data.invoice_number} créée et envoyées à ${clientEmail}!`);
        setShowSuccess(true);
        setInvoiceNumber(data.invoice_number);
        
        // Reset form after short delay
        setTimeout(() => {
          setClientName("");
          setClientEmail("");
          setSelectedCompanyId("");
          setItems([{ description: "", quantity: 1, price_unit: 0 }]);
          setShowSuccess(false);
        }, 5000);
      } else {
        const errorMsg = data.message || data.detail || 'Erreur serveur';
        alert("Erreur serveur: " + errorMsg);
      }
    } catch (error) {
      console.error("Save error", error);
      alert("Erreur réseau");
    } finally {
      setIsLoading(false);
    }
  };

  const SuccessToast = () => (
    showSuccess && (
      <div className="fixed top-4 right-4 bg-green-500 text-white p-6 rounded-2xl shadow-2xl z-50 animate-in slide-in-from-top duration-300 max-w-sm">
        <div className="flex items-center gap-3">
          <CheckCircle size={24} />
          <div>
            <h3 className="font-bold text-lg">Succès!</h3>
            <p className="text-sm">{successMessage}</p>
          </div>
        </div>
      </div>
    )
  );

  return (
    <div className="p-6 space-y-6 bg-gray-50 dark:bg-black min-h-screen transition-colors duration-300">
      <SuccessToast />
      
      {/* Header */}
      <div className="flex justify-between items-center bg-white dark:bg-black p-6 rounded-[2rem] shadow-sm border border-slate-100 dark:border-white/5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Créer une Facture</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-1">Créer une nouvelle facture professionnelle</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleSave} 
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-3 bg-slate-100 dark:bg-[#111] text-slate-600 dark:text-slate-300 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save size={14} />} {isLoading ? "Enregistrement..." : "Enregistrer"}
          </button>
<button 
            onClick={handleSave}
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-3 bg-[#ff5722] text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-[#ff5722]/20 hover:bg-[#ff5722]/90 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send size={14} />} {isLoading ? "Envoi..." : "Envoyer"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Articles Table */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-black p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-white/5">
            <h2 className="text-sm font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest mb-6 flex items-center gap-2">
              <FileText size={16} className="text-[#ff5722]" /> Détails des Articles
            </h2>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest border-b border-slate-50 dark:border-white/5">
                    <th className="pb-4 text-left">Description</th>
                    <th className="pb-4 text-center w-24">Quantité</th>
                    <th className="pb-4 text-center w-32">Prix Unit. (DT)</th>
                    <th className="pb-4 text-right w-32">Total</th>
                    <th className="pb-4 w-12"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-white/5">
                  {items.map((item, index) => (
                    <tr key={index} className="group">
                      <td className="py-4 pr-2">
                        <input 
                          type="text" 
                          placeholder="Nom du service ou produit"
                          className="w-full bg-slate-50 dark:bg-[#111] border border-transparent focus:border-[#ff5722] focus:ring-2 focus:ring-[#ff5722]/20 rounded-xl p-3 text-sm outline-none text-slate-900 dark:text-slate-200"
                          value={item.description}
                          onChange={(e) => updateItem(index, "description", e.target.value)}
                        />
                      </td>
                      <td className="py-4 px-2">
                        <input 
                          type="number" 
                          className="w-full bg-slate-50 dark:bg-[#111] border border-transparent focus:border-[#ff5722] focus:ring-2 focus:ring-[#ff5722]/20 rounded-xl p-3 text-sm text-center outline-none text-slate-900 dark:text-slate-200"
                          value={item.quantity}
                          onChange={(e) => updateItem(index, "quantity", e.target.value)}
                          min="0"
                        />
                      </td>
                      <td className="py-4 px-2">
                        <input 
                          type="number" 
                          className="w-full bg-slate-50 dark:bg-[#111] border border-transparent focus:border-[#ff5722] focus:ring-2 focus:ring-[#ff5722]/20 rounded-xl p-3 text-sm text-center font-bold outline-none text-slate-900 dark:text-slate-200"
                          value={item.price_unit}
                          onChange={(e) => updateItem(index, "price_unit", e.target.value)}
                          min="0"
                          step="0.001"
                        />
                      </td>
                      <td className="py-4 text-right font-black text-slate-900 dark:text-slate-200 text-sm">
                        {(item.quantity * item.price_unit).toFixed(3)}
                      </td>
                      <td className="py-4 text-right">
                        <button 
                          onClick={() => removeItem(index)} 
                          className="text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-colors p-2 disabled:opacity-0 group-hover:scale-110"
                          disabled={items.length === 1}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button 
              onClick={addItem}
              className="mt-6 flex items-center gap-2 text-[#ff5722] font-black text-[10px] uppercase tracking-widest hover:gap-3 hover:text-[#ff5722]/70 transition-all w-full py-3 border border-[#ff5722]/20 hover:border-[#ff5722]/40 rounded-xl bg-[#ff5722]/5"
            >
              <Plus size={16} /> Ajouter un article
            </button>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {/* Client info */}
          <div className="bg-white dark:bg-black p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-white/5">
            <h2 className="text-sm font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest mb-6 flex items-center gap-2">
              <User size={16} className="text-[#ff5722]" /> Informations Client
            </h2>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Entreprise</label>
                <select 
                  value={selectedCompanyId} 
                  onChange={(e) => setSelectedCompanyId(e.target.value)} 
                  className="w-full bg-slate-50 dark:bg-[#111] border border-transparent focus:border-[#ff5722] focus:ring-2 focus:ring-[#ff5722]/20 rounded-xl p-3 text-sm font-medium outline-none text-slate-900 dark:text-slate-200 appearance-none"
                >
                  <option value="">Choisir une société</option>
                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 block">Nom Client</label>
                <input 
                  type="text" 
                  placeholder="Nom du Client" 
                  className="w-full bg-slate-50 dark:bg-[#111] border border-transparent focus:border-[#ff5722] focus:ring-2 focus:ring-[#ff5722]/20 rounded-xl p-3 text-sm font-bold outline-none text-slate-900 dark:text-slate-200" 
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                />
              </div>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none" />
                <input 
                  type="email" 
                  placeholder="Email Client (optionnel)" 
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-[#ff5722] focus:ring-2 focus:ring-[#ff5722]/20 rounded-xl text-sm outline-none text-slate-900 dark:text-slate-200" 
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                />
              </div>
              <div className="relative">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 block">TVA Rate</label>
                <input 
                  type="number" 
                  placeholder="19.0" 
                  className="w-full pr-4 py-3 bg-slate-50 dark:bg-[#111] border border-transparent focus:border-[#ff5722] focus:ring-2 focus:ring-[#ff5722]/20 rounded-xl text-sm text-right font-bold outline-none text-slate-900 dark:text-slate-200" 
                  value={tvaRate}
                  onChange={(e) => setTvaRate(Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          {/* Totals */}
          <div className="bg-[#ff5722] p-8 rounded-[2.5rem] shadow-xl shadow-[#ff5722]/20 text-white">
            <h2 className="text-[10px] font-black uppercase opacity-60 tracking-widest mb-6 text-center">Résumé du Paiement</h2>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span>Sous-total</span>
                <span className="font-bold">{subtotal.toFixed(3)} DT</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>TVA ({tvaRate}%)</span>
                <span className="font-bold">{tvaAmount.toFixed(3)} DT</span>
              </div>
              <div className="flex justify-between text-xs opacity-75 pt-2 border-t border-white/20">
                <span>Timbre Fiscal</span>
                <span>1.000 DT</span>
              </div>
              <div className="pt-4 border-t border-white/10 flex justify-between items-end">
                <span className="text-[10px] font-black uppercase tracking-widest">TOTAL TTC</span>
                <span className="text-3xl font-black">{totalTTC.toFixed(3)} <span className="text-sm font-normal">DT</span></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
