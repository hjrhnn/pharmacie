'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileText, Upload, ArrowLeft, Check, Loader, Home, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AppSidebar } from '@/components/app-sidebar';

export default function ImportPrescriptionPage() {
  const [uploadedFiles, setUploadedFiles] = useState<Array<{ name: string; date: string; status: 'uploaded' | 'processing' | 'success' }>>([
    { name: 'Ordonnance_Dr_Martin.pdf', date: '2024-04-08', status: 'success' },
  ]);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    addFiles(files);
  };

  const addFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      const newFile = {
        name: file.name,
        date: new Date().toISOString().split('T')[0],
        status: 'processing' as const,
      };
      setUploadedFiles([...uploadedFiles, newFile]);
      
      // Simulate processing
      setTimeout(() => {
        setUploadedFiles((prev) =>
          prev.map((f) => (f.name === newFile.name ? { ...f, status: 'success' } : f))
        );
      }, 2000);
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <AppSidebar />
      
      <main className="ml-20 p-8">
        <Link href="/dashboard" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8 font-medium">
          <ArrowLeft size={20} />
          Retour au Dashboard
        </Link>

        <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-8">Importer une Ordonnance</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left - Upload Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Drag & Drop */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`p-12 rounded-3xl backdrop-blur-xl border-2 border-dashed cursor-pointer transition animate-in fade-in duration-500 ${
                isDragging ? 'border-blue-500 bg-blue-300/20' : 'border-white/30 bg-white/20 hover:border-blue-400'
              }`}
            >
              <div className="flex flex-col items-center justify-center gap-4 text-center">
                <Upload className={`${isDragging ? 'text-blue-500' : 'text-gray-400'}`} size={40} />
                <div>
                  <p className="font-semibold text-gray-900">Glissez votre ordonnance ici</p>
                  <p className="text-sm text-gray-600 mt-1">Formats acceptés: PDF, JPG, PNG</p>
                </div>
                <Button className="bg-blue-500 hover:bg-blue-600 text-white">
                  Parcourir les fichiers
                </Button>
              </div>
            </div>

            {/* Manual Entry */}
            <div className="bg-white/20 backdrop-blur-xl rounded-3xl p-6 border border-white/30 shadow-xl animate-in fade-in duration-500">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Entrer manuellement</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Médecin</label>
                  <Input placeholder="Dr. Jean Martin" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Médicament 1</label>
                  <Input placeholder="Ex: Paracétamol 500mg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Posologie</label>
                  <Input placeholder="Ex: 2 comprimés, 3 fois par jour" />
                </div>
                <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white">
                  Ajouter Médicament
                </Button>
              </div>
            </div>

            {/* Pharmacy Sync */}
            <div className="bg-white/20 backdrop-blur-xl rounded-3xl p-6 border border-white/30 shadow-xl animate-in fade-in duration-500">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Synchroniser avec Pharmacie</h2>
              <p className="text-sm text-gray-600 mb-4">Récupérez automatiquement vos ordonnances depuis votre pharmacie</p>
              <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white rounded-2xl font-medium">
                Connecter ma Pharmacie
              </Button>
            </div>
          </div>

          {/* Right - Uploaded Files */}
          <div>
            <div className="bg-white/20 backdrop-blur-xl rounded-3xl p-6 border border-white/30 shadow-xl animate-in fade-in duration-500">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Ordonnances Importées</h3>
              
              {uploadedFiles.length === 0 ? (
                <p className="text-gray-500 text-sm">Aucune ordonnance importée</p>
              ) : (
                <div className="space-y-3">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="p-4 border border-white/30 rounded-2xl bg-white/10 backdrop-blur">
                      <div className="flex items-start gap-3">
                        {file.status === 'success' ? (
                          <Check className="text-green-500 flex-shrink-0 mt-1" size={20} />
                        ) : (
                          <Loader className="text-blue-500 animate-spin flex-shrink-0 mt-1" size={20} />
                        )}
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 text-sm">{file.name}</p>
                          <p className="text-xs text-gray-500 mt-1">{file.date}</p>
                          <p className={`text-xs mt-2 font-semibold ${
                            file.status === 'success' ? 'text-green-600' : 'text-blue-600'
                          }`}>
                            {file.status === 'success' ? 'Importée' : 'Traitement...'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
