"use client";
import { useSearchParams, useRouter } from 'next/navigation';
import { Check, ArrowLeft, ShieldCheck, Lock, Moon, Sun, CreditCard, Loader2, Globe, Zap } from 'lucide-react';
import { useTheme } from "next-themes";
import { useEffect, useState, Suspense } from "react";
import Link from 'next/link';
import toast from 'react-hot-toast';

function PaymentContent() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [cardName, setCardName] = useState("");

  const [currency, setCurrency] = useState("TND");
  const [displayPrice, setDisplayPrice] = useState(searchParams.get('price') || '0');
  const [showOTP, setShowOTP] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [paymentId, setPaymentId] = useState("");
  
  const packName = searchParams.get('pack') || 'Simple';

  useEffect(() => {
    setMounted(true);
    fetch('https://ipapi.co/json/')
      .then(res => res.json())
      .then(data => {
        if (data.country_code !== "TN") {
          setCurrency("USD");
          const p = parseFloat(searchParams.get('price') || '0');
          if (p > 500) setDisplayPrice((p / 3.1).toFixed(0));
        } else {
          setCurrency("TND");
          setDisplayPrice(searchParams.get('price') || '0');
        }
      })
      .catch(() => setCurrency("TND"));
  }, [searchParams]);


  const getCardLogo = () => {
    if (cardNumber.startsWith('4')) return "https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg";
    if (cardNumber.startsWith('5')) return "https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg";
    return null;
  };

  const handlePaymentInitiate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const userId = localStorage.getItem("user_id") || "guest"; 

    try {

      const initRes = await fetch("http://127.0.0.1:8000/api/payments/initiate/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: userId,
          email: email, 
          pack_name: packName,
          amount: parseFloat(displayPrice),
          currency: currency
        }),
      });

      if (!initRes.ok) throw new Error("Erreur d'initialisation");
      const initData = await initRes.json();
      setPaymentId(initData._id);

      const sendRes = await fetch(`http://127.0.0.1:8000/api/payments/send-verification/?payment_id=${initData._id}`, {
        method: "POST"
      });

      if (!sendRes.ok) throw new Error("Erreur d'envoi du code");

      toast.success("Code de sécurité envoyé à " + email);
      setShowOTP(true); 

    } catch (err: any) {
      toast.error(err.message || "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndConfirm = async () => {
    if (otpCode.length < 6) return toast.error("Veuillez entrer les 6 chiffres");
    setLoading(true);

    try {
      const verifyRes = await fetch("http://127.0.0.1:8000/api/payments/verify-code/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_id: paymentId, code: otpCode })
      });

      if (!verifyRes.ok) throw new Error("Code incorrect ou expiré");

      const confirmRes = await fetch(`http://127.0.0.1:8000/api/payments/confirm/${paymentId}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            transaction_id: "OT-" + Math.random().toString(36).toUpperCase().substring(0, 10) 
        }),
      });

      if (confirmRes.ok) {
        toast.success("Abonnement activé !");
        router.push("/dashboard"); 
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-white dark:bg-[#0f172a] transition-colors duration-300 py-6 px-4 md:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
            <Link href="/" className="flex items-center gap-2 group">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">OC</div>
                <span className="font-black text-lg dark:text-white group-hover:text-blue-600 transition-colors uppercase italic">OmniConnect</span>
            </Link>
            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="p-2.5 rounded-xl bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400">
                {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Summary */}
          <div className="lg:col-span-5 space-y-6">
            <button onClick={() => router.back()} className="text-gray-500 hover:text-blue-600 flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                <ArrowLeft size={14} /> Retour
            </button>
            <div>
                <h1 className="text-5xl font-black dark:text-white tracking-tighter italic mb-1">
                  {displayPrice},00 <span className="text-blue-600">{currency}</span>
                </h1>
                <p className="text-gray-500 font-bold text-sm uppercase tracking-tight">Total à régler pour Pack <span className="text-blue-600 underline">{packName}</span></p>
            </div>
            
            <div className="bg-blue-600/5 p-5 rounded-[2rem] border border-blue-600/10 backdrop-blur-md">
                <p className="text-[11px] text-blue-600 font-black uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                   <ShieldCheck size={14}/> Sécurité SSL active
                </p>
                <p className="text-xs dark:text-gray-400 leading-relaxed font-medium">
                  Une fois vos informations saisies, un code de validation unique vous sera envoyé à <b>{email || "votre e-mail"}</b>.
                </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handlePaymentInitiate} className="lg:col-span-7 bg-white dark:bg-white/[0.02] p-8 rounded-[2.5rem] border border-gray-100 dark:border-white/5 shadow-2xl">
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black dark:text-white uppercase tracking-widest flex items-center gap-2">
                      <CreditCard size={18} className="text-blue-600" /> Informations de Carte
                  </h3>
                  {/* ✨ Logos Area */}
                  <div className="flex gap-2 items-center h-6">
                    {getCardLogo() ? (
                        <img src={getCardLogo()!} alt="card-logo" className="h-full object-contain animate-in fade-in duration-300" />
                    ) : (
                        <>
                            <div className="w-8 h-5 bg-gray-200 dark:bg-white/10 rounded flex items-center justify-center text-[8px] font-bold text-gray-400">VISA</div>
                            <div className="w-8 h-5 bg-gray-200 dark:bg-white/10 rounded flex items-center justify-center text-[8px] font-bold text-gray-400">MC</div>
                        </>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">E-mail de facturation</label>
                    <input 
                      required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre@email.com" 
                      className="w-full p-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 dark:bg-[#0f172a] focus:border-blue-600 outline-none transition-all dark:text-white text-sm font-bold" 
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Numéro de Carte</label>
                    <div className="rounded-2xl border-2 border-gray-50 dark:border-white/5 bg-white dark:bg-[#0f172a] overflow-hidden focus-within:border-blue-600 transition-all">
                        <input 
                          required type="text" value={cardNumber} maxLength={19}
                          onChange={(e) => setCardNumber(e.target.value.replace(/\W/gi, '').replace(/(.{4})/g, '$1 ').trim())}
                          placeholder="0000 0000 0000 0000" 
                          className="w-full p-4 bg-transparent outline-none dark:text-white font-mono text-base tracking-widest"
                        />
                        <div className="flex border-t dark:border-white/5">
                            <input 
                              required type="text" value={expiry} maxLength={5}
                              onChange={(e) => setExpiry(e.target.value.replace(/[^\d]/g, '').replace(/(.{2})/, '$1/'))}
                              placeholder="MM/AA" 
                              className="w-1/2 p-4 border-r dark:border-white/5 bg-transparent outline-none dark:text-white text-sm text-center"
                            />
                            <input 
                              required type="password" value={cvc} maxLength={3}
                              onChange={(e) => setCvc(e.target.value.replace(/[^\d]/g, ''))}
                              placeholder="CVC" 
                              className="w-1/2 p-4 bg-transparent outline-none dark:text-white text-sm text-center"
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Nom du titulaire</label>
                    <input 
                      required type="text" value={cardName} onChange={(e) => setCardName(e.target.value.toUpperCase())}
                      placeholder="M. ISLEM" 
                      className="w-full p-4 rounded-2xl border-2 border-gray-50 dark:border-white/5 dark:bg-[#0f172a] focus:border-blue-600 outline-none transition-all dark:text-white text-sm font-black italic" 
                    />
                </div>

                <button 
                  type="submit" disabled={loading}
                  className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-[0.2em] hover:bg-blue-700 transition-all active:scale-[0.98] shadow-xl flex items-center justify-center gap-3"
                >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : (
                      <>Payer Maintenant <Zap size={16} fill="currentColor" /></>
                    )}
                </button>
            </div>
          </form>
        </div>

        {/* Modal OTP */}
        {showOTP && (
          <div className="fixed inset-0 bg-[#0f172a]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#1e293b] p-10 rounded-[3rem] max-w-md w-full text-center shadow-2xl border border-white/10 animate-in fade-in zoom-in duration-300">
              <div className="w-20 h-20 bg-blue-600 text-white rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-lg shadow-blue-600/30">
                <Lock size={32} />
              </div>
              <h2 className="text-3xl font-black dark:text-white uppercase italic mb-2 tracking-tighter">Vérification</h2>
              <p className="text-gray-500 dark:text-gray-400 text-[10px] font-bold mb-8 uppercase tracking-widest">
                  Code envoyé à <span className="text-blue-600">{email}</span>
              </p>
              
              <input
                autoFocus type="text" maxLength={6} placeholder="••••••"
                className="w-full bg-gray-50 dark:bg-[#0f172a] border-2 border-transparent focus:border-blue-600 rounded-[1.5rem] py-5 text-center text-4xl font-black tracking-[0.4em] outline-none mb-8 dark:text-white transition-all shadow-inner"
                onChange={(e) => setOtpCode(e.target.value)}
              />
              
              <button 
                onClick={handleVerifyAndConfirm} disabled={loading}
                className="w-full bg-blue-600 py-5 rounded-2xl text-white font-black uppercase tracking-[0.2em] shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all"
              >
                {loading ? <Loader2 className="animate-spin mx-auto" /> : "Confirmer"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center dark:bg-[#0f172a]"><Loader2 className="animate-spin text-blue-600" size={40} /></div>}>
        <PaymentContent />
    </Suspense>
  );
}