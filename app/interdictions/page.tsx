'use client';

import { useState, useMemo, useEffect } from 'react';
import { Search, ArrowLeft, AlertCircle, Filter, CheckCircle2, XCircle, Info, Pill, ChevronRight, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AppSidebar } from '@/components/app-sidebar';
import Link from 'next/link';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';

interface Medication {
  id: string;
  name: string;
  genericName?: string;
  code: string;
  description: string;
  contraindications: string[];
  ageMin?: number;
  ageMax?: number;
  genderRestriction?: 'male' | 'female' | 'none';
  chronicDiseases?: string[];
  acuteDiseases?: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
  family: string;
}

interface MedicationFamily {
  name: string;
  icon: string;
  medications: Medication[];
  description: string;
}

const AGE_GROUPS = [
  { label: 'Enfant (0-12 ans)', value: 'child', min: 0, max: 12 },
  { label: 'Adolescent (13-18 ans)', value: 'teen', min: 13, max: 18 },
  { label: 'Adulte (19-64 ans)', value: 'adult', min: 19, max: 64 },
  { label: 'Sénior (65+ ans)', value: 'senior', min: 65, max: 120 },
];

const GENDERS = [
  { label: 'Masculin', value: 'male' },
  { label: 'Féminin', value: 'female' },
  { label: 'Tous', value: 'all' },
];

const CHRONIC_DISEASES = [
  'Diabète de type 2',
  'Hypertension',
  'Cholestérol élevé',
  'Asthme',
  'Lupus',
  'Insuffisance rénale',
  'Insuffisance cardiaque',
];

const ACUTE_DISEASES = [
  'Grippe',
  'Infection bactérienne',
  'Migraine',
  'Fibrillation auriculaire',
  'Thrombose',
  'Saignement actif',
];

