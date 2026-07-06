import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

export default function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    console.log('Données d\'inscription :', formData);
    setSubmitting(false);
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-ink-50 px-6">
      <div className="w-full max-w-sm">
        <h1 className="text-xl font-semibold text-ink-950">Inscription</h1>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-ink-700">Nom d'utilisateur</label>
            <input 
              type="text" 
              required
              className="w-full rounded-md border border-ink-200 bg-white px-3.5 py-2.5 text-[15px] text-ink-900 outline-none transition-colors focus:border-accent-500 focus:ring-2 focus:ring-accent-100"
              onChange={(e) => setFormData({...formData, username: e.target.value})} 
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-ink-700">Email</label>
            <input 
              type="email" 
              required
              className="w-full rounded-md border border-ink-200 bg-white px-3.5 py-2.5 text-[15px] text-ink-900 outline-none transition-colors focus:border-accent-500 focus:ring-2 focus:ring-accent-100"
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-ink-700">Mot de passe</label>
            <input 
              type="password" 
              required
              className="w-full rounded-md border border-ink-200 bg-white px-3.5 py-2.5 text-[15px] text-ink-900 outline-none transition-colors placeholder:text-ink-400 focus:border-accent-500 focus:ring-2 focus:ring-accent-100"
              onChange={(e) => setFormData({...formData, password: e.target.value})} 
            />
          </div>

          <button 
            type="submit" 
            disabled={submitting}
            className="w-full rounded-md bg-accent-600 px-4 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-accent-700"
          >
            {submitting ? "Inscription..." : "S'inscrire"}
          </button>
        </form>

        <div className="text-center text-[13px] text-ink-600 mt-4">
          <span>Déjà un compte ? </span>
          <Link to="/connexion" className="text-accent-600 hover:underline">Se connecter</Link>
        </div>
      </div>
    </div>
  );
}