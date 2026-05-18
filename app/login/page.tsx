'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, Mail, Lock, Eye, EyeOff, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loginType] = useState<'email'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMsg('Veuillez entrer une adresse e-mail valide');
      return;
    }

    const domain = email.split('@')[1]?.toLowerCase();
    const commonTypos = [
      'gmai.com', 'gmal.com', 'gamil.com', 'gmil.com', 'gmail.con', 'gmail.co', 'gmail.cm',
      'hotmai.com', 'hotmal.com', 'hormail.com',
      'yaho.com', 'yahooo.com', 'yahou.com',
      'outlok.com'
    ];
    if (domain && commonTypos.includes(domain)) {
      setErrorMsg(`Veuillez vérifier votre adresse e-mail `);
      return;
    }

    setErrorMsg('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loginType: 'email',
          credential: email,
          password
        })
      });

      if (!res.ok) {
        const data = await res.json();
        setErrorMsg(data.detail || 'Erreur lors de la connexion');
        return;
      }

      const data = await res.json();
      localStorage.setItem('token', data.access_token);

      // Redirect to dashboard after successful login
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

        {/* Login Card */}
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
              Connexion
            </h1>
            <p className="text-gray-600">
              Connectez-vous à votre compte MediCare
            </p>
          </div>

          {/* Login Type Tabs */}
          <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-[12px]">
            <button
              className="flex-1 py-2 px-4 rounded-[10px] font-medium transition bg-white text-blue-600 shadow-sm"
            >
              <Mail size={16} className="inline mr-2" />
              Email
            </button>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="mb-4 p-3 rounded-[12px] bg-red-50 border border-red-200 text-red-600 text-sm">
              {errorMsg}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label htmlFor="credential" className="block text-sm font-medium text-gray-700 mb-2">
                Adresse Email
              </label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input
                  id="credential"
                  type="email"
                  placeholder="vous@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 rounded-[12px] border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  required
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

            {/* Forgot Password Link */}
            <div className="flex justify-end">
              <Link href="/forgot-password" className="text-sm text-blue-600 hover:text-blue-700">
                Mot de passe oublié ?
              </Link>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full rounded-[12px] bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white font-semibold py-3 transition-all shadow-lg hover:shadow-xl"
            >
              Se connecter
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

          {/* Sign Up Link */}
          <p className="text-center text-gray-600">
            Pas encore de compte ?{' '}
            <Link href="/signup" className="text-blue-600 hover:text-blue-700 font-semibold">
              S&apos;inscrire
            </Link>
          </p>
        </div>

        {/* Additional Info */}
        <p className="text-center text-xs text-gray-500 mt-8">
          En vous connectant, vous acceptez nos conditions d&apos;utilisation et notre politique de confidentialité.
        </p>
      </div>
    </div>
  );
}
