'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight, Star, Heart, Zap, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';


export default function Home() {
  const [scrollY, setScrollY] = useState(0);

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Background Gradient Glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute top-0 left-0 w-[600px] h-[600px] rounded-full blur-3xl opacity-30"
          style={{
            background: 'radial-gradient(circle, #60B1FF 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute top-0 left-[100px] w-[500px] h-[500px] rounded-full blur-3xl opacity-20"
          style={{
            background: 'radial-gradient(circle, #319AFF 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Navbar */}
      <nav className="fixed top-[30px] left-1/2 -translate-x-1/2 z-50 w-fit">
        <div
          className="flex items-center gap-8 px-6 py-4 rounded-[16px]"
          style={{
            background: 'rgba(255, 255, 255, 0.3)',
            backdropFilter: 'blur(50px)',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            boxShadow: 'inset 0px 4px 4px 0px rgba(255, 255, 255, 0.25)',
          }}
        >
          <div className="hidden md:flex items-center gap-8 text-sm">
            <a href="#accueil" className="hover:text-blue-600 transition font-medium">
              Accueil
            </a>
            <a href="#fonctionnalites" className="hover:text-blue-600 transition font-medium">
              Fonctionnalités
            </a>
            <a href="#contact" className="hover:text-blue-600 transition font-medium">
              Contact
            </a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button
                variant="outline"
                size="sm"
                className="rounded-[12px] text-blue-500 border-blue-300 hover:bg-blue-50/50"
              >
                Connexion
              </Button>
            </Link>
            <Link href="/signup">
              <Button
                size="sm"
                className="rounded-[12px] bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white font-medium transition-all"
              >
                S&apos;inscrire <ChevronRight size={16} />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 pt-32 pb-20">
        <div id="accueil" className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="flex flex-col gap-6">
            {/* Main Headline */}
            <h1
              className="text-5xl md:text-6xl font-bold leading-tight text-balance"
              style={{
                fontFamily: 'var(--font-fustat)',
                fontSize: '75px',
                lineHeight: '1.05',
                letterSpacing: '-2px',
              }}
            >
              Travaillez plus intelligemment
            </h1>

            {/* Subheadline */}
            <p
              className="text-lg text-gray-600 text-balance"
              style={{
                fontSize: '18px',
                letterSpacing: '-1px',
              }}
            >
              Gérez sans effort votre cabinet médical, collaborez avec votre équipe et améliorez les résultats pour vos patients avec notre plateforme intuitive.
            </p>

            {/* Primary CTA Button */}
            <div>
              <Link href="/signup">
                <Button
                  size="lg"
                  className="rounded-[16px] text-white font-semibold group transition-transform hover:scale-105"
                  style={{
                    background: 'rgba(0, 132, 255, 0.8)',
                    backdropFilter: 'blur(2px)',
                    boxShadow: 'inset 0px 4px 4px 0px rgba(255, 255, 255, 0.35)',
                  }}
                >
                  Commencer maintenant
                  <ChevronRight
                    size={20}
                    className="ml-2 group-hover:translate-x-1 transition"
                  />
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Content - Floating Healthcare Image */}
          <div className="relative h-[600px] flex items-center justify-center">
            <style>{`
              @keyframes float {
                0%, 100% {
                  transform: translateY(0px);
                }
                50% {
                  transform: translateY(-30px);
                }
              }
              .floating-image {
                animation: float 3s ease-in-out infinite;
              }
            `}</style>
            <div className="floating-image">
              <Image
                src="/healthcare.jpg"
                alt="Healthcare and Medical Services"
                width={450}
                height={450}
                className="drop-shadow-2xl"
                priority
              />
            </div>
          </div>
        </div>

        {/* Trusted By Section */}
        <div className="mt-20 pt-12 border-t border-gray-200">
          <p className="text-center text-sm text-gray-600 mb-8 font-medium">
            Approuvé par les meilleurs professionnels de santé
          </p>
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-[100px]">
            {['MedCare', 'HealthHub', 'CliniquePlus', 'VitaWell', 'ProSanté'].map(
              (logo, i) => (
                <div
                  key={i}
                  className="text-gray-400 font-semibold text-sm grayscale opacity-60 hover:opacity-100 transition"
                >
                  {logo}
                </div>
              ),
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="fonctionnalites" className="relative z-10 max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2
            className="text-4xl md:text-5xl font-bold mb-4 text-balance"
            style={{
              fontFamily: 'var(--font-fustat)',
              letterSpacing: '-1px',
            }}
          >
            Fonctionnalités Puissantes
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Tout ce dont vous avez besoin pour gérer votre pratique médicale efficacement
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="p-8 rounded-[20px] border border-gray-200 hover:border-blue-300 hover:shadow-lg transition">
            <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
              <Heart className="text-blue-600" size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Suivi Patients</h3>
            <p className="text-gray-600">
              Gérez les dossiers médicaux complets et l&apos;historique de vos patients en un seul endroit.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="p-8 rounded-[20px] border border-gray-200 hover:border-blue-300 hover:shadow-lg transition">
            <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
              <Zap className="text-blue-600" size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Rendez-vous Automatisés</h3>
            <p className="text-gray-600">
              Planifiez et gérez les rendez-vous avec rappels automatiques et notifications.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="p-8 rounded-[20px] border border-gray-200 hover:border-blue-300 hover:shadow-lg transition">
            <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
              <Users className="text-blue-600" size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Collaboration Équipe</h3>
            <p className="text-gray-600">
              Collaborez en temps réel avec votre équipe médicale pour une meilleure coordination.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="p-8 rounded-[20px] border border-gray-200 hover:border-blue-300 hover:shadow-lg transition">
            <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
              <Star className="text-blue-600" size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Rapports Détaillés</h3>
            <p className="text-gray-600">
              Générez des rapports analytics détaillés pour suivre la performance de votre cabinet.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="p-8 rounded-[20px] border border-gray-200 hover:border-blue-300 hover:shadow-lg transition">
            <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
              <Heart className="text-blue-600" size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Sécurité HIPAA</h3>
            <p className="text-gray-600">
              Données complètement sécurisées et conformes aux normes HIPAA.
            </p>
          </div>

          {/* Feature 6 */}
          <div className="p-8 rounded-[20px] border border-gray-200 hover:border-blue-300 hover:shadow-lg transition">
            <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
              <Zap className="text-blue-600" size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Support 24/7</h3>
            <p className="text-gray-600">
              Notre équipe de support est toujours disponible pour vous aider.
            </p>
          </div>
        </div>
      </div>

      {/* Contact Section */}
      <div id="contact" className="relative z-10 max-w-7xl mx-auto px-4 py-20">
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-[30px] p-12 md:p-16">
          <div className="max-w-2xl">
            <h2
              className="text-4xl md:text-5xl font-bold mb-4 text-balance"
              style={{
                fontFamily: 'var(--font-fustat)',
                letterSpacing: '-1px',
              }}
            >
              Prêt à transformer votre cabinet ?
            </h2>
            <p className="text-lg text-gray-700 mb-8">
              Rejoignez des milliers de professionnels de santé qui font confiance à MediCare.
            </p>
            <div className="flex flex-wrap gap-4">
            <Link href="/signup">
              <Button
                size="lg"
                className="rounded-[16px] bg-blue-400 hover:bg-blue-500 text-white font-semibold"
              >
                Commencer Gratuitement
              </Button>
            </Link>
            <a href="mailto:contact@medicare.fr">
              <Button
                size="lg"
                variant="outline"
                className="rounded-[16px] border-blue-400 text-blue-400 hover:bg-blue-50"
              >
                Nous Contacter
              </Button>
            </a>
            </div>
          </div>
        </div>

        {/* Footer Contact Info */}
        <div className="mt-16 border-t border-gray-200 pt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h4 className="font-bold mb-2">Email</h4>
              <a href="mailto:contact@medicare.fr" className="text-blue-600 hover:underline">
                contact@medicare.fr
              </a>
            </div>
            <div>
              <h4 className="font-bold mb-2">Téléphone</h4>
              <a href="tel:+33123456789" className="text-blue-600 hover:underline">
                +33 (1) 23 45 67 89
              </a>
            </div>
            <div>
              <h4 className="font-bold mb-2">Adresse</h4>
              <p className="text-gray-600">
                123 Avenue de la Santé<br />
                75001 Paris, France
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 border-t border-gray-200 py-8 mt-20">
        <div className="max-w-7xl mx-auto px-4">
          <p className="text-center text-gray-600">
            &copy; 2024 MediCare. Tous droits réservés.
          </p>
        </div>
      </footer>
    </div>
  );
}
