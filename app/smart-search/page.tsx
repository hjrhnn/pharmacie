'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, ArrowLeft, Clock, AlertCircle, X, Camera, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AppSidebar } from '@/components/app-sidebar';
import { api } from '@/lib/api';
import { useEffect } from 'react';

interface MedicationFamily {
  family: string;
  severity: 'faible' | 'moyen' | 'grave';
  details: string;
}

interface ContraindicationCase {
  case: string;
  severity: 'faible' | 'moyen' | 'grave';
  details: string;
}

interface Medication {
  id: string;
  name: string;
  genericName: string;
  code: string;
  description: string;
  dosage: string;
  sideEffects: string;
  medicationFamilyInteractions: MedicationFamily[];
  image: string;
  notice: string;
  contraindicationCases: ContraindicationCase[];
  isContraindicated?: boolean;
}



export default function SmartSearchPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'all' | 'name' | 'code' | 'photo'>('all');
  const [selectedMedication, setSelectedMedication] = useState<Medication | null>(null);
  const [userAge, setUserAge] = useState(30);
  const [userHasChronic, setUserHasChronic] = useState(false);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const meds = await api.get('/medications');
        setMedications(meds);
      } catch (error) {
        console.error("Failed to load medications", error);
      }
    };
    fetchData();
  }, []);

  // Auto-complete suggestions
  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    
    const query = searchQuery.toLowerCase();
    return medications.filter(med => {
      if (searchType === 'name') {
        return med.name.toLowerCase().includes(query) || med.genericName.toLowerCase().includes(query);
      } else if (searchType === 'code') {
        return med.code.toLowerCase().includes(query);
      } else {
        return med.name.toLowerCase().includes(query) || 
               med.genericName.toLowerCase().includes(query) || 
               med.code.toLowerCase().includes(query);
      }
    }).slice(0, 6);
  }, [searchQuery, searchType]);

  const handleSelectSuggestion = (medication: Medication) => {
    setSelectedMedication(medication);
    setSearchQuery(medication.name);
  };

  const handleCameraSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    setScanError('');
    
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Image = reader.result as string;
        try {
          const response = await api.post('/scanner/scan', { images: [base64Image] });
          
          const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
          
          console.log("Scan Response:", response);
          if (response.suggested_name) {
            const query = normalize(response.suggested_name);
            setSearchQuery(response.suggested_name.replace(/[^a-zA-Z0-9 ]/g, ''));
            
            const found = medications.find(m => 
              normalize(m.name).includes(query) ||
              normalize(m.genericName).includes(query) ||
              query.includes(normalize(m.name))
            );
            
            if (found) {
              setSelectedMedication(found);
            } else {
              setScanError(`Médicament détecté : "${response.suggested_name}", mais il n'est pas dans notre base de données.`);
            }
          } else if (response.medications && response.medications.length > 0) {
            const firstMed = response.medications[0];
            const name = typeof firstMed === 'string' ? firstMed : firstMed.name;
            if (name) {
              const query = normalize(name);
              setSearchQuery(name);
              const found = medications.find(m => 
                normalize(m.name).includes(query) ||
                normalize(m.genericName).includes(query) ||
                query.includes(normalize(m.name))
              );
              if (found) {
                setSelectedMedication(found);
              } else {
                setScanError(`Médicament détecté : "${name}", mais il n'est pas dans notre base de données.`);
              }
            }
          } else {
            setScanError("Aucun médicament n'a été détecté sur l'image.");
          }
        } catch (err) {
          setScanError("Erreur lors de l'analyse de l'image.");
        } finally {
          setIsScanning(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setScanError("Erreur de lecture du fichier.");
      setIsScanning(false);
    }
  };

  const isContraindicated = (medication: Medication): boolean => {
    if (userAge < 12 && medication.contraindications?.some((c: string) => c.includes('Enfant'))) {
      return true;
    }
    if (userHasChronic && medication.contraindications?.includes('Maladie chronique')) {
      return true;
    }
    return false;
  };

  const recentSearches = [
    'Paracétamol dosage',
    'Ibuprofène interactions',
    'Amoxicilline allergies',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50">
      <AppSidebar />
      
      <main className="ml-20 p-8">
        <Link href="/dashboard" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8">
          <ArrowLeft size={20} />
          Retour
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Recherche Intelligente de Médicaments</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left - Search */}
          <div className="lg:col-span-2 space-y-6">
            {/* Search Options */}
            <Card className="p-6 bg-white shadow-sm border-0">
              <div className="flex gap-2 mb-4">
                {(['all', 'name', 'code', 'photo'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setSearchType(type)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      searchType === type
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {type === 'all' ? 'Tous' : type === 'name' ? 'Nom' : type === 'code' ? 'Code' : 'Photo'}
                  </button>
                ))}
              </div>

              {/* Search Input */}
              <div className="relative">
                {searchType === 'photo' ? (
                  <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-blue-200 rounded-2xl bg-blue-50/30">
                    <Camera className="text-blue-500 mb-4" size={48} />
                    <p className="text-sm text-gray-600 mb-4 text-center">
                      Prenez une photo de la boîte ou de l&apos;ordonnance pour identifier le médicament
                    </p>
                    <label className="cursor-pointer">
                      <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white h-12 px-8 rounded-xl font-bold transition-all shadow-lg shadow-blue-200">
                        <span>
                          {isScanning ? (
                            <Loader2 className="animate-spin mr-2" size={20} />
                          ) : (
                            <Camera className="mr-2" size={20} />
                          )}
                          Lancer le Scan Photo
                        </span>
                      </Button>
                      <input 
                        type="file" 
                        accept="image/*" 
                        capture="environment"
                        className="hidden" 
                        onChange={handleCameraSearch}
                        disabled={isScanning}
                      />
                    </label>
                  </div>
                ) : (
                  <>
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <Input
                      placeholder={
                        searchType === 'code' 
                          ? 'Entrez le code (ex: PARA001)...'
                          : 'Tapez le nom du médicament...'
                      }
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 pr-4 h-12 rounded-xl border-gray-200 focus:border-blue-400 focus:ring-blue-400 transition-all"
                    />
                  </>
                )}

                {scanError && (
                  <p className="text-xs text-red-500 mt-2 ml-1 animate-pulse">
                    {scanError}
                  </p>
                )}

                {/* Auto-complete Dropdown */}
                {suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                    {suggestions.map(med => (
                      <button
                        key={med.id}
                        onClick={() => handleSelectSuggestion(med)}
                        className="w-full text-left px-4 py-2 hover:bg-blue-50 border-b border-gray-100 last:border-0 transition flex items-center gap-2"
                      >
                        <img 
                          src={med.image} 
                          alt={med.name}
                          className="w-8 h-8 rounded object-cover"
                        />
                        <div>
                          <p className="font-medium text-gray-900">{med.name}</p>
                          <p className="text-xs text-gray-500">{med.code}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            {/* Selected Medication Details */}
            {selectedMedication && (
              <Card className="p-6 bg-white shadow-sm border-0 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="flex gap-6">
                    <img 
                      src={selectedMedication.image} 
                      alt={selectedMedication.name}
                      className="w-32 h-32 rounded-lg object-cover"
                    />
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">{selectedMedication.name}</h2>
                      <p className="text-sm text-gray-600 mt-1">Nom générique: {selectedMedication.genericName}</p>
                      <p className="text-sm text-gray-600">Code: {selectedMedication.code}</p>
                      <p className="text-gray-700 mt-3">{selectedMedication.description}</p>
                      <div className="mt-3 text-sm text-gray-700">
                        <p><strong>Dosages disponibles:</strong> {selectedMedication.dosage}</p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedMedication(null);
                      setSearchQuery('');
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <X size={20} className="text-gray-600" />
                  </button>
                </div>

                {/* Contraindication Alert */}
                {isContraindicated(selectedMedication) && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
                    <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-red-900">Attention - Contre-indication détectée</p>
                      <p className="text-sm text-red-700 mt-1">Ce médicament peut ne pas être adapté selon votre profil.</p>
                    </div>
                  </div>
                )}

                <div className="border-t border-gray-200 pt-6 space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Notice & Posologie</h3>
                    <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded-lg">
                      {selectedMedication.notice}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Effets Secondaires Courants</h3>
                    <p className="text-sm text-gray-700">{selectedMedication.sideEffects}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Interactions avec Familles de Médicaments</h3>
                    <div className="space-y-2">
                      {selectedMedication.medicationFamilyInteractions.map((interaction, index) => (
                        <div key={index} className={`p-3 rounded-lg border-l-4 ${
                          interaction.severity === 'grave' ? 'bg-red-50 border-red-400' :
                          interaction.severity === 'moyen' ? 'bg-yellow-50 border-yellow-400' :
                          'bg-blue-50 border-blue-400'
                        }`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">{interaction.family}</p>
                              <p className="text-sm text-gray-700 mt-1">{interaction.details}</p>
                            </div>
                            <span className={`ml-3 px-2 py-1 rounded text-xs font-semibold flex-shrink-0 ${
                              interaction.severity === 'grave' ? 'bg-red-200 text-red-800' :
                              interaction.severity === 'moyen' ? 'bg-yellow-200 text-yellow-800' :
                              'bg-blue-200 text-blue-800'
                            }`}>
                              {interaction.severity.charAt(0).toUpperCase() + interaction.severity.slice(1)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Cas d&apos;Interdiction selon Profil Patient</h3>
                    <div className="space-y-2">
                      {selectedMedication.contraindicationCases.map((contraindication, index) => (
                        <div key={index} className={`p-3 rounded-lg border-l-4 ${
                          contraindication.severity === 'grave' ? 'bg-red-50 border-red-400' :
                          contraindication.severity === 'moyen' ? 'bg-yellow-50 border-yellow-400' :
                          'bg-blue-50 border-blue-400'
                        }`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">{contraindication.case}</p>
                              <p className="text-sm text-gray-700 mt-1">{contraindication.details}</p>
                            </div>
                            <span className={`ml-3 px-2 py-1 rounded text-xs font-semibold flex-shrink-0 ${
                              contraindication.severity === 'grave' ? 'bg-red-200 text-red-800' :
                              contraindication.severity === 'moyen' ? 'bg-yellow-200 text-yellow-800' :
                              'bg-blue-200 text-blue-800'
                            }`}>
                              {contraindication.severity.charAt(0).toUpperCase() + contraindication.severity.slice(1)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* Right - Filters & Recent */}
          <div className="space-y-6">
            {/* User Profile for Contraindications */}
           
            {/* Recent Searches */}
            <Card className="p-6 bg-white shadow-sm border-0 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recherches Récentes</h3>
              
              <div className="space-y-2">
                {recentSearches.map((search, index) => (
                  <button
                    key={index}
                    onClick={() => setSearchQuery(search)}
                    className="w-full flex items-center gap-3 p-3 text-left hover:bg-blue-50 rounded-lg transition group"
                  >
                    <Clock className="text-gray-400 group-hover:text-blue-500" size={16} />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">{search}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6 p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                <p className="text-sm font-semibold text-gray-900">💡 Conseil</p>
                <p className="text-xs text-gray-700 mt-2">Utilisez les codes de médicaments pour des résultats plus précis</p>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
