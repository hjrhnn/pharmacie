'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, Mail, Lock, Eye, EyeOff, Phone, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Step = 'identifier' | 'verification' | 'reset';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('identifier');
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const getCredential = () => email;

  const handleIdentifierSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await fetch('http://localhost:8000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: getCredential() })
      });
      if (!res.ok) {
        const data = await res.json();
        setErrorMsg(data.detail || 'Erreur lors de l\'envoi du code');
        return;
      }
      setStep('verification');
    } catch (err) {
      setErrorMsg('Erreur de connexion au serveur');
    }
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await fetch('http://localhost:8000/api/auth/verify-reset-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: getCredential(), code: verificationCode })
      });
      if (!res.ok) {
        const data = await res.json();
        setErrorMsg(data.detail || 'Code incorrect');
        return;
      }
      setStep('reset');
    } catch (err) {
      setErrorMsg('Erreur de connexion au serveur');
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    
    if (newPassword.length < 8) {
      setErrorMsg('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Les mots de passe ne correspondent pas');
      return;
    }

    try {
      const res = await fetch('http://localhost:8000/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: getCredential(), code: verificationCode, newPassword })
      });
      if (!res.ok) {
        const data = await res.json();
        setErrorMsg(data.detail || 'Erreur lors de la réinitialisation');
        return;
      }
      
      router.push('/login');
    } catch (err) {
      setErrorMsg('Erreur de connexion au serveur');
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      {/* Background Gradient Glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute top-0 left-0 w-[600px] h-[600px] rounded-full blur-3xl opacity-30"
          style={{
            background: 'radial-gradient(circle, #60B1FF 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full blur-3xl opacity-20"
          style={{
            background: 'radial-gradient(circle, #319AFF 0%, transparent 70%)',
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Back Link */}
        <Link href="/login" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8">
          <ChevronRight size={16} className="rotate-180" />
          <span>Retour</span>
        </Link>

        {/* Password Recovery Card */}
        <div
          className="rounded-[24px] p-8 backdrop-blur-2xl border border-white/20 shadow-2xl"
          style={{
            background: 'rgba(255, 255, 255, 0.15)',
            boxShadow: 'inset 0px 2px 4px rgba(255, 255, 255, 0.3), 0 8px 32px rgba(31, 38, 135, 0.2)',
          }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'var(--font-fustat)' }}>
              {step === 'identifier' && 'Récupérer votre compte'}
              {step === 'verification' && 'Vérifier votre identité'}
              {step === 'reset' && 'Réinitialiser le mot de passe'}
            </h1>
            <p className="text-gray-600">
              {step === 'identifier' && 'Entrez votre adresse email pour recevoir un code de vérification'}
              {step === 'verification' && 'Entrez le code reçu pour vérifier votre identité'}
              {step === 'reset' && 'Créez un nouveau mot de passe sécurisé'}
            </p>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="mb-4 p-3 rounded-[12px] bg-red-50 border border-red-200 text-red-600 text-sm">
              {errorMsg}
            </div>
          )}

          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-8">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step === 'identifier' || step === 'verification' || step === 'reset' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
              {step === 'identifier' ? '1' : <Check size={16} />}
            </div>
            <div className={`flex-1 h-1 mx-2 ${step === 'verification' || step === 'reset' ? 'bg-blue-600' : 'bg-gray-200'}`} />
            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step === 'verification' || step === 'reset' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
              {step === 'verification' || step === 'reset' ? (step === 'reset' ? <Check size={16} /> : '2') : '2'}
            </div>
            <div className={`flex-1 h-1 mx-2 ${step === 'reset' ? 'bg-blue-600' : 'bg-gray-200'}`} />
            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step === 'reset' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
              3
            </div>
          </div>

          {/* Step 1: Enter Identifier */}
          {step === 'identifier' && (
            <form onSubmit={handleIdentifierSubmit} className="space-y-6">
              {/* Email Input */}
              <div>
                <label htmlFor="identifier" className="block text-sm font-medium text-gray-700 mb-2">
                  Adresse Email
                </label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="identifier"
                    type="email"
                    placeholder="vous@exemple.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 rounded-[12px] border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full rounded-[12px] bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white font-semibold py-3 transition-all shadow-lg hover:shadow-xl"
              >
                Envoyer le code
              </Button>
            </form>
          )}

          {/* Step 2: Verify Code */}
          {step === 'verification' && (
            <form onSubmit={handleVerificationSubmit} className="space-y-6">
              <div>
                <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-2">
                  Code de vérification
                </label>
                <p className="text-sm text-gray-500 mb-4">
                  Nous avons envoyé un code à {email}
                </p>
                <Input
                  id="code"
                  type="text"
                  placeholder="000000"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="text-center text-2xl tracking-widest rounded-[12px] border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  maxLength={6}
                  required
                />
              </div>

              <div className="text-sm text-gray-600 text-center">
                Vous n&apos;avez pas reçu le code ?{' '}
                <button type="button" className="text-blue-600 hover:text-blue-700 font-semibold">
                  Renvoyer
                </button>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full rounded-[12px] bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white font-semibold py-3 transition-all shadow-lg hover:shadow-xl"
              >
                Vérifier le code
              </Button>
            </form>
          )}

          {/* Step 3: Reset Password */}
          {step === 'reset' && (
            <form onSubmit={handleResetSubmit} className="space-y-6">
              {/* New Password Field */}
              <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Nouveau mot de passe
                </label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="newPassword"
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="pl-10 pr-10 rounded-[12px] border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password Field */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirmer le mot de passe
                </label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10 pr-10 rounded-[12px] border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full rounded-[12px] bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white font-semibold py-3 transition-all shadow-lg hover:shadow-xl"
              >
                Réinitialiser le mot de passe
              </Button>
            </form>
          )}

          {/* Back to Login Link */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center">
            <Link href="/login" className="text-blue-600 hover:text-blue-700 font-semibold text-sm">
              Retour à la connexion
            </Link>
          </div>
        </div>

        {/* Additional Info */}
        <p className="text-center text-xs text-gray-500 mt-8">
          Vos données sont sécurisées avec le chiffrement de niveau militaire.
        </p>
      </div>
    </div>
  );
}
