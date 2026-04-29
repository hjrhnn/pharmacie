'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Calendar, TrendingUp, Clock, X, AlertCircle, Check, Pill } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AppSidebar } from '@/components/app-sidebar';

export default function HistoryPage() {
  const [selectedItem, setSelectedItem] = useState<number | null>(null);

  const interactionHistory = [
    { 
      date: '2024-04-08', 
      time: '14:30',
      user: 'Dr. Jean Dupont',
      interactions: 2, 
      score: 35, 
      medications: 'Paracétamol, Ibuprofène',
      medicationsList: ['Paracétamol', 'Ibuprofène'],
      details: [
        { med1: 'Paracétamol', med2: 'Ibuprofène', severity: 'modéré', description: 'Risque d\'augmentation des effets indésirables gastro-intestinaux', recommendation: 'Espacer les prises ou utiliser un seul médicament' }
      ]
    },
    { 
      date: '2024-04-05', 
      time: '09:15',
      user: 'Dr. Marie Leclerc',
      interactions: 1, 
      score: 25, 
      medications: 'Paracétamol',
      medicationsList: ['Paracétamol'],
      details: [
        { med1: 'Paracétamol', med2: '', severity: 'bas', description: 'Aucune interaction détectée', recommendation: 'Peut être utilisé seul sans risque' }
      ]
    },
    { 
      date: '2024-04-01', 
      time: '16:45',
      user: 'Dr. Pierre Martin',
      interactions: 3, 
      score: 52, 
      medications: 'Paracétamol, Ibuprofène, Aspirine',
      medicationsList: ['Paracétamol', 'Ibuprofène', 'Aspirine'],
      details: [
        { med1: 'Paracétamol', med2: 'Ibuprofène', severity: 'modéré', description: 'Risque d\'augmentation des effets indésirables', recommendation: 'Ne pas combiner' },
        { med1: 'Paracétamol', med2: 'Aspirine', severity: 'élevé', description: 'Risque hémorragique', recommendation: 'Consultation médicale obligatoire' },
        { med1: 'Ibuprofène', med2: 'Aspirine', severity: 'critique', description: 'Risque très élevé de complications', recommendation: 'Strictement contre-indiqué' }
      ]
    },
    { 
      date: '2024-03-28', 
      time: '11:20',
      user: 'Dr. Sophie Bernard',
      interactions: 0, 
      score: 15, 
      medications: 'Paracétamol',
      medicationsList: ['Paracétamol'],
      details: []
    },
  ];

  const frequencyData = [
    { medication: 'Paracétamol', frequency: 12, percentage: 85 },
    { medication: 'Ibuprofène', frequency: 8, percentage: 57 },
    { medication: 'Aspirine', frequency: 5, percentage: 36 },
    { medication: 'Amoxicilline', frequency: 3, percentage: 21 },
  ];

  const getSeverityColor = (severity: string) => {
    const colors: Record<string, { bg: string; badge: string; border: string }> = {
      'bas': { bg: 'bg-green-50', badge: 'bg-green-200 text-green-800', border: 'border-green-200' },
      'modéré': { bg: 'bg-yellow-50', badge: 'bg-yellow-200 text-yellow-800', border: 'border-yellow-200' },
      'élevé': { bg: 'bg-orange-50', badge: 'bg-orange-200 text-orange-800', border: 'border-orange-200' },
      'critique': { bg: 'bg-red-50', badge: 'bg-red-200 text-red-800', border: 'border-red-200' },
    };
    return colors[severity] || colors['modéré'];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <AppSidebar />
      
      <main className="ml-20 p-8">
        <Link href="/dashboard" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8 font-medium">
          <ArrowLeft size={20} />
          Retour au Dashboard
        </Link>

        <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-8">Historique & Fréquence d&apos;Interactions</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left - History */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6 bg-white shadow-sm border-0">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Historique des Vérifications</h2>
              
              <div className="space-y-3">
                {interactionHistory.map((item, index) => (
                  <div 
                    key={index} 
                    onClick={() => setSelectedItem(index)}
                    className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition cursor-pointer bg-white"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Pill className="text-blue-500" size={18} />
                          <p className="font-semibold text-gray-900">{item.medicationsList.join(', ')}</p>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar size={14} />
                            {item.date}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock size={14} />
                            {item.time}
                          </div>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap ${
                        item.score < 30 ? 'bg-green-100 text-green-700' :
                        item.score < 70 ? 'bg-orange-100 text-orange-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        Score: {item.score}
                      </div>
                    </div>
                    <p className="text-xs text-gray-500">
                      {item.interactions === 0 ? 'Aucune interaction détectée' : `${item.interactions} interaction(s) détectée(s)`}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Trend Chart */}
            <Card className="p-6 bg-white shadow-sm border-0">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Tendance du Score de Risque</h3>
              
              <div className="h-48 flex items-end justify-around gap-2 px-4 py-8 bg-gray-50 rounded-lg">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-16 bg-gradient-to-t from-green-400 to-green-300 rounded"></div>
                  <span className="text-xs text-gray-600">28 Mar</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-32 bg-gradient-to-t from-orange-400 to-orange-300 rounded"></div>
                  <span className="text-xs text-gray-600">1 Avr</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-12 bg-gradient-to-t from-green-400 to-green-300 rounded"></div>
                  <span className="text-xs text-gray-600">5 Avr</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-20 bg-gradient-to-t from-orange-400 to-orange-300 rounded"></div>
                  <span className="text-xs text-gray-600">8 Avr</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Right - Frequency */}
          <div>
            <Card className="p-6 bg-white shadow-sm border-0 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Fréquence des Médicaments</h3>
              
              <div className="space-y-4">
                {frequencyData.map((item, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-gray-900">{item.medication}</p>
                      <p className="text-xs text-gray-600">{item.frequency}x</p>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full"
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-start gap-2">
                  <TrendingUp className="text-blue-600 flex-shrink-0 mt-1" size={18} />
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">Insight</p>
                    <p className="text-xs text-gray-700 mt-1">Le Paracétamol est votre médicament le plus utilisé</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Detail Modal */}
        {selectedItem !== null && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <Card className="bg-white shadow-lg border-0 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-8">
                {/* Header with Close Button */}
                <div className="flex items-start justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Détails de l&apos;Interaction</h2>
                  <button 
                    onClick={() => setSelectedItem(null)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <X size={24} className="text-gray-600" />
                  </button>
                </div>

                {/* User, Date, Time Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Professionnel</p>
                      <p className="font-semibold text-gray-900">{interactionHistory[selectedItem].user}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Date</p>
                      <p className="font-semibold text-gray-900">{interactionHistory[selectedItem].date}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Heure</p>
                      <p className="font-semibold text-gray-900">{interactionHistory[selectedItem].time}</p>
                    </div>
                  </div>
                </div>

                {/* Medications List */}
                <div className="mb-6">
                  <p className="text-sm font-semibold text-gray-900 mb-3">Médicaments vérifiés</p>
                  <div className="flex flex-wrap gap-2">
                    {interactionHistory[selectedItem].medicationsList.map((med, idx) => (
                      <span key={idx} className="inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
                        {med}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Interactions Details */}
                <div className="mb-6">
                  <p className="text-sm font-semibold text-gray-900 mb-4">Interactions détectées</p>
                  
                  {interactionHistory[selectedItem].details.length === 0 ? (
                    <div className="p-6 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
                      <Check className="text-green-600" size={24} />
                      <div>
                        <p className="font-semibold text-green-900">Aucune interaction détectée</p>
                        <p className="text-sm text-green-700 mt-1">La combinaison de ces médicaments semble sûre.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {interactionHistory[selectedItem].details.map((detail, idx) => {
                        const colors = getSeverityColor(detail.severity);
                        return (
                          <div key={idx} className={`p-4 ${colors.bg} border ${colors.border} rounded-lg`}>
                            <div className="flex items-start gap-3 mb-3">
                              <AlertCircle className="text-orange-500 flex-shrink-0 mt-1" size={20} />
                              <div>
                                <p className="font-semibold text-gray-900 mb-1">
                                  {detail.med1} {detail.med2 && `+ ${detail.med2}`}
                                </p>
                                <span className={`inline-block px-2 py-1 ${colors.badge} rounded text-xs font-semibold`}>
                                  Sévérité: {detail.severity}
                                </span>
                              </div>
                            </div>
                            <p className="text-sm text-gray-700 mb-3">
                              <span className="font-semibold">Description:</span> {detail.description}
                            </p>
                            <div className="bg-white bg-opacity-50 p-3 rounded border border-gray-200">
                              <p className="text-sm text-gray-800">
                                <span className="font-semibold">Recommandation:</span> {detail.recommendation}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Score Summary */}
                <div className="bg-gray-50 p-4 rounded-lg mb-6">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-900">Score de Risque Global</p>
                    <div className={`px-4 py-2 rounded-lg font-bold text-lg ${
                      interactionHistory[selectedItem].score < 30 ? 'bg-green-100 text-green-700' :
                      interactionHistory[selectedItem].score < 70 ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {interactionHistory[selectedItem].score}/100
                    </div>
                  </div>
                </div>

                {/* Close Button */}
                <Button 
                  onClick={() => setSelectedItem(null)}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white rounded-lg py-2"
                >
                  Fermer
                </Button>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
