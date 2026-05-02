"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";

export default function CompanyDetailPage({ params }: { params: any }) {
  const resolvedParams: any = React.use(params);
  const id = resolvedParams.id;

  const [company, setCompany] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchCompanyDetails = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        const response = await fetch(`http://127.0.0.1:8000/api/companies/${id}`, {
          method: "GET",
          headers: {
            "Accept": "application/json",
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
          }
        });

        if (response.ok) {
          const data = await response.json();
          setCompany(data);
        } else {
          setError("Entreprise non trouvée.");
        }
      } catch (err) {
        setError("Erreur de connexion au serveur.");
      } finally {
        setLoading(false);
      }
    };
    fetchCompanyDetails();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#020617]">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  const themeClass = isDarkMode ? "bg-[#020617] text-slate-200" : "bg-slate-50 text-slate-900";
  const cardClass = isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200 shadow-xl";

  return (
    <div className={`min-h-screen p-6 md:p-12 transition-all ${themeClass}`}>
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <Link href="/admin/companies" className="text-xs font-black opacity-50 hover:opacity-100 tracking-widest transition-all">
            ← BACK TO LIST
          </Link>
          <button onClick={() => setIsDarkMode(!isDarkMode)} className="px-4 py-2 bg-blue-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-tighter shadow-lg">
             {isDarkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>
        </div>

        {/* Company Card */}
        <div className={`rounded-[3rem] border p-10 md:p-16 ${cardClass} backdrop-blur-md`}>
          <div className="flex flex-col lg:flex-row gap-16 items-center lg:items-start">
            
            {/* Company Logo Placeholder */}
            <div className="relative group">
              <div className="w-44 h-44 rounded-[2.5rem] bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white text-7xl font-black shadow-2xl transition-transform group-hover:scale-105">
                {company?.name?.charAt(0) || "C"}
              </div>
              <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-blue-500 border-[6px] border-[#020617] rounded-2xl flex items-center justify-center text-white font-bold text-xs">
                HQ
              </div>
            </div>

            <div className="flex-1 w-full">
              <div className="text-center lg:text-left mb-12">
                <h1 className="text-5xl md:text-6xl font-black tracking-tighter mb-4">
                  {company?.name || "Nom de l'entreprise"}
                </h1>
                <div className="flex flex-wrap justify-center lg:justify-start gap-3">
                  <span className="px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
                    {company?.industry || "Tech & SaaS"}
                  </span>
                  <span className="px-4 py-1.5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-black uppercase tracking-widest border border-slate-700">
                    {company?.size || "10-50 Employees"}
                  </span>
                </div>
              </div>

              {/* Company Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-10 border-t border-slate-800/50">
                <DetailBox label="Website URL" value={company?.website || "www.company.com"} isLink />
                <DetailBox label="Business Email" value={company?.email || "contact@company.com"} />
                <DetailBox label="Tax ID / Matricule" value={company?.tax_id || "1234567/A"} />
                <DetailBox label="Location" value={company?.address || "Tunis, Tunisia"} />
              </div>
            </div>
          </div>

          {/* About Section */}
          <div className="mt-16 p-10 rounded-[2.5rem] bg-black/20 border border-slate-800/40">
            <h4 className="text-[10px] font-black opacity-30 tracking-[0.4em] uppercase mb-6">About the Company</h4>
            <p className="opacity-70 text-lg leading-relaxed font-medium italic">
              {company?.description || "No description available for this organization."}
            </p>
          </div>
        </div>

        <div className="text-center mt-12 opacity-20 text-[10px] font-bold tracking-[0.8em]">
           ORGANIZATION_ID: {id}
        </div>
      </div>
    </div>
  );
}

function DetailBox({ label, value, isLink = false }: any) {
  return (
    <div className="space-y-2 group">
      <span className="text-[9px] font-black opacity-30 tracking-widest uppercase group-hover:text-blue-500 transition-colors">
        {label}
      </span>
      {isLink ? (
        <a href={`https://${value}`} target="_blank" className="block text-xl font-bold text-blue-500 hover:underline">
          {value}
        </a>
      ) : (
        <p className="text-xl font-bold">{value}</p>
      )}
    </div>
  );
}