import React, { useState } from 'react';
import { Mail, Lock, Loader2, ArrowRight, Shield, User, Truck, ChefHat, Phone, ArrowLeft, RefreshCw, KeyRound, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export const Login: React.FC = () => {
  const { login, loginAsRole, register, verifyEmailCode } = useAuth();
  
  // États de navigation et formulaires
  const [step, setStep] = useState<'login_or_register' | 'verification'>('login_or_register');
  const [isRegister, setIsRegister] = useState(false);
  
  // Champs formulaire inscription/connexion
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  
  // États de vérification par code
  const [verificationEmail, setVerificationEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState<string[]>(Array(6).fill(''));
  const [demoCode, setDemoCode] = useState<string | null>(null);
  
  // États UI
  const [loading, setLoading] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const handleToggleMode = () => {
    setIsRegister(!isRegister);
    setErrorMsg(null);
    setSuccessMsg(null);
    setErrors({});
    setPassword('');
    setPasswordConfirmation('');
  };

  const handleBackToAuth = () => {
    setStep('login_or_register');
    setErrorMsg(null);
    setSuccessMsg(null);
    setErrors({});
    setVerificationCode(Array(6).fill(''));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setErrors({});

    if (isRegister) {
      if (!name || !email || !password || !passwordConfirmation || !phone) {
        setErrorMsg('Veuillez remplir tous les champs obligatoires.');
        return;
      }
      if (password !== passwordConfirmation) {
        setErrorMsg('Les mots de passe ne correspondent pas.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Le mot de passe doit contenir au moins 6 caractères.');
        return;
      }
      
      setLoading(true);
      try {
        const res = await register(name, email, password, passwordConfirmation, phone, 'client');
        if (res.message === 'Vérification requise') {
          setVerificationEmail(res.email);
          setDemoCode(res.demo_code);
          setStep('verification');
          setSuccessMsg('Compte créé ! Veuillez saisir le code de confirmation envoyé.');
        }
      } catch (err: any) {
        console.error(err);
        if (err.response?.status === 422) {
          const validationErrors = err.response.data.errors;
          setErrors(validationErrors || {});
          setErrorMsg(err.response.data.message || 'Données de formulaire incorrectes.');
        } else {
          setErrorMsg(err.response?.data?.message || 'Erreur de communication avec le serveur.');
        }
      } finally {
        setLoading(false);
      }
    } else {
      if (!email || !password) {
        setErrorMsg('Veuillez renseigner votre email et mot de passe.');
        return;
      }
      setLoading(true);
      try {
        await login(email, password);
      } catch (err: any) {
        console.error(err);
        if (err.response?.status === 403 && err.response?.data?.unverified) {
          setVerificationEmail(err.response.data.email);
          setDemoCode(err.response.data.demo_code);
          setStep('verification');
          setSuccessMsg('Votre adresse email n\'est pas encore vérifiée.');
        } else {
          setErrorMsg(err.response?.data?.message || 'Identifiants invalides. Veuillez réessayer.');
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const handleVerifyCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    const code = verificationCode.join('');
    if (code.length !== 6) {
      setErrorMsg('Le code doit comporter exactement 6 chiffres.');
      return;
    }
    setLoading(true);
    try {
      await verifyEmailCode(verificationEmail, code);
      setSuccessMsg('Email vérifié avec succès ! Connexion en cours...');
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Code de vérification incorrect ou expiré.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!verificationEmail) return;
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      // Appel d'authentification pour régénérer le code (puisque le compte est non vérifié)
      const res = await api.post('/auth/login', { email: verificationEmail, password: password || 'password' });
      if (res.data.demo_code) {
        setDemoCode(res.data.demo_code);
        setSuccessMsg('Un nouveau code de vérification a été généré.');
      }
    } catch (err: any) {
      if (err.response?.status === 403 && err.response?.data?.unverified) {
        setDemoCode(err.response.data.demo_code);
        setSuccessMsg('Un nouveau code de vérification a été généré.');
      } else {
        setErrorMsg('Impossible de renvoyer le code. Veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCodeChange = (index: number, val: string) => {
    if (val && !/^\d+$/.test(val)) return; // Seuls les chiffres sont acceptés
    const newCode = [...verificationCode];
    newCode[index] = val.slice(-1); // Conserve uniquement le dernier caractère
    setVerificationCode(newCode);
    
    // Passage automatique au champ suivant
    if (val && index < 5) {
      const nextInput = document.getElementById(`code-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!verificationCode[index] && index > 0) {
        const prevInput = document.getElementById(`code-input-${index - 1}`);
        prevInput?.focus();
        const newCode = [...verificationCode];
        newCode[index - 1] = '';
        setVerificationCode(newCode);
      }
    }
  };

  const handleDemoLogin = async (role: 'client' | 'restaurant_owner' | 'driver' | 'admin') => {
    setSelectedDemo(role);
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await loginAsRole(role);
    } catch (err) {
      setErrorMsg('Erreur de connexion démo.');
    } finally {
      setLoading(false);
      setSelectedDemo(null);
    }
  };

  return (
    <div className="min-h-screen bg-mauri-sand flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        {/* Logo Stylisé */}
        <div className="inline-flex items-center justify-center bg-gradient-to-br from-mauri-green to-mauri-green-dark text-mauri-gold w-16 h-16 rounded-3xl font-black text-3xl shadow-lg border-2 border-mauri-gold animate-pulse">
          🇲🇷
        </div>
        <h2 className="text-4xl font-extrabold bg-gradient-to-r from-mauri-green to-slate-900 bg-clip-text text-transparent tracking-tight">
          MauriFood
        </h2>
        <p className="text-sm text-slate-500 max-w-xs mx-auto">
          {step === 'verification'
            ? 'Vérification de sécurité requise.'
            : isRegister
            ? 'Commandez et faites-vous livrer les meilleurs plats de Nouakchott.'
            : 'Plateforme de Livraison Mauritanienne. Connectez-vous.'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white/80 backdrop-blur-md py-8 px-6 sm:px-10 shadow-2xl rounded-3xl border border-slate-100/50 space-y-6">
          
          {/* Messages de Notification Premium */}
          {errorMsg && (
            <div className="p-4 bg-red-50 border border-red-200/50 rounded-2xl flex items-start gap-3 text-red-700 animate-fadeIn">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-bold">{errorMsg}</p>
                {Object.keys(errors).length > 0 && (
                  <ul className="list-disc pl-4 space-y-0.5 font-medium">
                    {Object.entries(errors).map(([key, msgs]) => 
                      msgs.map((m, i) => <li key={`${key}-${i}`}>{m}</li>)
                    )}
                  </ul>
                )}
              </div>
            </div>
          )}

          {successMsg && (
            <div className="p-4 bg-emerald-50 border border-emerald-200/50 rounded-2xl flex items-start gap-3 text-emerald-700 animate-fadeIn">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-xs font-semibold">
                {successMsg}
              </div>
            </div>
          )}

          {/* ÉCRAN 1 : CONNEXION OU INSCRIPTION */}
          {step === 'login_or_register' && (
            <>
              <h3 className="text-xl font-extrabold text-slate-800 text-center">
                {isRegister ? 'Créer un compte' : 'Se connecter'}
              </h3>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Champ Nom (Inscription uniquement) */}
                {isRegister && (
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Nom Complet</label>
                    <div className="relative rounded-2xl shadow-sm">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                        <User size={18} />
                      </span>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Mariem Mint Ahmed"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200/80 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-mauri-green focus:border-transparent transition-all"
                      />
                    </div>
                  </div>
                )}

                {/* Champ Téléphone (Inscription uniquement) */}
                {isRegister && (
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Numéro de Téléphone</label>
                    <div className="relative rounded-2xl shadow-sm">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                        <Phone size={18} />
                      </span>
                      <input
                        type="tel"
                        required
                        placeholder="Ex: 46 99 88 77"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200/80 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-mauri-green focus:border-transparent transition-all"
                      />
                    </div>
                  </div>
                )}

                {/* Champ Email */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Adresse Email</label>
                  <div className="relative rounded-2xl shadow-sm">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                      <Mail size={18} />
                    </span>
                    <input
                      type="email"
                      required
                      placeholder="nom@exemple.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-mauri-green focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                {/* Champ Mot de passe */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Mot de passe</label>
                  <div className="relative rounded-2xl shadow-sm">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                      <Lock size={18} />
                    </span>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200/80 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-mauri-green focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                {/* Champ Confirmer le Mot de passe (Inscription uniquement) */}
                {isRegister && (
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Confirmer le mot de passe</label>
                    <div className="relative rounded-2xl shadow-sm">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                        <Lock size={18} />
                      </span>
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={passwordConfirmation}
                        onChange={(e) => setPasswordConfirmation(e.target.value)}
                        className="w-full bg-slate-50/50 border border-slate-200/80 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-mauri-green focus:border-transparent transition-all"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-mauri-green to-mauri-green-dark hover:from-mauri-green-dark hover:to-mauri-green text-white py-3.5 rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer disabled:opacity-80"
                >
                  {loading && !selectedDemo ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <>
                      {isRegister ? 'Créer mon compte' : 'Se connecter'} <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>

              {/* Toggle Mode Link */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={handleToggleMode}
                  className="text-xs text-mauri-green hover:text-mauri-green-dark font-bold transition-colors cursor-pointer"
                >
                  {isRegister 
                    ? "Déjà membre ? Connectez-vous" 
                    : "Nouveau sur MauriFood ? Créez un compte client"}
                </button>
              </div>
            </>
          )}

          {/* ÉCRAN 2 : CONFIRMATION DU CODE EMAIL */}
          {step === 'verification' && (
            <>
              <div className="text-center space-y-2">
                <div className="mx-auto w-12 h-12 bg-mauri-green/10 text-mauri-green rounded-full flex items-center justify-center">
                  <KeyRound size={22} className="animate-bounce" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-800">
                  Validation du compte
                </h3>
                <p className="text-xs text-slate-500 px-4">
                  Un code de confirmation à 6 chiffres a été envoyé à <span className="font-bold text-slate-700">{verificationEmail}</span>.
                </p>
              </div>

              <form onSubmit={handleVerifyCodeSubmit} className="space-y-6">
                
                {/* 6 Input digits */}
                <div className="flex justify-between gap-2 max-w-[280px] mx-auto py-2">
                  {verificationCode.map((digit, idx) => (
                    <input
                      key={idx}
                      id={`code-input-${idx}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleCodeChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      className="w-10 h-12 text-center text-xl font-extrabold text-slate-800 bg-slate-50 border border-slate-200/80 focus:border-mauri-green focus:bg-white focus:outline-none focus:ring-2 focus:ring-mauri-green/10 rounded-xl transition-all shadow-sm"
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-mauri-green to-mauri-green-dark hover:from-mauri-green-dark hover:to-mauri-green text-white py-3.5 rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer disabled:opacity-80"
                >
                  {loading ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <>
                      Confirmer le code <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>

              {/* Code de Démo Helper Box */}
              {demoCode && (
                <div className="p-3.5 bg-mauri-gold/10 border border-mauri-gold/30 rounded-2xl text-center space-y-1 animate-pulse">
                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-mauri-gold-light bg-mauri-green px-2 py-0.5 rounded-full inline-block">
                    💡 Mode Démo Local
                  </span>
                  <p className="text-xs text-slate-700 font-bold">
                    Votre code de confirmation : <span className="text-sm font-black text-mauri-green tracking-widest">{demoCode}</span>
                  </p>
                </div>
              )}

              {/* Actions supplémentaires (Retour, Renvoyer) */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleBackToAuth}
                  className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 font-bold cursor-pointer transition-colors"
                >
                  <ArrowLeft size={14} /> Retour
                </button>

                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={loading}
                  className="flex items-center gap-1.5 text-xs text-mauri-green hover:text-mauri-green-dark font-bold cursor-pointer transition-colors"
                >
                  <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Renvoyer le code
                </button>
              </div>
            </>
          )}

          {/* QUICK DEMO SHORTCUTS (Toujours disponibles et pre-verifies) */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center">
              Accès Rapide Démo (Compte Pré-Vérifié)
            </h4>
            
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleDemoLogin('client')}
                disabled={loading}
                className="flex items-center gap-2 p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/50 text-left transition-all cursor-pointer hover:shadow-sm"
              >
                <div className="p-1.5 bg-mauri-gold/15 text-mauri-dark rounded-lg">
                  <User size={16} />
                </div>
                <div>
                  <div className="text-[9px] text-slate-400 font-extrabold uppercase leading-none">Client</div>
                  <div className="text-xs font-bold text-slate-700 mt-0.5">Mariem</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('restaurant_owner')}
                disabled={loading}
                className="flex items-center gap-2 p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/50 text-left transition-all cursor-pointer hover:shadow-sm"
              >
                <div className="p-1.5 bg-mauri-green/10 text-mauri-green rounded-lg">
                  <ChefHat size={16} />
                </div>
                <div>
                  <div className="text-[9px] text-slate-400 font-extrabold uppercase leading-none">Restaurant</div>
                  <div className="text-xs font-bold text-slate-700 mt-0.5">Aminata</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('driver')}
                disabled={loading}
                className="flex items-center gap-2 p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/50 text-left transition-all cursor-pointer hover:shadow-sm"
              >
                <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                  <Truck size={16} />
                </div>
                <div>
                  <div className="text-[9px] text-slate-400 font-extrabold uppercase leading-none">Livreur</div>
                  <div className="text-xs font-bold text-slate-700 mt-0.5">Ahmed</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('admin')}
                disabled={loading}
                className="flex items-center gap-2 p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/50 text-left transition-all cursor-pointer hover:shadow-sm"
              >
                <div className="p-1.5 bg-red-50 text-red-600 rounded-lg">
                  <Shield size={16} />
                </div>
                <div>
                  <div className="text-[9px] text-slate-400 font-extrabold uppercase leading-none">Admin</div>
                  <div className="text-xs font-bold text-slate-700 mt-0.5">Superviseur</div>
                </div>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
