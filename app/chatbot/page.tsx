'use client';

import Chatbot from '@/components/Chatbot/Chatbot';
import { Sidebar } from '@/components/sidebar';

export default function ChatbotPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 ml-20 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Assistant IA</h1>
            <p className="text-gray-600">Posez vos questions sur vos médicaments et votre santé.</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden" style={{ height: '700px' }}>
            <Chatbot isInline={true} />
          </div>
        </div>
      </main>
    </div>
  );
}
