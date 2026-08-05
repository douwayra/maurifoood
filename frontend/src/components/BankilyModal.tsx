import React, { useState } from 'react';
import { ShieldCheck, Delete } from 'lucide-react';

interface BankilyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: () => Promise<void>;
  amount: number;
}

export const BankilyModal: React.FC<BankilyModalProps> = ({ isOpen, onClose, onPaymentSuccess, amount }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [pin, setPin] = useState('');
  const [step, setStep] = useState<'phone' | 'pin' | 'processing' | 'success'>('phone');

  if (!isOpen) return null;

  const handleKeyPress = (num: string) => {
    if (step === 'phone') {
      if (phoneNumber.length < 8) setPhoneNumber((p) => p + num);
    } else if (step === 'pin') {
      if (pin.length < 4) setPin((p) => p + num);
    }
  };

  const handleDelete = () => {
    if (step === 'phone') {
      setPhoneNumber((p) => p.slice(0, -1));
    } else if (step === 'pin') {
      setPin((p) => p.slice(0, -1));
    }
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length < 8) {
      alert('Veuillez saisir un numéro de téléphone mauritanien valide (8 chiffres).');
      return;
    }
    setStep('pin');
  };

  const handlePinSubmit = async () => {
    if (pin.length < 4) {
      alert('Veuillez saisir votre code PIN à 4 chiffres.');
      return;
    }
    setStep('processing');

    // Simuler le délai de traitement bancaire Bankily (2s)
    setTimeout(async () => {
      try {
        await onPaymentSuccess();
        setStep('success');
      } catch (err) {
        alert('Erreur lors de la simulation du paiement.');
        setStep('pin');
      }
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-mauri-dark w-full max-w-[360px] rounded-[40px] border-[8px] border-slate-700 shadow-2xl overflow-hidden relative flex flex-col h-[640px] text-white">
        
        {/* Notch de téléphone simulé */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-5 bg-slate-700 rounded-b-2xl z-50"></div>
        
        {/* En-tête Bankily */}
        <div className="bg-[#fecc00] p-6 text-center text-mauri-dark font-bold pt-8 relative">
          <div className="text-xs uppercase tracking-widest text-[#006633] font-extrabold">Partenaire Officiel</div>
          <div className="text-3xl font-extrabold tracking-tight">Bankily</div>
          <div className="text-xs opacity-75 font-semibold mt-1">Paiement Mobile Masrour</div>
          <button 
            onClick={onClose} 
            className="absolute top-8 right-4 text-mauri-dark/70 hover:text-mauri-dark font-extrabold text-sm border border-mauri-dark/20 rounded-full px-2"
          >
            Fermer
          </button>
        </div>

        {/* Corps de l'écran de téléphone */}
        <div className="flex-1 p-6 flex flex-col justify-between bg-gradient-to-b from-[#1c281e] to-mauri-dark">
          
          {step === 'phone' && (
            <div className="flex flex-col flex-1 justify-between">
              <div className="text-center mt-4">
                <p className="text-slate-300 text-sm">Entrez votre numéro Bankily pour régler la commande</p>
                <h3 className="text-mauri-gold text-2xl font-bold mt-2">{amount} MRU</h3>
                
                <form onSubmit={handlePhoneSubmit} className="mt-8">
                  <div className="flex items-center bg-slate-800/80 rounded-2xl p-4 border border-slate-700">
                    <span className="text-slate-400 font-bold mr-2">+222</span>
                    <input 
                      type="text" 
                      readOnly
                      placeholder="Numéro de téléphone"
                      value={phoneNumber}
                      className="bg-transparent text-xl font-bold tracking-widest outline-none w-full text-white placeholder-slate-600"
                    />
                  </div>
                  <button 
                    type="submit" 
                    className="w-full bg-[#fecc00] text-mauri-dark hover:bg-[#ebd694] font-extrabold py-3 rounded-2xl mt-4 transition-all"
                  >
                    Suivant (Saisir PIN)
                  </button>
                </form>
              </div>
            </div>
          )}

          {step === 'pin' && (
            <div className="flex flex-col flex-1 justify-between">
              <div className="text-center mt-4">
                <p className="text-slate-300 text-sm">Saisissez votre code PIN secret Bankily</p>
                <div className="flex justify-center gap-4 mt-6">
                  {[0, 1, 2, 3].map((index) => (
                    <div 
                      key={index} 
                      className={`w-4 h-4 rounded-full border-2 border-mauri-gold flex items-center justify-center ${
                        pin.length > index ? 'bg-mauri-gold' : 'bg-transparent'
                      }`}
                    />
                  ))}
                </div>
                <div className="text-xs text-slate-500 mt-2">Mode sécurisé SSL activé</div>
              </div>

              <div className="mt-4">
                <button 
                  onClick={handlePinSubmit}
                  disabled={pin.length < 4}
                  className={`w-full py-3 rounded-2xl font-extrabold text-center transition-all ${
                    pin.length === 4 
                      ? 'bg-mauri-gold text-mauri-dark hover:bg-mauri-gold/80' 
                      : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  Confirmer le paiement
                </button>
              </div>
            </div>
          )}

          {step === 'processing' && (
            <div className="flex flex-col items-center justify-center flex-1">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-mauri-gold mb-4"></div>
              <h4 className="text-lg font-bold">Traitement en cours...</h4>
              <p className="text-xs text-slate-400 mt-2 text-center">Interrogation des serveurs de la Banque Populaire de Mauritanie (BPM)</p>
            </div>
          )}

          {step === 'success' && (
            <div className="flex flex-col items-center justify-center flex-1 text-center">
              <div className="bg-[#006633] text-white p-4 rounded-full mb-4 animate-bounce">
                <ShieldCheck size={48} />
              </div>
              <h3 className="text-xl font-bold text-emerald-400">Paiement Réussi !</h3>
              <p className="text-slate-300 text-sm mt-2">
                Le montant de <strong className="text-white">{amount} MRU</strong> a été débité de votre compte.
              </p>
              <button 
                onClick={onClose}
                className="mt-8 bg-mauri-gold text-mauri-dark hover:bg-mauri-gold/80 font-bold px-6 py-2 rounded-full transition-all"
              >
                Retour au suivi
              </button>
            </div>
          )}

          {/* Clavier numérique virtuel */}
          {['phone', 'pin'].includes(step) && (
            <div className="grid grid-cols-3 gap-3 mt-4 border-t border-slate-800 pt-4">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                <button 
                  key={num}
                  onClick={() => handleKeyPress(num)}
                  className="bg-slate-800/50 active:bg-slate-700/80 rounded-xl py-3 text-xl font-bold hover:bg-slate-800 transition-colors"
                >
                  {num}
                </button>
              ))}
              <div className="flex items-center justify-center text-slate-500 text-xs font-bold">BPM</div>
              <button 
                onClick={() => handleKeyPress('0')}
                className="bg-slate-800/50 active:bg-slate-700/80 rounded-xl py-3 text-xl font-bold hover:bg-slate-800 transition-colors"
              >
                0
              </button>
              <button 
                onClick={handleDelete}
                className="bg-red-950/40 text-red-400 active:bg-red-950/60 rounded-xl py-3 flex items-center justify-center hover:bg-red-950/50 transition-colors"
              >
                <Delete size={20} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
