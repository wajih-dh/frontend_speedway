"use client";
import React, { useState, useEffect } from "react";
import { 
  Edit3, Mail, MapPin, Globe, 
  ShieldCheck, Loader2, User,
  X as CloseIcon,
  Link as SocialLink, 
  ExternalLink,
  Camera
} from "lucide-react";

export default function UserProfilePage() {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [updateError, setUpdateError] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchProfile = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/users/me", {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      });
      const data = await res.json();
      setUser(data);
      setFormData(data);
    } catch (err) {
      // Silently ignore network errors when backend is offline
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    setMounted(true);
    fetchProfile(); 
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Image trop grande ! Max 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, avatar_url: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    setUpdateError("");
    try {
      const res = await fetch("http://localhost:8000/api/users/update-me", {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}` 
        },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setIsEditModalOpen(false);
        fetchProfile();
      } else {
        const errData = await res.json().catch(() => ({}));
        setUpdateError(errData.detail || `Erreur ${res.status}: Mise à jour échouée`);
      }
    } catch (err: any) {
      console.error("Update failed:", err);
      setUpdateError("Serveur inaccessible. Vérifiez que le backend est démarré sur http://localhost:8000");
    } finally {
      setUpdating(false);
    }
  };

  if (!mounted) return null;
  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-orange-500" size={40} /></div>;
  if (!user) return <div className="text-center py-20 text-white font-bold tracking-widest uppercase">Session Expired</div>;

  return (
    <div className="p-6 space-y-6 bg-[var(--background)] min-h-screen transition-colors duration-300 text-[var(--foreground)]">
      
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight uppercase flex items-center gap-3">
            <User className="text-orange-500" size={28} />
            Mon Profil
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium ml-10">Gérez vos informations personnelles</p>
        </div>
        <button 
          onClick={() => { setFormData(user); setIsEditModalOpen(true); }}
          className="bg-orange-600 text-white px-6 py-3 rounded-2xl font-black text-xs flex items-center gap-2 shadow-lg shadow-orange-500/20 hover:scale-105 active:scale-95 transition-all"
        >
          <Edit3 size={18} strokeWidth={3} />
          <span>MODIFIER LE PROFIL</span>
        </button>
      </div>

      {/* --- TOP HEADER CARD --- */}
      <div className="relative overflow-hidden bg-[var(--card)] rounded-[2.5rem] border border-neutral-200 dark:border-slate-800 shadow-sm p-8 flex flex-col md:flex-row items-center gap-8">
        <div className="relative flex-shrink-0" style={{ width: '140px', height: '140px' }}>
          <div className="relative w-full h-full rounded-[2.5rem] overflow-hidden bg-slate-200 dark:bg-[#0f172a] shadow-xl ring-4 ring-white dark:ring-white/5">
            {user.avatar_url ? (
              <img 
                src={user.avatar_url} 
                alt="Profile" 
                className="w-full h-full object-cover block"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-orange-100">
                 <span className="text-4xl font-black uppercase text-orange-600">{user.full_name?.substring(0, 2)}</span>
              </div>
            )}
          </div>
          <div className="absolute -bottom-2 -right-2 bg-orange-600 p-2 rounded-xl shadow-lg border-2 border-white dark:border-[#1e293b] z-10">
            <ShieldCheck size={20} className="text-white" />
          </div>
        </div>

        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl font-black text-[var(--foreground)] tracking-tighter uppercase italic mb-2">{user.full_name}</h1>
          <p className="text-orange-500 font-black text-[10px] uppercase tracking-[0.4em] mb-4 inline-block bg-orange-50 dark:bg-orange-500/10 px-4 py-1.5 rounded-full">
            {user.job_title || "COLLABORATEUR"} • {user.role}
          </p>
          <div className="flex flex-wrap justify-center md:justify-start gap-6 text-slate-500 dark:text-slate-400 text-sm font-bold italic">
            <span className="flex items-center gap-2"><MapPin size={16} className="text-orange-500" /> {user.city || "Tunis"}</span>
            <span className="flex items-center gap-2"><Mail size={16} className="text-orange-500" /> {user.email}</span>
          </div>
        </div>
      </div>

      {/* --- MAIN CONTENT GRID --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          {/* Biography */}
          <section className="bg-[var(--card)] p-8 rounded-[2.5rem] border border-neutral-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-[11px] font-black uppercase text-orange-500 tracking-widest mb-6 border-b border-slate-100 dark:border-white/5 pb-3 italic">Biographie</h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 font-medium italic">&ldquo;{user.bio || "Aucune biographie disponible."}&rdquo;</p>
          </section>
          
          {/* Social Channels */}
          <section className="bg-[var(--card)] p-8 rounded-[2.5rem] border border-neutral-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-[11px] font-black uppercase text-orange-500 tracking-widest mb-6 italic">Social Channels</h3>
            <div className="flex gap-4">
              <SocialIcon icon={<SocialLink size={20} />} link={user.facebook_url} color="hover:bg-orange-600" />
              <SocialIcon icon={<ExternalLink size={20} />} link={user.linkedin_url} color="hover:bg-orange-700" />
              <SocialIcon icon={<Globe size={20} />} link={user.twitter_url} color="hover:bg-orange-500" />
            </div>
          </section>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {/* Account Details */}
          <section className="bg-[var(--card)] p-8 rounded-[2.5rem] border border-neutral-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-[11px] font-black uppercase text-orange-500 tracking-[0.2em] mb-8 italic border-l-4 border-orange-600 pl-4">Détails du Compte</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-10">
              <InfoBox label="Identité" value={user.full_name} />
              <InfoBox label="Email" value={user.email} />
              <InfoBox label="Contact Mobile" value={user.phone || "---"} />
              <InfoBox label="Poste" value={user.job_title || "---"} />
              <InfoBox label="Ville" value={user.city || "---"} />
              <InfoBox label="Matricule" value={user.tax_id || "---"} />
            </div>
          </section>
        </div>
      </div>

      {/* --- EDIT MODAL --- */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-md" onClick={() => setIsEditModalOpen(false)} />
          
          <div className="relative bg-[var(--background)] w-full max-w-4xl rounded-[2.5rem] shadow-2xl border border-neutral-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-8 border-b border-neutral-200 dark:border-slate-800 flex justify-between items-center bg-[var(--card)]">
              <div>
                <h2 className="text-2xl font-black uppercase italic text-[var(--foreground)] tracking-tighter">Configuration Profil</h2>
                <p className="text-[10px] text-orange-500 font-bold uppercase tracking-widest mt-1">Édition complète des informations</p>
              </div>
              <button onClick={() => setIsEditModalOpen(false)} className="p-3 rounded-2xl bg-neutral-100 dark:bg-white/5 text-slate-400 hover:text-red-500 transition-all">
                <CloseIcon size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
              
              {updateError && (
                <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold">
                  {updateError}
                </div>
              )}

              {/* Photo Section */}
              <div className="flex flex-col md:flex-row items-center gap-8 p-6 rounded-[2.5rem] bg-orange-50/50 dark:bg-orange-500/5 border border-orange-100 dark:border-orange-500/10">
                <div className="relative group flex-shrink-0" style={{ width: '120px', height: '120px' }}>
                  <div className="w-full h-full rounded-[2rem] overflow-hidden border-4 border-white dark:border-[#0f172a] shadow-xl bg-slate-200">
                    {formData.avatar_url ? (
                      <img src={formData.avatar_url} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400"><User size={40} /></div>
                    )}
                  </div>
                  <label htmlFor="modal-upload" className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-[2rem]">
                    <Camera className="text-white" size={24} />
                  </label>
                  <input id="modal-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                </div>
                <div className="text-center md:text-left space-y-2">
                  <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase italic">Photo de profil</h4>
                  <p className="text-slate-500 text-[11px] font-medium italic">JPG, PNG. Max 2MB.</p>
                  <label htmlFor="modal-upload" className="inline-block px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-[10px] font-black uppercase tracking-widest rounded-xl cursor-pointer shadow-lg shadow-orange-600/20 transition-all">
                    Changer l&apos;image
                  </label>
                </div>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                <div className="space-y-6">
                   <h4 className="text-[11px] font-black text-orange-500 uppercase tracking-widest italic border-l-2 border-orange-500 pl-3">Identité</h4>
                   <InputEdit label="Nom Complet" value={formData.full_name} onChange={(v:any) => setFormData({...formData, full_name: v})} />
                   <InputEdit label="Poste Actuel" value={formData.job_title} onChange={(v:any) => setFormData({...formData, job_title: v})} />
                   <InputEdit label="Email" value={formData.email} readonly />
                </div>
                
                <div className="space-y-6">
                   <h4 className="text-[11px] font-black text-orange-500 uppercase tracking-widest italic border-l-2 border-orange-500 pl-3">Contact & Localisation</h4>
                   <InputEdit label="Téléphone" value={formData.phone} onChange={(v:any) => setFormData({...formData, phone: v})} />
                   <InputEdit label="Ville" value={formData.city} onChange={(v:any) => setFormData({...formData, city: v})} />
                   <InputEdit label="Matricule" value={formData.tax_id} onChange={(v:any) => setFormData({...formData, tax_id: v})} />
                </div>
              </div>

              {/* Social URLs */}
              <div className="pt-8 border-t border-neutral-200 dark:border-white/5">
                <h4 className="text-[11px] font-black text-orange-500 uppercase tracking-widest italic mb-6">Liens Sociaux</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1 italic tracking-widest">Facebook</label>
                    <div className="relative">
                      <SocialLink className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-500" size={14} />
                      <input className="w-full bg-[var(--card)] border border-neutral-200 dark:border-white/5 rounded-xl py-3 pl-10 pr-4 text-xs text-[var(--foreground)] outline-none focus:ring-2 ring-orange-500/20" value={formData.facebook_url || ""} onChange={(e) => setFormData({...formData, facebook_url: e.target.value})} placeholder="URL" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1 italic tracking-widest">LinkedIn</label>
                    <div className="relative">
                      <ExternalLink className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-500" size={14} />
                      <input className="w-full bg-[var(--card)] border border-neutral-200 dark:border-white/5 rounded-xl py-3 pl-10 pr-4 text-xs text-[var(--foreground)] outline-none focus:ring-2 ring-orange-500/20" value={formData.linkedin_url || ""} onChange={(e) => setFormData({...formData, linkedin_url: e.target.value})} placeholder="URL" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1 italic tracking-widest">Twitter / Portfolio</label>
                    <div className="relative">
                      <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-500" size={14} />
                      <input className="w-full bg-[var(--card)] border border-neutral-200 dark:border-white/5 rounded-xl py-3 pl-10 pr-4 text-xs text-[var(--foreground)] outline-none focus:ring-2 ring-orange-500/20" value={formData.twitter_url || ""} onChange={(e) => setFormData({...formData, twitter_url: e.target.value})} placeholder="URL" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bio Textarea */}
              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-500 uppercase italic tracking-widest ml-1">Biographie courte</label>
                <textarea className="w-full bg-[var(--card)] border border-neutral-200 dark:border-white/5 rounded-2xl p-5 text-sm text-[var(--foreground)] outline-none focus:ring-2 ring-orange-500/20 transition-all min-h-[100px] italic" value={formData.bio || ""} onChange={(e) => setFormData({...formData, bio: e.target.value})} />
              </div>
            </form>

            {/* Modal Actions */}
            <div className="p-8 bg-[var(--card)] border-t border-neutral-200 dark:border-slate-800 flex gap-4">
              <button type="button" onClick={() => setIsEditModalOpen(false)} className="flex-1 py-4 rounded-2xl bg-slate-200 dark:bg-white/5 text-slate-600 dark:text-white font-bold uppercase tracking-widest text-[10px] hover:bg-slate-300 dark:hover:bg-white/10 transition-all">Annuler</button>
              <button type="submit" disabled={updating} onClick={handleUpdate} className="flex-[2] py-4 rounded-2xl bg-orange-600 text-white font-black uppercase tracking-[0.2em] text-[10px] italic shadow-lg shadow-orange-600/20 hover:bg-orange-500 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {updating ? <Loader2 size={14} className="animate-spin" /> : null}
                {updating ? "ENREGISTREMENT..." : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
 }

// --- SUB-COMPONENTS ---
function InfoBox({ label, value }: { label: string, value: string }) {
  return (
    <div className="space-y-2">
      <p className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-widest italic">{label}</p>
      <div className="text-sm font-bold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-white/5 p-4 rounded-2xl italic uppercase truncate">{value}</div>
    </div>
  );
}

function InputEdit({ label, value, onChange, readonly = false, placeholder = "" }: any) {
  return (
    <div className="w-full">
      <label className="text-[10px] font-black text-slate-500 mb-2 block tracking-widest italic uppercase">{label}</label>
      <input 
        type="text" 
        readOnly={readonly} 
        placeholder={placeholder}
        className={`w-full bg-[var(--card)] border border-neutral-200 dark:border-white/10 rounded-xl p-4 text-sm outline-none focus:ring-2 ring-orange-500/20 text-[var(--foreground)] font-bold transition-all ${readonly ? 'opacity-50 cursor-not-allowed bg-slate-100/50' : ''}`} 
        value={value || ""} 
        onChange={(e) => onChange && onChange(e.target.value)} 
      />
    </div>
  );
}

function SocialIcon({ icon, link, color }: { icon: any, link: string, color: string }) {
  return (
    <a href={link || "#"} target="_blank" rel="noopener noreferrer" className={`p-4 bg-neutral-100 dark:bg-white/5 rounded-2xl text-slate-400 transition-all duration-300 shadow-md ${color} hover:text-white hover:-translate-y-1 ${!link && 'opacity-20 cursor-not-allowed'}`}>{icon}</a>
  );
}

