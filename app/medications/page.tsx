'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Pill, ArrowLeft, Plus, Trash2, AlertTriangle, Home, Settings, LogOut, CheckCircle, AlertCircle, Clock, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AppSidebar } from '@/components/app-sidebar';

interface InteractionData {
  med1: string;
  med2: string;
  severity: 'faible' | 'modéré' | 'grave';
  explanation: string;
  effects: string[];
  recommendation: string;
  alternative: string;
  score: number;
}

interface SearchHistory {
  id: string;
  medications: string[];
  timestamp: number;
}

const AVAILABLE_MEDICATIONS = [
  'Paracétamol', 'Ibuprofène', 'Aspirine', 'Warfarine', 'Metformine', 'Atorvastatine',
  'Amoxicilline', 'Oméprazole', 'Amlodipine', 'Metoprolol', 'Clopidogrel', 'Losartan'
];

export default function CheckInteractionsPage() {
  const [medications, setMedications] = useState<string[]>(['Paracétamol', 'Ibuprofène']);
  const [newMed, setNewMed] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [interactions, setInteractions] = useState<InteractionData[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([]);

  const handleMedChange = (value: string) => {
    setNewMed(value);
    if (value.trim().length > 0) {
      const filtered = AVAILABLE_MEDICATIONS.filter(med =>
        med.toLowerCase().includes(value.toLowerCase()) && !medications.includes(med)
      );
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const addMedication = (medName: string = newMed) => {
    const cleanMed = medName.trim();
    if (cleanMed && medications.length < 3 && !medications.includes(cleanMed)) {
      const newMeds = [...medications, cleanMed];
      setMedications(newMeds);
      setNewMed('');
      setSuggestions([]);
      setShowSuggestions(false);
      setInteractions([]);
    }
  };

  const removeMedication = (index: number) => {
    setMedications(medications.filter((_, i) => i !== index));
    setInteractions([]);
  };

  const addToHistory = () => {
    if (medications.length >= 2) {
      const newHistory: SearchHistory = {
        id: Math.random().toString(36),
        medications: [...medications],
        timestamp: Date.now()
      };
      setSearchHistory([newHistory, ...searchHistory.slice(0, 9)]);
    }
  };

  const loadFromHistory = (meds: string[]) => {
    setMedications(meds);
    setNewMed('');
    setSuggestions([]);
    setShowSuggestions(false);
    setInteractions([]);
  };

  const clearHistory = () => {
    setSearchHistory([]);
  };

  // Base de données d'interactions médicamenteuses
  const interactionDatabase: Record<string, Record<string, InteractionData>> = {
    'Ibuprofène': {
      'Aspirine': {
        med1: 'Ibuprofène',
        med2: 'Aspirine',
        severity: 'modéré',
        explanation: 'Risque augmenté de saignement gastrique car les deux médicaments réduisent la protection de l\'estomac.',
        effects: ['Saignement gastrique', 'Ulcères', 'Indigestion sévère'],
        recommendation: '⚠️ Éviter ou prendre avec prudence sous surveillance médicale',
        alternative: 'Paracétamol',
        score: 6
      },
      'Warfarine': {
        med1: 'Ibuprofène',
        med2: 'Warfarine',
        severity: 'grave',
        explanation: 'Augmentation majeure du risque de saignement car l\'ibuprofène augmente l\'effet anticoagulant.',
        effects: ['Hémorragie sévère', 'Saignement excessif', 'Risque vital'],
        recommendation: '🚨 NE PAS ASSOCIER - Consultez immédiatement votre médecin',
        alternative: 'Paracétamol',
        score: 9
      },
      'Paracétamol': {
        med1: 'Ibuprofène',
        med2: 'Paracétamol',
        severity: 'faible',
        explanation: 'Risque léger de toxicité hépatique si prise prolongée à hautes doses.',
        effects: ['Douleur à l\'estomac légère'],
        recommendation: '✔️ Généralement sans danger, mais éviter usage prolongé simultané',
        alternative: 'Aucune alternative nécessaire',
        score: 2
      }
    },
    'Aspirine': {
      'Warfarine': {
        med1: 'Aspirine',
        med2: 'Warfarine',
        severity: 'grave',
        explanation: 'Augmentation du risque de saignement car les deux médicaments fluidifient le sang.',
        effects: ['Saignement excessif', 'Hémorragie', 'Complications graves'],
        recommendation: '🚨 NE PAS ASSOCIER - Consultation médicale obligatoire',
        alternative: 'Paracétamol',
        score: 8
      },
      'Ibuprofène': {
        med1: 'Aspirine',
        med2: 'Ibuprofène',
        severity: 'modéré',
        explanation: 'Risque augmenté de saignement gastrique car les deux médicaments réduisent la protection de l\'estomac.',
        effects: ['Saignement gastrique', 'Ulcères', 'Indigestion sévère'],
        recommendation: '⚠️ Éviter ou prendre avec prudence sous surveillance médicale',
        alternative: 'Paracétamol',
        score: 6
      }
    },
    'Paracétamol': {
      'Ibuprofène': {
        med1: 'Paracétamol',
        med2: 'Ibuprofène',
        severity: 'faible',
        explanation: 'Risque léger de toxicité hépatique si prise prolongée à hautes doses.',
        effects: ['Douleur à l\'estomac légère'],
        recommendation: '✔️ Généralement sans danger, mais éviter usage prolongé simultané',
        alternative: 'Aucune alternative nécessaire',
        score: 2
      }
    },
    'Warfarine': {
      'Aspirine': {
        med1: 'Warfarine',
        med2: 'Aspirine',
        severity: 'grave',
        explanation: 'Augmentation du risque de saignement car les deux médicaments fluidifient le sang.',
        effects: ['Saignement excessif', 'Hémorragie', 'Complications graves'],
        recommendation: '🚨 NE PAS ASSOCIER - Consultation médicale obligatoire',
        alternative: 'Paracétamol',
        score: 8
      },
      'Ibuprofène': {
        med1: 'Warfarine',
        med2: 'Ibuprofène',
        severity: 'grave',
        explanation: 'Augmentation majeure du risque de saignement car l\'ibuprofène augmente l\'effet anticoagulant.',
        effects: ['Hémorragie sévère', 'Saignement excessif', 'Risque vital'],
        recommendation: '🚨 NE PAS ASSOCIER - Consultez immédiatement votre médecin',
        alternative: 'Paracétamol',
        score: 9
      }
    }
  };

  const checkInteractions = () => {
    if (medications.length < 2) return;
    
    const newInteractions: InteractionData[] = [];
    
    // Vérifier toutes les paires de médicaments
    for (let i = 0; i < medications.length; i++) {
      for (let j = i + 1; j < medications.length; j++) {
        const med1 = medications[i];
        const med2 = medications[j];
        
        // Chercher l'interaction dans la base de données
        if (interactionDatabase[med1]?.[med2]) {
          newInteractions.push(interactionDatabase[med1][med2]);
        } else if (interactionDatabase[med2]?.[med1]) {
          newInteractions.push(interactionDatabase[med2][med1]);
        } else {
          // Pas d'interaction trouvée
          newInteractions.push({
            med1,
            med2,
            severity: 'faible',
            explanation: 'Aucune interaction majeure connue entre ces deux médicaments.',
            effects: [],
            recommendation: '✔️ Combinaison généralement sûre',
            alternative: 'Aucune alternative nécessaire',
            score: 0
          });
        }
      }
    }
    
    setInteractions(newInteractions);
    addToHistory();
  };

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case 'faible':
        return { label: 'Faible', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', icon: '🟢' };
      case 'modéré':
        return { label: 'Modéré', color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200', icon: '🟡' };
      case 'grave':
        return { label: 'Grave', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', icon: '🔴' };
      default:
        return { label: 'Inconnu', color: 'text-gray-600', bg: 'bg-gray-50', border: 'border-gray-200', icon: '⚪' };
    }
  };

  const getGlobalRisk = () => {
    if (interactions.length === 0) return null;
    const grave = interactions.filter(i => i.severity === 'grave').length;
    const modere = interactions.filter(i => i.severity === 'modéré').length;
    const faible = interactions.filter(i => i.severity === 'faible').length;
    
    return { grave, modere, faible, total: interactions.length };
  };

  const globalRisk = getGlobalRisk();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <AppSidebar />
      
      <main className="ml-20 p-8">
        <Link href="/dashboard" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8 font-medium">
          <ArrowLeft size={20} />
          Retour au Dashboard
        </Link>

        <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-8">Vérificateur d&apos;Interactions Médicamenteuses</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left - Input Section */}
          <div className="lg:col-span-3 space-y-6">
            {/* Input Card */}
            <div className="bg-white/20 backdrop-blur-xl rounded-3xl p-6 border border-white/30 shadow-xl animate-in fade-in duration-500">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Sélectionnez vos médicaments</h2>
              
              <div className="space-y-4">
                {/* Input avec autocomplétion */}
                <div className="relative">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Tapez un nom de médicament..."
                      value={newMed}
                      onChange={(e) => handleMedChange(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addMedication()}
                      className="flex-1"
                      disabled={medications.length >= 3}
                    />
                    <Button 
                      onClick={() => addMedication()} 
                      disabled={medications.length >= 3 || !newMed.trim()} 
                      className="bg-blue-500 hover:bg-blue-600 text-white disabled:bg-gray-400"
                    >
                      <Plus size={20} />
                    </Button>
                  </div>

                  {/* Suggestions Dropdown */}
                  {showSuggestions && suggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                      {suggestions.map((med) => (
                        <button
                          key={med}
                          onClick={() => addMedication(med)}
                          className="w-full text-left px-4 py-2 hover:bg-blue-50 transition border-b last:border-b-0"
                        >
                          <span className="flex items-center gap-2">
                            <Pill size={16} className="text-blue-500" />
                            <span className="text-gray-900">{med}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Compteur de médicaments */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Médicaments ajoutés</span>
                  <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                    medications.length === 0 ? 'bg-gray-100 text-gray-600' :
                    medications.length === 1 ? 'bg-blue-100 text-blue-700' :
                    medications.length === 2 ? 'bg-green-100 text-green-700' :
                    'bg-purple-100 text-purple-700'
                  }`}>
                    {medications.length} / 3
                  </span>
                </div>

                {/* Medications List - 3 slots */}
                <div className="grid grid-cols-3 gap-2">
                  {[0, 1, 2].map((index) => {
                    const med = medications[index];
                    return (
                      <div 
                        key={index}
                        className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center min-h-24 transition ${
                          med 
                            ? 'bg-blue-50 border-blue-300 shadow-md' 
                            : 'bg-gray-50 border-dashed border-gray-300'
                        }`}
                      >
                        {med ? (
                          <div className="text-center w-full space-y-2">
                            <Pill className="text-blue-500 mx-auto" size={20} />
                            <p className="font-semibold text-gray-900 text-sm break-words">{med}</p>
                            <button
                              onClick={() => removeMedication(index)}
                              className="text-red-500 hover:text-red-700 transition mx-auto"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-500">Vide</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Check Button */}
            <Button
              onClick={checkInteractions}
              disabled={medications.length < 2}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white h-12 text-lg"
            >
              Vérifier les Interactions
            </Button>

            {/* Global Summary */}
            {globalRisk && (
              <div className="bg-white/20 backdrop-blur-xl rounded-3xl p-6 border border-white/30 shadow-xl animate-in fade-in duration-500">
                <div className="flex items-center gap-3 mb-4">
                  <AlertTriangle className="text-orange-600" size={24} />
                  <h3 className="text-xl font-semibold text-gray-900">{globalRisk.total} interaction{globalRisk.total > 1 ? 's' : ''} détectée{globalRisk.total > 1 ? 's' : ''}</h3>
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                    <p className="text-red-600 text-sm font-semibold">{globalRisk.grave} Grave</p>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                    <p className="text-orange-600 text-sm font-semibold">{globalRisk.modere} Modérée</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-green-600 text-sm font-semibold">{globalRisk.faible} Faible</p>
                  </div>
                </div>
              </div>
            )}

            {/* Detailed Results - Cartes structurées */}
            {interactions.length > 0 && (
              <div className="space-y-4 animate-in fade-in duration-500">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <AlertTriangle size={24} />
                  Détail des interactions
                </h3>
                
                {interactions.map((interaction, idx) => {
                  const style = getSeverityStyle(interaction.severity);
                  return (
                    <div key={idx} className={`${style.bg} border-2 ${style.border} rounded-2xl overflow-hidden shadow-lg`}>
                      {/* Header - Title & Severity */}
                      <div className="p-4 border-b border-inherit">
                        <div className="flex items-center gap-3">
                          <div className="text-3xl">{style.icon}</div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-lg font-bold text-gray-900">{interaction.med1}</span>
                              <span className="text-gray-500 font-medium">+</span>
                              <span className="text-lg font-bold text-gray-900">{interaction.med2}</span>
                            </div>
                            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold ${style.color} bg-white/50`}>
                              {style.label.toUpperCase()}
                            </span>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-600">Score</p>
                            <p className={`text-2xl font-bold ${style.color}`}>{interaction.score}/10</p>
                          </div>
                        </div>
                      </div>

                      {/* Content Grid */}
                      <div className="p-4 space-y-3">
                        {/* Explanation */}
                        <div className="p-3 bg-white/40 rounded-lg">
                          <p className="text-sm text-gray-700"><strong>Description :</strong></p>
                          <p className="text-sm text-gray-700 mt-1">{interaction.explanation}</p>
                        </div>

                        {/* Risk Bar */}
                        <div className="p-3 bg-white/40 rounded-lg">
                          <p className="text-xs text-gray-600 mb-2">Niveau de risque</p>
                          <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${
                                interaction.score <= 3 ? 'bg-green-500' : 
                                interaction.score <= 7 ? 'bg-orange-500' : 
                                'bg-red-500'
                              }`}
                              style={{ width: `${(interaction.score / 10) * 100}%` }}
                            />
                          </div>
                        </div>

                        {/* Effects */}
                        {interaction.effects.length > 0 && (
                          <div className="p-3 bg-red-100/50 rounded-lg border border-red-200/50">
                            <p className="text-xs font-bold text-gray-900 mb-2">⚠️ Effets possibles :</p>
                            <div className="space-y-1">
                              {interaction.effects.map((effect, i) => (
                                <p key={i} className="text-sm text-gray-700">• {effect}</p>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Recommendation */}
                        <div className={`p-3 rounded-lg ${
                          interaction.severity === 'grave' ? 'bg-red-100/50 border border-red-200/50' :
                          interaction.severity === 'modéré' ? 'bg-orange-100/50 border border-orange-200/50' :
                          'bg-green-100/50 border border-green-200/50'
                        }`}>
                          <p className="text-xs font-bold text-gray-900 mb-2">💡 Recommandation :</p>
                          <p className="text-sm text-gray-900 font-medium">{interaction.recommendation}</p>
                        </div>

                        {/* Alternative */}
                        {interaction.alternative !== 'Aucune alternative nécessaire' && (
                          <div className="p-3 rounded-lg bg-blue-100/50 border border-blue-200/50">
                            <p className="text-xs font-bold text-gray-900 mb-2">🔄 Alternative :</p>
                            <p className="text-sm text-gray-900">
                              Remplacer <span className="font-bold text-red-600">{interaction.med1}</span> par{' '}
                              <span className="font-bold text-green-600">{interaction.alternative}</span>
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right - Summary & History Panel */}
          <div className="space-y-6">
            {/* Summary Card */}
            <div className="bg-white/20 backdrop-blur-xl rounded-3xl p-6 border border-white/30 shadow-xl sticky top-8 animate-in fade-in duration-500">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Résumé</h3>
              
              <div className="space-y-3">
                {interactions.length > 0 ? (
                  <>
                    <div className="p-3 bg-white/50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Interactions</p>
                      <p className="text-2xl font-bold text-blue-600">{interactions.length}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className={`p-2 rounded-lg ${globalRisk?.grave ? 'bg-red-100' : 'bg-gray-100'}`}>
                        <p className="text-xs text-gray-600">Graves</p>
                        <p className="text-xl font-bold text-red-600">{globalRisk?.grave || 0}</p>
                      </div>
                      <div className={`p-2 rounded-lg ${globalRisk?.modere ? 'bg-orange-100' : 'bg-gray-100'}`}>
                        <p className="text-xs text-gray-600">Modérées</p>
                        <p className="text-xl font-bold text-orange-600">{globalRisk?.modere || 0}</p>
                      </div>
                      <div className={`p-2 rounded-lg ${globalRisk?.faible ? 'bg-green-100' : 'bg-gray-100'}`}>
                        <p className="text-xs text-gray-600">Faibles</p>
                        <p className="text-xl font-bold text-green-600">{globalRisk?.faible || 0}</p>
                      </div>
                    </div>

                    <div className="p-3 bg-yellow-100/50 rounded-lg border border-yellow-200 mt-4">
                      <p className="text-xs font-semibold text-yellow-900 flex items-center gap-2">
                        <AlertCircle size={16} />
                        Consultez votre médecin
                      </p>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-gray-600 text-center py-4">Ajoutez au moins 2 médicaments et vérifiez</p>
                )}
              </div>
            </div>

            {/* History Card */}
            <div className="bg-white/20 backdrop-blur-xl rounded-3xl p-6 border border-white/30 shadow-xl animate-in fade-in duration-500">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Clock size={20} />
                  Historique
                </h3>
                {searchHistory.length > 0 && (
                  <button 
                    onClick={clearHistory}
                    className="text-xs text-red-600 hover:text-red-700 font-semibold"
                  >
                    Effacer
                  </button>
                )}
              </div>
              
              <div className="space-y-2">
                {searchHistory.length === 0 ? (
                  <p className="text-sm text-gray-600 text-center py-4">Aucun historique</p>
                ) : (
                  searchHistory.map((history) => (
                    <button
                      key={history.id}
                      onClick={() => loadFromHistory(history.medications)}
                      className="w-full text-left p-3 bg-white/50 hover:bg-blue-100/50 rounded-lg transition border border-transparent hover:border-blue-200"
                    >
                      <p className="text-xs text-gray-600 mb-1">
                        {new Date(history.timestamp).toLocaleTimeString()}
                      </p>
                      <p className="text-sm font-medium text-gray-900 line-clamp-2">
                        {history.medications.join(' + ')}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
