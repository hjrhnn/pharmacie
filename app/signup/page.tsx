'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, Mail, Lock, Eye, EyeOff, User, Building2, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [signupType] = useState<'email'>('email');
  const [step, setStep] = useState<'form' | 'verification'>('form');
  const [verificationCode, setVerificationCode] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    clinicName: 'Pharmacie Guergouri Katia',
    password: '',
    confirmPassword: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setErrorMsg('Veuillez entrer une adresse e-mail valide');
      return;
    }

    const domain = formData.email.split('@')[1]?.toLowerCase();
    const commonTypos = [
      'gmai.com', 'gmal.com', 'gamil.com', 'gmil.com', 'gmail.con', 'gmail.co', 'gmail.cm',
      'hotmai.com', 'hotmal.com', 'hormail.com',
      'yaho.com', 'yahooo.com', 'yahou.com',
      'outlok.com'
    ];
    if (domain && commonTypos.includes(domain)) {
      setErrorMsg(`Veuillez vérifier votre adresse e-mail`);
      return;
    }

    if (formData.password.length < 8) {
      setErrorMsg('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Les mots de passe ne correspondent pas');
      return;
    }
    setErrorMsg('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loginType: 'email',
          credential: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
          clinicName: formData.clinicName
        })
      });

      if (!res.ok) {
        const data = await res.json();
        setErrorMsg(data.detail || 'Erreur lors de l\'inscription');
        return;
      }

      const data = await res.json();
      // Move to verification step
      setStep('verification');
    } catch (err) {
      setErrorMsg('Erreur de connexion au serveur');
    }
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/auth/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          credential: formData.email,
          code: verificationCode
        })
      });

      if (!res.ok) {
        const data = await res.json();
        setErrorMsg(data.detail || 'Code incorrect');
        return;
      }

      const data = await res.json();
      localStorage.setItem('token', data.access_token);

      // Redirect to dashboard after successful verification
      router.push('/dashboard');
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
        <Link href="/" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8">
          <ChevronRight size={16} className="rotate-180" />
          <span>Retour</span>
        </Link>

        {/* Signup Card */}
        <div
          className="rounded-[24px] p-8 backdrop-blur-2xl border border-white/20 shadow-2xl max-h-[90vh] overflow-y-auto"
          style={{
            background: 'rgba(255, 255, 255, 0.15)',
            boxShadow: 'inset 0px 2px 4px rgba(255, 255, 255, 0.3), 0 8px 32px rgba(31, 38, 135, 0.2)',
          }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'var(--font-fustat)' }}>
              {step === 'form' ? 'Creer un compte ' : 'Confirmer votre compte'}
            </h1>
            <p className="text-gray-600">
              {step === 'form'
                ? 'Créez votre compte MediCare gratuitement'
                : `Entrez le code que nous avons envoyé à ${formData.email}`}
            </p>
          </div>

          {step === 'form' && (
            <>

              {/* Error Message */}
              {errorMsg && (
                <div className="mb-4 p-3 rounded-[12px] bg-red-50 border border-red-200 text-red-600 text-sm">
                  {errorMsg}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* First Name Field */}
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                    Prénom
                  </label>
                  <div className="relative">
                    <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="firstName"
                      name="firstName"
                      type="text"
                      placeholder="Jean"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="pl-10 rounded-[12px] border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                {/* Last Name Field */}
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                    Nom
                  </label>
                  <div className="relative">
                    <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="lastName"
                      name="lastName"
                      type="text"
                      placeholder="Dupont"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="pl-10 rounded-[12px] border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                {/* Clinic Name Field */}
                <div>
                  <label htmlFor="clinicName" className="block text-sm font-medium text-gray-700 mb-2">
                    Nom de la Pharmacie
                  </label>
                  <div className="relative">
                    <Building2 size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="clinicName"
                      name="clinicName"
                      type="text"
                      value={formData.clinicName}
                      className="pl-10 rounded-[12px] border-gray-300 bg-gray-50 text-gray-500 cursor-not-allowed"
                      readOnly
                    />
                  </div>
                </div>

                {/* Email Field */}
                <div>
                  <label htmlFor="credential" className="block text-sm font-medium text-gray-700 mb-2">
                    Adresse Email
                  </label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="credential"
                      name="email"
                      type="email"
                      placeholder="vous@exemple.com"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="pl-10 rounded-[12px] border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                    Mot de passe
                  </label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="pl-10 pr-10 rounded-[12px] border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      required
                      minLength={8}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className="pl-10 pr-10 rounded-[12px] border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      required
                      minLength={8}
                      autoComplete="new-password"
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

                {/* Terms Checkbox */}
                <div className="flex items-start gap-3 pt-2">
                  <input
                    type="checkbox"
                    id="terms"
                    required
                    className="mt-1 rounded border-gray-300"
                  />
                  <label htmlFor="terms" className="text-sm text-gray-600">
                    J&apos;accepte les{' '}
                    <Link href="/terms" className="text-blue-600 hover:text-blue-700">
                      conditions d&apos;utilisation
                    </Link>{' '}
                    et la{' '}
                    <Link href="/privacy" className="text-blue-600 hover:text-blue-700">
                      politique de confidentialité
                    </Link>
                  </label>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full rounded-[12px] bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white font-semibold py-3 mt-6 transition-all shadow-lg hover:shadow-xl"
                >
                  Créer mon compte
                </Button>
              </form>

              {/* Divider */}
              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">ou</span>
                </div>
              </div>

              {/* Login Link */}
              <p className="text-center text-gray-600">
                Vous avez déjà un compte ?{' '}
                <Link href="/login" className="text-blue-600 hover:text-blue-700 font-semibold">
                  Se connecter
                </Link>
              </p>
            </>
          )}

          {step === 'verification' && (
            <>
              {/* Progress Indicator */}
              <div className="flex items-center justify-center gap-2 mb-8">
                <div className="w-2 h-2 rounded-full bg-gray-300" />
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <div className="w-2 h-2 rounded-full bg-gray-300" />
              </div>

              {/* Verification Form */}
              <form onSubmit={handleVerificationSubmit} className="space-y-4">
                {/* Code Input Fields */}
                <div>
                  <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-2">
                    Code de vérification
                  </label>
                  <p className="text-xs text-gray-500 mb-3">
                    Entrez le code à 6 chiffres envoyé à {formData.email}
                  </p>
                  <Input
                    id="code"
                    type="text"
                    placeholder="000000"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    maxLength={6}
                    className="text-center text-2xl font-bold tracking-widest rounded-[12px] border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                </div>

                {/* Verify Button */}
                <Button
                  type="submit"
                  disabled={verificationCode.length !== 6}
                  className="w-full rounded-[12px] bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white font-semibold py-3 mt-6 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Vérifier le code
                </Button>

                {/* Resend Code */}
                <p className="text-center text-sm text-gray-600 mt-4">
                  Vous n&apos;avez pas reçu le code ?{' '}
                  <button
                    type="button"
                    className="text-blue-600 hover:text-blue-700 font-semibold"
                    onClick={() => {
                      // Handle resend logic
                      console.log('Resending code to', formData.email);
                    }}
                  >
                    Renvoyer
                  </button>
                </p>

                {/* Back Button */}
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="w-full text-center text-blue-600 hover:text-blue-700 font-medium text-sm py-2 transition"
                >
                  Retour
                </button>
              </form>
            </>
          )}
        </div>

        {/* Additional Info */}
        <p className="text-center text-xs text-gray-500 mt-8">
          Nous protégeons vos données avec le chiffrement de niveau militaire.
        </p>
      </div>
    </div>
  );
}
