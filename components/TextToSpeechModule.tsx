'use client'

import { useState, useRef } from 'react'
import { Play, Download, Loader2, Volume2, Settings } from 'lucide-react'

interface Voice {
  id: string
  name: string
  gender: 'male' | 'female'
  type: string
  lang: string
}

const VOICES: Voice[] = [
  { id: 'pt-BR-male-deep', name: 'Masculina - Grave/Deep', gender: 'male', type: 'deep', lang: 'pt-BR' },
  { id: 'pt-BR-male-neutral', name: 'Masculina - Neutra', gender: 'male', type: 'neutral', lang: 'pt-BR' },
  { id: 'pt-BR-male-energetic', name: 'Masculina - Energética', gender: 'male', type: 'energetic', lang: 'pt-BR' },
  { id: 'pt-BR-male-narrative', name: 'Masculina - Narrativa', gender: 'male', type: 'narrative', lang: 'pt-BR' },
  { id: 'pt-BR-female-soft', name: 'Feminina - Suave', gender: 'female', type: 'soft', lang: 'pt-BR' },
  { id: 'pt-BR-female-powerful', name: 'Feminina - Potente', gender: 'female', type: 'powerful', lang: 'pt-BR' },
  { id: 'pt-BR-female-dramatic', name: 'Feminina - Dramática', gender: 'female', type: 'dramatic', lang: 'pt-BR' },
  { id: 'pt-BR-female-narrative', name: 'Feminina - Narrativa', gender: 'female', type: 'narrative', lang: 'pt-BR' },
]

const EMOTIONS = [
  { id: 'neutral', name: 'Neutro' },
  { id: 'happy', name: 'Feliz' },
  { id: 'sad', name: 'Triste' },
  { id: 'intense', name: 'Intenso' },
  { id: 'mysterious', name: 'Misterioso' },
  { id: 'epic', name: 'Épico' },
]

interface TextToSpeechModuleProps {
  onAudioGenerated: (audioUrl: string) => void
}

export default function TextToSpeechModule({ onAudioGenerated }: TextToSpeechModuleProps) {
  const [text, setText] = useState('')
  const [selectedVoice, setSelectedVoice] = useState(VOICES[0].id)
  const [speed, setSpeed] = useState(1.0)
  const [pitch, setPitch] = useState(0)
  const [emotion, setEmotion] = useState('neutral')
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [generatedAudio, setGeneratedAudio] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement>(null)

  const handleGenerate = async () => {
    if (!text.trim()) {
      alert('Por favor, insira algum texto para converter')
      return
    }

    if (text.length > 100000) {
      alert('O texto excede o limite de 100.000 caracteres')
      return
    }

    setIsGenerating(true)
    setProgress(0)

    try {
      // Simulate processing
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      // Use Web Speech API for demonstration
      const response = await fetch('/api/generate-speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voice: selectedVoice,
          speed,
          pitch,
          emotion,
        }),
      })

      clearInterval(progressInterval)

      if (response.ok) {
        const blob = await response.blob()
        const audioUrl = URL.createObjectURL(blob)
        setGeneratedAudio(audioUrl)
        onAudioGenerated(audioUrl)
        setProgress(100)
      } else {
        throw new Error('Falha ao gerar áudio')
      }
    } catch (error) {
      console.error('Error generating audio:', error)
      alert('Erro ao gerar áudio. Por favor, tente novamente.')
    } finally {
      setTimeout(() => {
        setIsGenerating(false)
        setProgress(0)
      }, 500)
    }
  }

  const handleDownload = () => {
    if (generatedAudio) {
      const a = document.createElement('a')
      a.href = generatedAudio
      a.download = `audio-${Date.now()}.mp3`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    }
  }

  const charCount = text.length

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-2xl border border-slate-700/50 overflow-hidden">
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center space-x-3">
          <Volume2 className="w-6 h-6 text-blue-400" />
          <h2 className="text-2xl font-bold text-white">Conversão Texto para Áudio</h2>
        </div>
        <p className="text-slate-400 mt-2">
          Transforme até 100.000 caracteres em áudio de alta qualidade com vozes premium
        </p>
      </div>

      <div className="p-6 space-y-6">
        {/* Text Input */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-slate-300">
              Texto para Conversão
            </label>
            <span className={`text-sm font-mono ${
              charCount > 100000 ? 'text-red-400' : 'text-slate-400'
            }`}>
              {charCount.toLocaleString()} / 100.000
            </span>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Digite ou cole seu texto aqui..."
            className="w-full h-64 px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            maxLength={100000}
          />
        </div>

        {/* Voice Selection */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              Voz Premium
            </label>
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {VOICES.map((voice) => (
                <option key={voice.id} value={voice.id}>
                  {voice.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              Emoção
            </label>
            <select
              value={emotion}
              onChange={(e) => setEmotion(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {EMOTIONS.map((emo) => (
                <option key={emo.id} value={emo.id}>
                  {emo.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Advanced Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-slate-300">
                Velocidade
              </label>
              <span className="text-sm font-mono text-blue-400">{speed.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>0.5x</span>
              <span>1.0x</span>
              <span>2.0x</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-slate-300">
                Tom/Pitch
              </label>
              <span className="text-sm font-mono text-blue-400">
                {pitch > 0 ? '+' : ''}{pitch}
              </span>
            </div>
            <input
              type="range"
              min="-10"
              max="10"
              step="1"
              value={pitch}
              onChange={(e) => setPitch(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>-10</span>
              <span>0</span>
              <span>+10</span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        {isGenerating && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-slate-300">
              <span>Processando...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating || !text.trim() || charCount > 100000}
          className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-slate-700 disabled:to-slate-700 text-white font-semibold rounded-lg transition-all shadow-lg flex items-center justify-center space-x-2 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Gerando Áudio...</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              <span>Gerar Áudio Premium (MP3 320kbps)</span>
            </>
          )}
        </button>

        {/* Audio Player */}
        {generatedAudio && !isGenerating && (
          <div className="space-y-4 p-4 bg-slate-900/50 rounded-lg border border-slate-600">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-300">
                Áudio Gerado
              </span>
              <button
                onClick={handleDownload}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Download MP3</span>
              </button>
            </div>
            <audio
              ref={audioRef}
              src={generatedAudio}
              controls
              className="w-full"
            />
          </div>
        )}
      </div>
    </div>
  )
}
