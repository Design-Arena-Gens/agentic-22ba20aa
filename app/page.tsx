'use client'

import { useState } from 'react'
import TextToSpeechModule from '@/components/TextToSpeechModule'
import VideoComposerModule from '@/components/VideoComposerModule'
import { Music, Video, Sparkles } from 'lucide-react'

export default function Home() {
  const [activeTab, setActiveTab] = useState<'tts' | 'video'>('tts')
  const [generatedAudio, setGeneratedAudio] = useState<string | null>(null)

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-sm border-b border-slate-700/50 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Audiovisual Studio Pro</h1>
                <p className="text-sm text-slate-400">Plataforma Profissional de Produção</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex space-x-2 bg-slate-800/50 p-1 rounded-lg w-fit">
          <button
            onClick={() => setActiveTab('tts')}
            className={`flex items-center space-x-2 px-6 py-3 rounded-md transition-all ${
              activeTab === 'tts'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-slate-300 hover:bg-slate-700/50'
            }`}
          >
            <Music className="w-5 h-5" />
            <span className="font-semibold">Texto para Áudio</span>
          </button>
          <button
            onClick={() => setActiveTab('video')}
            className={`flex items-center space-x-2 px-6 py-3 rounded-md transition-all ${
              activeTab === 'video'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-slate-300 hover:bg-slate-700/50'
            }`}
          >
            <Video className="w-5 h-5" />
            <span className="font-semibold">Editor de Vídeo</span>
          </button>
        </div>
      </div>

      {/* Module Content */}
      <div className="container mx-auto px-4 pb-12">
        {activeTab === 'tts' && (
          <TextToSpeechModule onAudioGenerated={setGeneratedAudio} />
        )}
        {activeTab === 'video' && (
          <VideoComposerModule audioUrl={generatedAudio} />
        )}
      </div>

      {/* Footer */}
      <footer className="bg-slate-900/80 backdrop-blur-sm border-t border-slate-700/50 mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-slate-400 text-sm">
          <p>© 2024 Audiovisual Studio Pro - Produção Audiovisual Profissional</p>
        </div>
      </footer>
    </main>
  )
}
