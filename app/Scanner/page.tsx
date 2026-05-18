'use client';

import { useState, useRef } from 'react';
import { AppSidebar } from '@/components/app-sidebar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { api } from '@/lib/api';
import Webcam from 'react-webcam';

interface OcrResult {
  medications: { name: string; dosage?: string }[];
  risk_score: number;
  interactions: { drugs: string[]; risk_level: string; details: string; recommendations: string[] }[];
  extractedTexts: string[];
}

interface BackendScanResponse {
  medications?: Array<string | { name?: string; dosage?: string }>;
  interactions?: { drugs?: string[]; risk_level?: string; details?: string; recommendations?: string[] }[];
  risk_score?: number;
  score?: number;
  documents?: { type: string; text: string; medicines: string[] }[];
}

export default function ScannerPage() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<OcrResult | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const webcamRef = useRef<Webcam>(null);

  const capturePhoto = () => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setImagePreview(imageSrc);
      setImageFile(null);
      setIsCameraOpen(false);
      setError('');
      setResult(null);
    }
  };

  const normalizeScanResponse = (data: BackendScanResponse): OcrResult => {
    const medications = Array.isArray(data.medications)
      ? data.medications
        .map((med) => {
          if (typeof med === 'string') return { name: med };
          if (med && typeof med.name === 'string') return { name: med.name, dosage: med.dosage };
          return null;
        })
        .filter((med): med is { name: string; dosage?: string } => med !== null)
      : [];

    const interactions = Array.isArray(data.interactions)
      ? data.interactions.map((interaction) => ({
        drugs: Array.isArray(interaction?.drugs) ? interaction.drugs : [],
        risk_level: interaction?.risk_level || 'Low',
        details: interaction?.details || '',
        recommendations: Array.isArray(interaction?.recommendations) ? interaction.recommendations : [],
      }))
      : [];

    const extractedTexts = Array.isArray(data.documents)
      ? data.documents.map(doc => doc.text).filter(Boolean)
      : [];

    return {
      medications,
      interactions,
      risk_score: typeof data.risk_score === 'number' ? data.risk_score : (data.score ?? 0),
      extractedTexts
    };
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Veuillez sélectionner une image valide.');
      return;
    }
    setError('');
    setResult(null);
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!imagePreview) {
      setError('Veuillez d\'abord uploader ou prendre une image.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      // Backend attend: { images: [base64string], prescription_image?: string }
      const data = await api.post('/scanner/scan', { images: [imagePreview] }) as BackendScanResponse;
      setResult(normalizeScanResponse(data));
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : '';
      setError(
        message.includes('Failed to fetch')
          ? 'Connexion impossible au backend. Vérifiez que l’API tourne sur http://localhost:8000.'
          : (message || 'Impossible d\'analyser l\'image. Vérifiez que le backend tourne.')
      );
    } finally {
      setLoading(false);
    }
  };

  const getSeverityStyle = (severity: string) => {
    const s = severity.toLowerCase();
    if (s === 'high' || s === 'grave') return { badge: 'text-red-700 bg-red-100', dot: 'bg-red-500', border: '#ef4444' };
    if (s === 'moderate' || s === 'modere' || s === 'modéré') return { badge: 'text-amber-700 bg-amber-100', dot: 'bg-amber-400', border: '#f59e0b' };
    return { badge: 'text-emerald-700 bg-emerald-100', dot: 'bg-emerald-500', border: '#10b981' };
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return { text: 'text-red-600', ring: 'stroke-red-500', bg: 'bg-red-50', label: 'Risque élevé' };
    if (score >= 40) return { text: 'text-amber-600', ring: 'stroke-amber-400', bg: 'bg-amber-50', label: 'Risque modéré' };
    return { text: 'text-emerald-600', ring: 'stroke-emerald-500', bg: 'bg-emerald-50', label: 'Risque faible' };
  };

  const ScoreCircle = ({ score }: { score: number }) => {
    const colors = getScoreColor(score);
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;
    return (
      <div className={`flex flex-col items-center justify-center p-6 rounded-2xl ${colors.bg} border border-gray-100`}>
        <svg width="140" height="140" className="rotate-[-90deg]">
          <circle cx="70" cy="70" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="10" />
          <circle
            cx="70" cy="70" r={radius} fill="none"
            className={colors.ring}
            strokeWidth="10"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="mt-[-110px] flex flex-col items-center">
          <span className={`text-4xl font-extrabold ${colors.text}`}>{score}</span>
          <span className="text-xs text-gray-400 font-medium tracking-widest uppercase">/ 100</span>
        </div>
        <p className={`mt-14 text-sm font-semibold ${colors.text}`}>{colors.label}</p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <AppSidebar />
      <div className="ml-20 p-8 max-w-5xl">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Scanner OCR</h1>
          <p className="text-gray-500 text-sm">
            Uploadez une ordonnance — l'IA détecte les médicaments inclus et analyse les interactions potentielles.
          </p>
        </div>

        {/* Upload Zone */}
        <Card className="p-6 mb-6 border-2 border-dashed border-blue-200 bg-white/70 backdrop-blur-sm">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          {isCameraOpen ? (
            <div className="flex flex-col items-center">
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full max-w-lg rounded-xl border border-gray-200 shadow-sm mb-4"
                videoConstraints={{ facingMode: "environment" }}
              />
              <div className="flex gap-4">
                <Button variant="outline" onClick={() => setIsCameraOpen(false)}>Annuler</Button>
                <Button onClick={capturePhoto} className="bg-blue-600 hover:bg-blue-700 text-white">Prendre la photo</Button>
              </div>
            </div>
          ) : !imagePreview ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div
                className="flex flex-col items-center justify-center cursor-pointer group mb-6"
                onClick={() => inputRef.current?.click()}
              >
                <div className="w-16 h-16 rounded-2xl bg-blue-100 flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                  <svg className="w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                  </svg>
                </div>
                <p className="text-gray-700 font-semibold text-sm mb-1">Cliquez pour uploader une image</p>
                <p className="text-gray-400 text-xs"> entrer la photo d'ordonnance - les formats acceptés sont : PNG, JPG, WEBP  </p>
              </div>
              <div className="flex items-center gap-4">
                <Button variant="outline" onClick={() => inputRef.current?.click()}>Parcourir</Button>
                <span className="text-gray-400 text-sm">ou</span>
                <Button onClick={() => setIsCameraOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                  Prendre une photo
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row gap-6 items-start">
              {/* Preview */}
              <div className="relative group">
                <img
                  src={imagePreview}
                  alt="Aperçu"
                  className="rounded-xl w-64 h-48 object-cover border border-gray-200 shadow-sm"
                />
                <button
                  onClick={() => { setImagePreview(null); setImageFile(null); setResult(null); setError(''); }}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white shadow text-gray-500 hover:text-red-500 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ✕
                </button>
              </div>

              {/* Info + actions */}
              <div className="flex flex-col gap-3 justify-between flex-1">
                <div>
                  <p className="text-sm font-semibold text-gray-800 mb-1">{imageFile ? imageFile.name : 'Photo capturée'}</p>
                  <p className="text-xs text-gray-400">{imageFile ? (imageFile.size / 1024).toFixed(1) + ' KB' : 'Caméra'}</p>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => inputRef.current?.click()}
                    className="text-xs"
                  >
                    Changer l'image
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="text-xs bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
                        </svg>
                        Analyse en cours…
                      </span>
                    ) : 'Analyser l\'image'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {error && (
            <p className="text-sm text-red-600 mt-4 flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs font-bold">!</span>
              {error}
            </p>
          )}
        </Card>

        {/* Results */}
        {result && (
          <div className="space-y-6">

            {/* Score + Médicaments détectés */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Score visuel - Caché si un seul médicament */}
              {result.medications.length > 1 && (
                <Card className="p-5 flex flex-col items-center justify-center">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Score de Risque</p>
                  <ScoreCircle score={result.risk_score} />
                </Card>
              )}

              {/* Liste médicaments */}
              <Card className={`p-5 ${result.medications.length <= 1 ? 'md:col-span-2' : ''}`}>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
                  Médicaments détectés ({result.medications.length})
                </p>
                {result.medications.length === 0 ? (
                  <p className="text-sm text-gray-400 italic">Aucun médicament détecté.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {result.medications.map((med, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-sm font-medium"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block" />
                        {med.name}{med.dosage ? ` — ${med.dosage}` : ''}
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Interactions */}
            {result.interactions.length > 0 && (
              <div>
                <h2 className="text-base font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <span className="w-5 h-5 rounded bg-red-100 text-red-500 flex items-center justify-center text-xs font-bold">!</span>
                  Interactions détectées ({result.interactions.length})
                </h2>
                <div className="space-y-3">
                  {result.interactions.map((item, idx) => {
                    const styles = getSeverityStyle(item.risk_level);
                    return (
                      <Card key={idx} className="p-4 border-l-4 hover:shadow-md transition-shadow"
                        style={{ borderLeftColor: styles.border }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-semibold text-gray-900 text-sm">
                            {item.drugs.join(' + ')}
                          </p>
                          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${styles.badge}`}>
                            {item.risk_level}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed">{item.details}</p>
                        {item.recommendations?.length > 0 && (
                          <div className="mt-2 flex items-start gap-2 p-2 rounded-lg bg-blue-50">
                            <svg className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20A10 10 0 0012 2z" />
                            </svg>
                            <p className="text-xs text-blue-700">{item.recommendations.join(' — ')}</p>
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {result.interactions.length === 0 && (
              <Card className="p-5 flex items-center gap-3 bg-emerald-50 border-emerald-100">
                <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-emerald-800 text-sm">Aucune interaction détectée</p>
                  <p className="text-xs text-emerald-600">Les médicaments détectés semblent compatibles.</p>
                </div>
              </Card>
            )}

            {/* Raw Extracted Text */}
            {result.extractedTexts.length > 0 && (
              <Card className="p-6 bg-gray-50 border-gray-200">
                <div className="flex items-center gap-2 mb-4 text-gray-700">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h3 className="font-bold text-sm uppercase tracking-wider">Texte Brut Extrait par l'IA</h3>
                </div>
                <div className="space-y-4">
                  {result.extractedTexts.map((text, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                      <p className="text-xs font-medium text-gray-400 mb-2">DOCUMENT #{idx + 1}</p>
                      <pre className="text-xs text-gray-600 whitespace-pre-wrap font-sans leading-relaxed">
                        {text}
                      </pre>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
