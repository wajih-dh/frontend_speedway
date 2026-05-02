"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function ActivateAccountPage() {
  const params = useParams();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(""); 

    try {

      if (!params.token) {
        setMessage("❌ Token manquant.");
        setLoading(false);
        return;
      }

      const response = await fetch("http://127.0.0.1:8000/users/activate-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: params.token,
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("✅ Compte activé avec succès ! Redirection vers la page de connexion...");
        setTimeout(() => router.push("/auth/login"), 2500); 
      } else {
        setMessage(`❌ Erreur : ${data.detail || "Le lien est invalide "}`);
      }
    } catch (error) {
      setMessage("❌ Impossible de contacter le serveur (Backend offline).");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white rounded-xl shadow-lg border border-gray-100">
        <h1 className="text-2xl font-bold text-center text-blue-700 mb-2">
          OmniConnect
        </h1>
        <h2 className="text-lg font-medium text-center text-gray-700 mb-6">
          Activer votre compte
        </h2>
        
        <form onSubmit={handleActivate} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Nouveau mot de passe
            </label>
            <input
              type="password"
              required
              minLength={6}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none text-black"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            <p className="mt-1 text-xs text-gray-500">6 caractères minimum.</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md transition-all shadow-md disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? "Activation en cours..." : "Confirmer et Activer"}
          </button>
        </form>

        {message && (
          <div className={`mt-6 p-3 rounded-md text-center text-sm font-medium ${
            message.includes("✅") ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"
          }`}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}