export default function InterdictionsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAge, setSelectedAge] = useState<string>('adult');
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [selectedChronicDiseases, setSelectedChronicDiseases] = useState<string[]>([]);
  const [selectedAcuteDiseases, setSelectedAcuteDiseases] = useState<string[]>([]);

  const [medications, setMedications] = useState<Medication[]>([]);
  const [families, setFamilies] = useState<MedicationFamily[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    med: Medication;
    status: 'safe' | 'warning' | 'forbidden';
    reasons: string[];
  } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const medsData = await api.get('/medications');
        const familiesData = await api.get('/medications/families');

        const formattedFamilies = familiesData.map((f: any) => ({
          ...f,
          medications: medsData.filter((m: any) => m.family_id === f.id)
        }));

        setMedications(medsData);
        setFamilies(formattedFamilies);
      } catch (error) {
        console.error("Failed to load data", error);
      }
    };
    fetchData();
  }, []);

  const checkMedicationStatus = (med: Medication) => {
    const reasons: string[] = [];
    let status: 'safe' | 'warning' | 'forbidden' = 'safe';

    // Age check
    const ageGroup = AGE_GROUPS.find(ag => ag.value === selectedAge);
    if (ageGroup) {
      if (med.ageMin && ageGroup.max < med.ageMin) {
        reasons.push(`Ce médicament est réservé aux personnes de plus de ${med.ageMin} ans.`);
        status = 'forbidden';
      }
      if (med.ageMax && ageGroup.min > med.ageMax) {
        reasons.push(`Ce médicament n'est pas recommandé pour les personnes de plus de ${med.ageMax} ans.`);
        status = 'forbidden';
      }
    }

    // Gender check
    if (selectedGender !== 'all' && med.genderRestriction && med.genderRestriction !== 'none' && med.genderRestriction !== selectedGender) {
      reasons.push(`Ce médicament est spécifiquement déconseillé pour le sexe ${selectedGender === 'male' ? 'masculin' : 'féminin'}.`);
      status = 'forbidden';
    }

    // Chronic diseases check
    if (selectedChronicDiseases.length > 0) {
      selectedChronicDiseases.forEach(disease => {
        if (med.chronicDiseases && med.chronicDiseases.includes(disease)) {
          reasons.push(`Contre-indication majeure avec : ${disease}.`);
          status = 'forbidden';
        }
      });
    }

    // Acute diseases check
    if (selectedAcuteDiseases.length > 0) {
      selectedAcuteDiseases.forEach(disease => {
        if (med.acuteDiseases && med.acuteDiseases.includes(disease)) {
          reasons.push(`Attention : Usage déconseillé pendant une ${disease}.`);
          status = status === 'forbidden' ? 'forbidden' : 'warning';
        }
      });
    }

    // General contraindications check (keyword search)
    med.contraindications.forEach(contra => {
      if (selectedChronicDiseases.some(d => contra.toLowerCase().includes(d.toLowerCase()))) {
        reasons.push(`Alerte de sécurité : ${contra}`);
        status = 'forbidden';
      }
    });

    return { status, reasons };
  };

  const handleVerify = (med: Medication) => {
    const { status, reasons } = checkMedicationStatus(med);
    setVerificationResult({ med, status, reasons });
    setIsChecking(true);

    // Smooth scroll to result
    setTimeout(() => {
      document.getElementById('verification-result')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const filteredMedications = useMemo(() => {
    return medications.filter(med => {
      // Search filter
      if (searchQuery && !med.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }

      const { status } = checkMedicationStatus(med);
      // In the "List" view, we show medications that have at least a warning or are forbidden for the current profile
      return status !== 'safe';
    });
  }, [medications, searchQuery, selectedAge, selectedGender, selectedChronicDiseases, selectedAcuteDiseases]);

  const toggleChronicDisease = (disease: string) => {
    setSelectedChronicDiseases(prev =>
      prev.includes(disease) ? prev.filter(d => d !== disease) : [...prev, disease]
    );
  };

  const toggleAcuteDisease = (disease: string) => {
    setSelectedAcuteDiseases(prev =>
      prev.includes(disease) ? prev.filter(d => d !== disease) : [...prev, disease]
    );
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'forbidden':
        return {
          icon: <XCircle className="text-red-500" size={48} />,
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'Interdiction Formelle',
          textColor: 'text-red-900',
          badge: 'bg-red-600'
        };
      case 'warning':
        return {
          icon: <AlertCircle className="text-amber-500" size={48} />,
          bg: 'bg-amber-50',
          border: 'border-amber-200',
          text: 'Prudence Requise',
          textColor: 'text-amber-900',
          badge: 'bg-amber-500'
        };
      default:
        return {
          icon: <CheckCircle2 className="text-emerald-500" size={48} />,
          bg: 'bg-emerald-50',
          border: 'border-emerald-200',
          text: 'Autorisé',
          textColor: 'text-emerald-900',
          badge: 'bg-emerald-600'
        };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <AppSidebar />

      <main className="ml-20 p-8 max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="space-y-2">
            <Link href="/dashboard" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors mb-4">
              <ArrowLeft size={18} />
              Retour au Dashboard
            </Link>
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
              Vérification des Médicaments
            </h1>
            <p className="text-gray-500 text-lg">
              Vérifiez instantanément si un médicament est sûr selon votre profil de santé.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600">
              <User size={24} />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Profil Actuel</p>
              <p className="text-sm font-bold text-gray-900">Patient Standard</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column: Filters/Profile */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-6 border-0 shadow-xl shadow-blue-900/5 bg-white rounded-3xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                  <Filter size={20} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Paramètres de Santé</h2>
              </div>

              <div className="space-y-8">
                {/* Age Selection */}
                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-700">Tranche d&apos;âge</label>
                  <div className="grid grid-cols-2 gap-2">
                    {AGE_GROUPS.map(group => (
                      <button
                        key={group.value}
                        onClick={() => setSelectedAge(group.value)}
                        className={cn(
                          "px-4 py-3 rounded-xl text-xs font-semibold transition-all border-2",
                          selectedAge === group.value
                            ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200"
                            : "bg-white border-gray-100 text-gray-600 hover:border-blue-200"
                        )}
                      >
                        {group.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Gender Selection */}
                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-700">Sexe biologique</label>
                  <div className="flex gap-2">
                    {GENDERS.map(gender => (
                      <button
                        key={gender.value}
                        onClick={() => setSelectedGender(gender.value)}
                        className={cn(
                          "flex-1 px-4 py-3 rounded-xl text-xs font-semibold transition-all border-2",
                          selectedGender === gender.value
                            ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200"
                            : "bg-white border-gray-100 text-gray-600 hover:border-blue-200"
                        )}
                      >
                        {gender.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chronic Diseases */}
                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-700">Conditions Chroniques</label>
                  <div className="flex flex-wrap gap-2">
                    {CHRONIC_DISEASES.map(disease => (
                      <button
                        key={disease}
                        onClick={() => toggleChronicDisease(disease)}
                        className={cn(
                          "px-3 py-2 rounded-full text-[11px] font-bold transition-all border",
                          selectedChronicDiseases.includes(disease)
                            ? "bg-red-50 border-red-200 text-red-700"
                            : "bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100"
                        )}
                      >
                        {disease}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Acute Diseases */}
                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-700">Symptômes Actuels</label>
                  <div className="flex flex-wrap gap-2">
                    {ACUTE_DISEASES.map(disease => (
                      <button
                        key={disease}
                        onClick={() => toggleAcuteDisease(disease)}
                        className={cn(
                          "px-3 py-2 rounded-full text-[11px] font-bold transition-all border",
                          selectedAcuteDiseases.includes(disease)
                            ? "bg-amber-50 border-amber-200 text-amber-700"
                            : "bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100"
                        )}
                      >
                        {disease}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column: Verification & Results */}
          <div className="lg:col-span-8 space-y-8">

            {/* Quick Verification Search */}
            <Card className="p-8 border-0 shadow-xl shadow-blue-900/5 bg-white rounded-3xl overflow-hidden relative">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Pill size={120} className="rotate-45" />
              </div>

              <div className="relative z-10">
                <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  Vérificateur Express
                </h3>

                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <Input
                      placeholder="Entrez le nom d'un médicament (ex: Aspirine, Doliprane...)"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-12 h-14 bg-gray-50 border-gray-100 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all text-lg"
                    />
                  </div>
                </div>

                {/* Search Suggestions */}
                {searchQuery.length > 1 && !isChecking && (
                  <div className="mt-4 border border-gray-100 rounded-2xl bg-white shadow-lg overflow-hidden max-h-60 overflow-y-auto">
                    {medications
                      .filter(m => m.name.toLowerCase().includes(searchQuery.toLowerCase()))
                      .map(med => (
                        <button
                          key={med.id}
                          onClick={() => handleVerify(med)}
                          className="w-full px-6 py-4 text-left hover:bg-blue-50 flex items-center justify-between group transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-blue-100 text-gray-400 group-hover:text-blue-600 transition-colors">
                              <Pill size={18} />
                            </div>
                            <div>
                              <p className="font-bold text-gray-700 group-hover:text-blue-700">{med.name}</p>
                              <p className="text-xs text-gray-500">{med.code}</p>
                            </div>
                          </div>
                          <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-500" />
                        </button>
                      ))}
                    {medications.filter(m => m.name.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && (
                      <div className="p-6 text-center text-gray-500 italic">
                        Aucun médicament trouvé pour &quot;{searchQuery}&quot;
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Card>

            {/* Verification Result Display */}
            {verificationResult && (
              <div id="verification-result" className="animate-in fade-in slide-in-from-top-4 duration-500">
                {(() => {
                  const config = getStatusConfig(verificationResult.status);
                  return (
                    <Card className={cn(
                      "p-8 border-2 rounded-[32px] shadow-2xl overflow-hidden relative",
                      config.bg,
                      config.border
                    )}>
                      <div className="flex flex-col md:flex-row items-start gap-8">
                        <div className="p-6 bg-white rounded-[24px] shadow-sm">
                          {config.icon}
                        </div>

                        <div className="flex-1 space-y-4">
                          <div className="flex items-center gap-3">
                            <h4 className={cn("text-sm font-extrabold uppercase tracking-[0.2em]", config.textColor.replace('900', '600'))}>
                              Résultat de l&apos;Analyse
                            </h4>
                            <span className={cn("px-3 py-1 rounded-full text-white text-[10px] font-black uppercase", config.badge)}>
                              {verificationResult.status === 'safe' ? 'OK' : 'ALERTE'}
                            </span>
                          </div>

                          <h2 className={cn("text-4xl font-black", config.textColor)}>
                            {verificationResult.med.name}
                          </h2>
                          <p className="text-sm font-bold opacity-70">Code: {verificationResult.med.code}</p>

                          <p className={cn("text-xl font-bold", config.textColor)}>
                            Verdict : {config.text}
                          </p>

                          <div className="pt-4 border-t border-black/5 space-y-4">
                            {verificationResult.reasons.length > 0 ? (
                              <div className="space-y-3">
                                {verificationResult.reasons.map((reason, i) => (
                                  <div key={i} className="flex gap-3 items-start bg-white/60 p-4 rounded-2xl">
                                    <div className={cn("mt-1 flex-shrink-0", config.textColor)}>•</div>
                                    <p className="text-gray-800 font-medium leading-relaxed">{reason}</p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="flex gap-3 items-center bg-white/60 p-4 rounded-2xl text-emerald-800 font-bold">
                                <CheckCircle2 size={20} />
                                Ce médicament semble compatible avec votre profil actuel.
                              </div>
                            )}
                          </div>

                          <div className="pt-6 flex gap-3">
                            <Button
                              onClick={() => setVerificationResult(null)}
                              className="bg-gray-900 text-white hover:bg-black rounded-xl px-6 h-12"
                            >
                              Nouvelle vérification
                            </Button>
                            <Button
                              variant="outline"
                              className="bg-white border-gray-200 rounded-xl px-6 h-12"
                            >
                              Plus de détails
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })()}
              </div>
            )}

            {/* General Information List */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">
                  {filteredMedications.length > 0 ? "Médicaments Déconseillés pour vous" : "Tous les médicaments"}
                </h3>
                {filteredMedications.length > 0 && (
                  <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold">
                    {filteredMedications.length} alertes trouvées
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(filteredMedications.length > 0 ? filteredMedications : medications).slice(0, 10).map(med => {
                  const { status } = checkMedicationStatus(med);
                  const config = getStatusConfig(status);

                  return (
                    <Card
                      key={med.id}
                      className="p-5 bg-white border-0 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group cursor-pointer rounded-2xl"
                      onClick={() => handleVerify(med)}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "p-3 rounded-xl transition-colors",
                            status === 'forbidden' ? "bg-red-50 text-red-600" :
                              status === 'warning' ? "bg-amber-50 text-amber-600" :
                                "bg-emerald-50 text-emerald-600"
                          )}>
                            <Pill size={20} />
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{med.name}</h4>
                            <p className="text-xs text-gray-500 font-medium">{med.family} — {med.code}</p>
                          </div>
                        </div>
                        <div className={cn("p-1 rounded-full", status === 'forbidden' ? "bg-red-100" : status === 'warning' ? "bg-amber-100" : "bg-emerald-100")}>
                          {status === 'forbidden' ? <XCircle size={14} className="text-red-600" /> : status === 'warning' ? <AlertCircle size={14} className="text-amber-600" /> : <CheckCircle2 size={14} className="text-emerald-600" />}
                        </div>
                      </div>

                      <p className="text-xs text-gray-600 line-clamp-2 mb-4 leading-relaxed">
                        {med.description}
                      </p>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                        <span className={cn(
                          "text-[10px] font-black uppercase tracking-wider",
                          status === 'forbidden' ? "text-red-600" :
                            status === 'warning' ? "text-amber-600" :
                              "text-emerald-600"
                        )}>
                          {status === 'forbidden' ? 'À Éviter' : status === 'warning' ? 'Prudence' : 'Sûr'}
                        </span>
                        <ChevronRight size={14} className="text-gray-300 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </Card>
                  );
                })}
              </div>

              {(filteredMedications.length === 0 && medications.length > 0) && (
                <div className="text-center p-12 bg-emerald-50 border-2 border-emerald-100 rounded-[32px]">
                  <CheckCircle2 size={48} className="mx-auto text-emerald-500 mb-4" />
                  <h4 className="text-xl font-bold text-emerald-900">Aucune contre-indication détectée</h4>
                  <p className="text-emerald-700 mt-2">Selon vos filtres actuels, aucun médicament de la base n&apos;est strictement interdit.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
