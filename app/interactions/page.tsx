'use client';

import { useState, useMemo } from 'react';
import { Heart, Search, Bell, User, Pill, AlertCircle, ArrowLeft, Plus, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { AppSidebar } from '@/components/app-sidebar';
import { getSuggestions, checkInteractions, getContraindications, getAlternatives, autoCorrectMedication } from '@/lib/search-utils';
import { findMedicationByName } from '@/lib/medications-db';

export default function InteractionsPage() {
  const [medications, setMedications] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [interactions, setInteractions] = useState<{ med1: string; med2: string; severity: string; description: string; recommendation: string }[]>([]);
  const [autoCorrectSuggestion, setAutoCorrectSuggestion] = useState<string | null>(null);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState<number>(-1);

  // Get suggestions for autocomplete
  const suggestions = useMemo(() => {
    if (!inputValue.trim()) return [];
    return getSuggestions(inputValue, 5);
  }, [inputValue]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.currentTarget.value;
    setInputValue(value);
    setSelectedSuggestionIndex(-1);

    // Check if medication exists, if not suggest autocorrection
    if (value.trim()) {
      const med = findMedicationByName(value);
      if (!med && suggestions.length === 0) {
        const suggestion = autoCorrectMedication(value);
        setAutoCorrectSuggestion(suggestion);
      } else {
        setAutoCorrectSuggestion(null);
      }
    } else {
      setAutoCorrectSuggestion(null);
    }
  };

  const addMedication = (medName: string = inputValue.trim()) => {
    if (!medName) return;

    const med = findMedicationByName(medName);
    if (!med) {
      const corrected = autoCorrectMedication(medName);
      if (corrected) {
        addMedication(corrected);
        return;
      }
      alert('Médicament non trouvé. Vérifiez l\'orthographe.');
      return;
    }

    if (medications.length < 5 && !medications.includes(med.name)) {
      setMedications([...medications, med.name]);
      setInputValue('');
      setAutoCorrectSuggestion(null);
      setSelectedSuggestionIndex(-1);
    }
  };

  const removeMedication = (index: number) => {
    setMedications(medications.filter((_, i) => i !== index));
  };

  const checkInteractionsBtn = () => {
    const newInteractions: typeof interactions = [];
    
    for (let i = 0; i < medications.length; i++) {
      for (let j = i + 1; j < medications.length; j++) {
        const result = checkInteractions(medications[i], medications[j]);
        if (result?.hasInteraction && result.interaction) {
          newInteractions.push({
            med1: result.medication1,
            med2: result.medication2,
            severity: result.interaction.severity,
            description: result.interaction.description,
            recommendation: result.interaction.recommendation,
          });
        }
      }
    }

    setInteractions(newInteractions);
  };

  const handleSuggestionClick = (suggestion: string) => {
    addMedication(suggestion);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50">
      <AppSidebar />

      {/* Main Content */}
      <main className="ml-20 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition">
                <ArrowLeft size={20} className="text-gray-600" />
              </button>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Vérificateur d&apos;Interactions</h1>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">
              <Bell size={20} />
            </button>
            <button className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
              J
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Input Card */}
            <Card className="p-8 bg-white shadow-sm border-0">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Ajouter vos Médicaments</h2>
              
              <div className="space-y-4 mb-6">
                <div className="relative flex-1">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        placeholder="Entrez le nom du médicament..."
                        value={inputValue}
                        onChange={handleInputChange}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            if (selectedSuggestionIndex >= 0) {
                              handleSuggestionClick(suggestions[selectedSuggestionIndex]);
                            } else {
                              addMedication();
                            }
                          } else if (e.key === 'ArrowDown') {
                            setSelectedSuggestionIndex(Math.min(selectedSuggestionIndex + 1, suggestions.length - 1));
                          } else if (e.key === 'ArrowUp') {
                            setSelectedSuggestionIndex(Math.max(selectedSuggestionIndex - 1, -1));
                          }
                        }}
                        className="flex-1 rounded-lg"
                      />
                      {/* Autocomplete Suggestions Dropdown */}
                      {suggestions.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                          {suggestions.map((suggestion, index) => (
                            <button
                              key={index}
                              onClick={() => handleSuggestionClick(suggestion)}
                              className={`w-full text-left px-4 py-2 hover:bg-blue-50 transition ${
                                index === selectedSuggestionIndex ? 'bg-blue-100' : ''
                              } ${index === 0 ? 'rounded-t-lg' : ''} ${index === suggestions.length - 1 ? 'rounded-b-lg' : ''}`}
                            >
                              <div className="font-medium text-gray-900">{suggestion}</div>
                              <div className="text-xs text-gray-500">Cliquez ou appuyez sur Entrée</div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <Button onClick={() => addMedication()} className="bg-blue-500 hover:bg-blue-600 text-white rounded-lg">
                      <Plus size={20} />
                    </Button>
                  </div>

                  {/* Auto-correction suggestion */}
                  {autoCorrectSuggestion && !findMedicationByName(inputValue) && (
                    <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="text-sm text-gray-700">
                        Voulez-vous dire <span className="font-semibold text-amber-700">{autoCorrectSuggestion}</span>?
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => addMedication(autoCorrectSuggestion)}
                          className="ml-2 text-amber-600 hover:text-amber-700 hover:bg-amber-100"
                        >
                          Oui
                        </Button>
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Added Medications */}
              <div className="mb-6">
                <p className="text-sm text-gray-600 mb-3">Médicaments ajoutés ({medications.length}/5)</p>
                <div className="flex flex-wrap gap-2">
                  {medications.map((med, index) => {
                    const medInfo = findMedicationByName(med);
                    const contraindications = getContraindications(med);
                    const hasContraindications = contraindications.length > 0;

                    return (
                      <div key={index} className={`group relative flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                        hasContraindications ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-blue-100 text-blue-700'
                      }`}>
                        <span>{med}</span>
                        {hasContraindications && <AlertCircle size={16} className="text-red-600" />}
                        <button onClick={() => removeMedication(index)} className={`hover:opacity-75 transition ml-auto ${
                          hasContraindications ? 'hover:text-red-900' : 'hover:text-blue-900'
                        }`}>
                          <X size={16} />
                        </button>

                        {/* Tooltip with contraindications */}
                        {hasContraindications && (
                          <div className="absolute bottom-full mb-2 left-0 hidden group-hover:block bg-red-900 text-white text-xs rounded-lg p-2 w-48 z-20">
                            <p className="font-bold mb-1">Contre-indications:</p>
                            <ul className="list-disc list-inside space-y-1">
                              {contraindications.map((contra, i) => (
                                <li key={i}>{contra}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <Button 
                onClick={checkInteractionsBtn} 
                disabled={medications.length < 2}
                className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white rounded-lg py-3"
              >
                Vérifier les Interactions
              </Button>
            </Card>

            {/* Results */}
            {interactions.length > 0 && (
              <Card className="p-8 bg-white shadow-sm border-0">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Résultats - Interactions Détectées</h3>
                <div className="space-y-6">
                  {interactions.map((interaction, index) => {
                    const severityColors: Record<string, { bg: string; border: string; icon: string; badge: string }> = {
                      'bas': { bg: 'bg-green-50', border: 'border-green-200', icon: 'text-green-500', badge: 'bg-green-200 text-green-800' },
                      'modéré': { bg: 'bg-yellow-50', border: 'border-yellow-200', icon: 'text-yellow-500', badge: 'bg-yellow-200 text-yellow-800' },
                      'élevé': { bg: 'bg-orange-50', border: 'border-orange-200', icon: 'text-orange-500', badge: 'bg-orange-200 text-orange-800' },
                      'critique': { bg: 'bg-red-50', border: 'border-red-200', icon: 'text-red-500', badge: 'bg-red-200 text-red-800' },
                    };
                    const colors = severityColors[interaction.severity] || severityColors['modéré'];

                    return (
                      <div key={index} className={`p-6 ${colors.bg} border ${colors.border} rounded-lg`}>
                        <div className="flex items-start gap-3">
                          <AlertCircle className={`${colors.icon} mt-1 flex-shrink-0`} size={24} />
                          <div className="flex-1">
                            {/* Medication Names */}
                            <p className="font-bold text-gray-900 mb-2 text-lg">
                              {interaction.med1} + {interaction.med2}
                            </p>

                            {/* Severity Badge */}
                            <span className={`inline-block px-3 py-1 ${colors.badge} rounded-full text-xs font-semibold mb-3`}>
                              Sévérité: {interaction.severity}
                            </span>

                            {/* Interaction Description */}
                            <p className="text-sm text-gray-700 mb-4 leading-relaxed">
                              <span className="font-semibold text-gray-900">Description:</span> {interaction.description}
                            </p>

                            {/* Recommendation */}
                            <div className="bg-white bg-opacity-50 p-3 rounded border border-gray-200 mb-4">
                              <p className="text-sm text-gray-800">
                                <span className="font-semibold text-gray-900">Recommandation:</span> {interaction.recommendation}
                              </p>
                            </div>

                            {/* Alternatives - if available */}
                            {getAlternatives(interaction.med1).length > 0 && (
                              <div className="text-sm bg-white bg-opacity-50 p-3 rounded border border-gray-200">
                                <p className="font-semibold text-gray-900 mb-2">Alternatives à {interaction.med1}:</p>
                                <div className="flex flex-wrap gap-2">
                                  {getAlternatives(interaction.med1).map((alt, i) => (
                                    <span key={i} className="inline-block px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                                      {alt}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}

            {/* No Interactions Message */}
            {medications.length >= 2 && interactions.length === 0 && (
              <Card className="p-8 bg-green-50 border border-green-200">
                <div className="flex items-center gap-3">
                  <Check className="text-green-600" size={24} />
                  <div>
                    <h3 className="font-bold text-green-900 mb-1">Aucune interaction détectée</h3>
                    <p className="text-sm text-green-700">La combinaison de ces médicaments semble sûre, mais consultez toujours votre médecin.</p>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* Info Sidebar */}
          <div className="space-y-6">
            <Card className="p-6 bg-white shadow-sm border-0">
              <h3 className="font-semibold text-gray-900 mb-4">À Propos</h3>
              <p className="text-sm text-gray-600 mb-4">
                Cet outil vérifie les interactions potentielles entre vos médicaments pour votre sécurité.
              </p>
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-gray-600 mb-1">Conseil</p>
                <p className="text-sm text-gray-900">Consultez toujours votre médecin avant d&apos;apporter des modifications à votre traitement.</p>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-blue-100 to-blue-50 shadow-sm border-0">
              <h3 className="font-semibold text-gray-900 mb-3">Besoin d&apos;aide?</h3>
              <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white rounded-lg">
                Contacter le Support
              </Button>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}