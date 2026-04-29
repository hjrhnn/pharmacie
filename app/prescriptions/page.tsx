'use client';

import { useState } from 'react';
import { Heart, Search, Bell, User, FileText, AlertCircle, ArrowLeft, Upload, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { AppSidebar } from '@/components/app-sidebar';

export default function PrescriptionsPage() {
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileUpload = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setUploadedFiles([...uploadedFiles, `Ordonnance_${new Date().toLocaleDateString()}.pdf`]);
      setIsProcessing(false);
    }, 1500);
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
            <h1 className="text-3xl font-bold text-gray-900">Importer une Ordonnance</h1>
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
            {/* Upload Card */}
            <Card className="p-8 bg-white shadow-sm border-0">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Télécharger votre Ordonnance</h2>
              
              {/* Drop Zone */}
              <div 
                onClick={handleFileUpload}
                className="border-2 border-dashed border-gray-300 hover:border-blue-500 rounded-lg p-12 text-center cursor-pointer transition bg-gradient-to-br from-gray-50 to-white"
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Upload className="text-blue-500" size={32} />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-gray-900 mb-1">Cliquez pour télécharger</p>
                    <p className="text-sm text-gray-600">ou faites glisser votre ordonnance ici</p>
                    <p className="text-xs text-gray-500 mt-2">PDF, JPG, PNG (max 10MB)</p>
                  </div>
                </div>
              </div>

              {isProcessing && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg flex items-center gap-3">
                  <div className="animate-spin">
                    <FileText className="text-blue-500" size={20} />
                  </div>
                  <p className="text-sm text-gray-700">Traitement de l&apos;ordonnance en cours...</p>
                </div>
              )}
            </Card>

            {/* Uploaded Files */}
            {uploadedFiles.length > 0 && (
              <Card className="p-8 bg-white shadow-sm border-0">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Ordonnances Importées</h3>
                <div className="space-y-3">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="text-green-500" size={20} />
                        <div>
                          <p className="font-semibold text-gray-900">{file}</p>
                          <p className="text-sm text-gray-600">Importée avec succès</p>
                        </div>
                      </div>
                      <Button variant="outline" className="text-blue-600 border-blue-200">
                        Voir détails
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Options Card */}
            <Card className="p-8 bg-white shadow-sm border-0">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Autres Options</h3>
              <div className="space-y-3">
                <div className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 cursor-pointer transition">
                  <p className="font-semibold text-gray-900 mb-1">Entrer Manuellement</p>
                  <p className="text-sm text-gray-600">Saisir les informations des médicaments</p>
                </div>
                <div className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 cursor-pointer transition">
                  <p className="font-semibold text-gray-900 mb-1">Synchroniser depuis Pharmacie</p>
                  <p className="text-sm text-gray-600">Se connecter à votre pharmacie en ligne</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Info Sidebar */}
          <div className="space-y-6">
            <Card className="p-6 bg-white shadow-sm border-0">
              <h3 className="font-semibold text-gray-900 mb-4">Formats Acceptés</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-500" />
                  PDF (recommandé)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-500" />
                  JPG/PNG (photos)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-500" />
                  Historique Électronique
                </li>
              </ul>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-blue-100 to-blue-50 shadow-sm border-0">
              <h3 className="font-semibold text-gray-900 mb-3">Confidentialité</h3>
              <p className="text-sm text-gray-700 mb-4">
                Vos ordonnances sont chiffrées et protégées par les normes HIPAA.
              </p>
              <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white rounded-lg">
                En Savoir Plus
              </Button>
            </Card>

            <Card className="p-6 bg-white shadow-sm border-0">
              <div className="flex items-start gap-3">
                <AlertCircle className="text-orange-500 mt-1 flex-shrink-0" size={20} />
                <div>
                  <p className="font-semibold text-gray-900 mb-1 text-sm">Conseil de Sécurité</p>
                  <p className="text-xs text-gray-600">
                    Assurez-vous que votre ordonnance est lisible et contient tous les détails nécessaires.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
