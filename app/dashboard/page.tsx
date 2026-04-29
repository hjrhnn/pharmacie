'use client';

import { useState } from 'react';
import { Calendar, TrendingUp, AlertCircle, Lightbulb, Plus, BarChart3, Clock, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AppSidebar } from '@/components/app-sidebar';

export default function DashboardPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Mock data for recent interactions
  const recentInteractions = [
    { id: 1, drugs: 'Paracétamol + Ibuprofène', date: '2024-04-08', riskLevel: 'Moderate' },
    { id: 2, drugs: 'Amoxicilline + Acide Clavulanique', date: '2024-04-07', riskLevel: 'Low' },
    { id: 3, drugs: 'Metformine + Atorvastatine', date: '2024-04-06', riskLevel: 'Low' },
    { id: 4, drugs: 'Lisinopril + Hydrochlorothiazide', date: '2024-04-05', riskLevel: 'Low' },
  ];

  // Mock data for insights
  const frequentCombinations = [
    'Paracétamol + antibiotiques (5 fois)',
    'Statines + bêtabloquants (4 fois)',
    'AINS + corticoïdes (3 fois)',
  ];

  // Mock data for stats
  const userStats = {
    totalAnalyses: 247,
    severeInteractions: 2,
    riskPercentage: 8,
    lastRiskLevel: 'Low',
  };

  const dailyTips = [
    'Évitez de mélanger l\'ibuprofène avec d\'autres anti-inflammatoires sans avis médical',
    'Les interactions entre alcool et certains antibiotiques peuvent être graves',
    'Prenez toujours vos médicaments aux heures prescrites pour une efficacité optimale',
    'Consultez votre pharmacien avant d\'ajouter un supplément à votre traitement',
  ];

  const getTipOfDay = () => {
    const dayOfYear = Math.floor((selectedDate.getTime() - new Date(selectedDate.getFullYear(), 0, 0).getTime()) / 86400000);
    return dailyTips[dayOfYear % dailyTips.length];
  };

  const getRiskColor = (level: string) => {
    switch(level) {
      case 'High':
        return 'text-red-600';
      case 'Moderate':
        return 'text-yellow-600';
      default:
        return 'text-green-600';
    }
  };

  const getRiskBgColor = (level: string) => {
    switch(level) {
      case 'High':
        return 'bg-red-100';
      case 'Moderate':
        return 'bg-yellow-100';
      default:
        return 'bg-green-100';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 pb-12">
      <AppSidebar />
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-xl border-b border-white/50 bg-white/80 ml-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Tableau de Bord</h1>
              <p className="text-gray-600 mt-1">Bienvenue dans votre espace de gestion médicale</p>
            </div>
            <Button
              className="rounded-[12px] bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white font-semibold gap-2"
              onClick={() => console.log('New verification')}
            >
              <Plus size={20} />
              Nouvelle Vérification
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ml-20">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {/* Total Analyses */}
          <div className="rounded-[16px] p-6 bg-white border border-gray-100 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Analyses Totales</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{userStats.totalAnalyses}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <BarChart3 className="text-blue-600" size={24} />
              </div>
            </div>
          </div>

          {/* Severe Interactions */}
          <div className="rounded-[16px] p-6 bg-white border border-gray-100 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Interactions Graves</p>
                <p className="text-3xl font-bold text-red-600 mt-2">{userStats.severeInteractions}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center">
                <AlertCircle className="text-red-600" size={24} />
              </div>
            </div>
          </div>

          {/* Risk Percentage */}
          <div className="rounded-[16px] p-6 bg-white border border-gray-100 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Taux de Risque</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{userStats.riskPercentage}%</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-yellow-100 flex items-center justify-center">
                <TrendingUp className="text-yellow-600" size={24} />
              </div>
            </div>
          </div>

          {/* Last Risk Level */}
          <div className="rounded-[16px] p-6 bg-white border border-gray-100 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Dernier Niveau</p>
                <p className={`text-3xl font-bold mt-2 ${getRiskColor(userStats.lastRiskLevel)}`}>
                  {userStats.lastRiskLevel}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                <Activity className="text-green-600" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Calendar */}
          <div className="lg:col-span-2 rounded-[20px] p-6 bg-white border border-gray-100 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar size={24} className="text-blue-600" />
              Calendrier
            </h2>
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-[12px] p-8">
              <div className="text-center">
                <p className="text-gray-600 mb-4">
                  {selectedDate.toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
                <div className="bg-white rounded-[12px] p-6 shadow-sm">
                  <p className="text-gray-600 text-sm">Aucun rendez-vous prévu aujourd&apos;hui</p>
                </div>
              </div>
            </div>
          </div>

          {/* Daily Tip */}
          <div className="rounded-[20px] p-6 bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg text-white">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Lightbulb size={24} />
              Conseil du Jour
            </h2>
            <p className="text-sm leading-relaxed">
              {getTipOfDay()}
            </p>
          </div>
        </div>

        {/* Insights and History Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Intelligent Insights */}
          <div className="rounded-[20px] p-6 bg-white border border-gray-100 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Insights Intelligents</h2>
            <div className="space-y-3">
              {frequentCombinations.map((combo, index) => (
                <div key={index} className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-[12px] border border-blue-100">
                  <p className="text-gray-800 font-medium">{combo}</p>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              className="w-full mt-4 rounded-[12px] border-blue-300 text-blue-600 hover:bg-blue-50"
              onClick={() => console.log('View all insights')}
            >
              Voir tous les insights
            </Button>
          </div>

          {/* Recent Interactions */}
          <div className="rounded-[20px] p-6 bg-white border border-gray-100 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Clock size={24} className="text-blue-600" />
              Interactions Récentes
            </h2>
            <div className="space-y-3">
              {recentInteractions.slice(0, 4).map((interaction) => (
                <div key={interaction.id} className="p-4 border border-gray-100 rounded-[12px] hover:border-blue-200 transition">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{interaction.drugs}</p>
                      <p className="text-xs text-gray-500 mt-1">{interaction.date}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRiskBgColor(interaction.riskLevel)} ${getRiskColor(interaction.riskLevel)}`}>
                      {interaction.riskLevel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              className="w-full mt-4 rounded-[12px] border-blue-300 text-blue-600 hover:bg-blue-50"
              onClick={() => console.log('View all interactions')}
            >
              Voir l&apos;historique complet
            </Button>
          </div>
        </div>

        {/* Alert Banner (if needed) */}
        {userStats.severeInteractions > 0 && (
          <div className="mt-8 p-6 rounded-[16px] bg-gradient-to-r from-red-50 to-red-100 border border-red-200">
            <div className="flex items-start gap-4">
              <AlertCircle className="text-red-600 flex-shrink-0 mt-1" size={24} />
              <div>
                <h3 className="font-bold text-red-900 text-lg">⚠️ Interaction Grave Détectée</h3>
                <p className="text-red-800 mt-2">
                  Une interaction grave a été identifiée dans votre historique récent. Veuillez consulter un professionnel de santé pour une évaluation complète.
                </p>
                <Button
                  className="mt-4 rounded-[12px] bg-red-600 hover:bg-red-700 text-white font-semibold"
                  onClick={() => console.log('View alert details')}
                >
                  Voir les détails
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
