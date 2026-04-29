'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, ArrowLeft, Globe, FileText, Lightbulb, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AppSidebar } from '@/components/app-sidebar';

export default function SmartSearchPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const mockResults = [
    { type: 'medication', name: 'Paracétamol', description: 'Analgésique et antipyrétique', match: 95 },
    { type: 'alternative', name: 'Ibuprofène', description: 'Alternative anti-inflammatoire', match: 85 },
    { type: 'article', name: 'Utilisation sécurisée du Paracétamol', description: 'Guide complet...', match: 75 },
  ];

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setHasSearched(true);
      setSearchResults(mockResults);
    }
  };

  const recentSearches = [
    'Paracétamol dosage',
    'Ibuprofène interactions',
    'Antibiotiques naturels',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50">
      <AppSidebar />
      
      <main className="ml-20 p-8">
        <Link href="/dashboard" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8">
          <ArrowLeft size={20} />
          Retour
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Recherche Intelligente</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left - Search */}
          <div className="lg:col-span-2 space-y-6">
            {/* Search Input */}
            <Card className="p-6 bg-white shadow-sm border-0">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <Input
                    placeholder="Rechercher un médicament, symptôme, ou besoin médical..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    className="pl-10"
                  />
                </div>
                <Button onClick={handleSearch} className="bg-blue-500 hover:bg-blue-600 text-white">
                  Rechercher
                </Button>
              </div>
            </Card>

            {/* Features */}
            {!hasSearched && (
              <div className="grid grid-cols-2 gap-4">
                <Card className="p-4 bg-white shadow-sm border-0">
                  <div className="flex items-start gap-3">
                    <Globe className="text-blue-500 flex-shrink-0 mt-1" size={20} />
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">Noms Commerciaux</p>
                      <p className="text-xs text-gray-600 mt-1">Trouvez par nom générique ou commercial</p>
                    </div>
                  </div>
                </Card>
                <Card className="p-4 bg-white shadow-sm border-0">
                  <div className="flex items-start gap-3">
                    <Lightbulb className="text-orange-500 flex-shrink-0 mt-1" size={20} />
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">Alternatives</p>
                      <p className="text-xs text-gray-600 mt-1">Découvrez des options similaires</p>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {/* Results */}
            {hasSearched && (
              <div className="space-y-3">
                {searchResults.length === 0 ? (
                  <Card className="p-6 bg-white shadow-sm border-0 text-center">
                    <p className="text-gray-600">Aucun résultat trouvé pour &quot;{searchQuery}&quot;</p>
                  </Card>
                ) : (
                  searchResults.map((result, index) => (
                    <Card key={index} className="p-4 bg-white shadow-sm border-0 hover:border-blue-500 cursor-pointer transition">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-gray-900">{result.name}</p>
                          <p className="text-sm text-gray-600 mt-1">{result.description}</p>
                          <div className="mt-2 inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                            {result.type === 'medication' ? 'Médicament' : result.type === 'alternative' ? 'Alternative' : 'Article'}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-blue-600">{result.match}%</div>
                          <p className="text-xs text-gray-600">Pertinence</p>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Right - Recent Searches */}
          <div>
            <Card className="p-6 bg-white shadow-sm border-0 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recherches Récentes</h3>
              
              <div className="space-y-2">
                {recentSearches.map((search, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSearchQuery(search);
                      setHasSearched(true);
                      setSearchResults(mockResults);
                    }}
                    className="w-full flex items-center gap-3 p-3 text-left hover:bg-blue-50 rounded-lg transition group"
                  >
                    <Clock className="text-gray-400 group-hover:text-blue-500" size={16} />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">{search}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6 p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                <p className="text-sm font-semibold text-gray-900">💡 Conseil</p>
                <p className="text-xs text-gray-700 mt-2">Utilisez des noms génériques ou commerciaux pour une recherche plus précise</p>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
