'use client';

import Link from 'next/link';
import { ArrowLeft, Calendar, TrendingUp, Home, History, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AppSidebar } from '@/components/app-sidebar';

export default function HistoryPage() {
  const interactionHistory = [
    { date: '2024-04-08', interactions: 2, score: 35, medications: 'Paracétamol, Ibuprofène' },
    { date: '2024-04-05', interactions: 1, score: 25, medications: 'Paracétamol' },
    { date: '2024-04-01', interactions: 3, score: 52, medications: 'Paracétamol, Ibuprofène, Aspirine' },
    { date: '2024-03-28', interactions: 0, score: 15, medications: 'Paracétamol' },
  ];

  const frequencyData = [
    { medication: 'Paracétamol', frequency: 12, percentage: 85 },
    { medication: 'Ibuprofène', frequency: 8, percentage: 57 },
    { medication: 'Aspirine', frequency: 5, percentage: 36 },
    { medication: 'Amoxicilline', frequency: 3, percentage: 21 },
  ];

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
                  <div key={index} className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 transition cursor-pointer">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="text-blue-500" size={18} />
                        <span className="font-medium text-gray-900">{item.date}</span>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        item.score < 30 ? 'bg-green-100 text-green-700' :
                        item.score < 70 ? 'bg-orange-100 text-orange-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        Score: {item.score}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{item.medications}</p>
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
      </main>
    </div>
  );
}
