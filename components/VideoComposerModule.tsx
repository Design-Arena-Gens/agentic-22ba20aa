'use client'

import { useState, useRef, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import {
  Upload, Play, Download, Trash2, Image as ImageIcon,
  Film, Plus, ArrowRight, Layers, Sparkles, Settings,
  ChevronLeft, ChevronRight
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface MediaItem {
  id: string
  type: 'image' | 'video'
  url: string
  file: File
  duration?: number
  thumbnail?: string
}

interface TimelineItem extends MediaItem {
  startTime: number
  endTime: number
  transition?: string
}

const TRANSITIONS = [
  { id: 'none', name: 'Sem Transição' },
  { id: 'fade', name: 'Fade' },
  { id: 'slide', name: 'Deslizar' },
  { id: 'zoom', name: 'Zoom' },
  { id: 'dissolve', name: 'Dissolver' },
]

interface VideoComposerModuleProps {
  audioUrl: string | null
}

export default function VideoComposerModule({ audioUrl }: VideoComposerModuleProps) {
  const [mode, setMode] = useState<'simple' | 'advanced'>('simple')
  const [mediaLibrary, setMediaLibrary] = useState<MediaItem[]>([])
  const [timeline, setTimeline] = useState<TimelineItem[]>([])
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newMedia: MediaItem[] = acceptedFiles.map((file) => {
      const isVideo = file.type.startsWith('video/')
      const url = URL.createObjectURL(file)

      return {
        id: `${Date.now()}-${Math.random()}`,
        type: isVideo ? 'video' : 'image',
        url,
        file,
        thumbnail: url,
      }
    })

    setMediaLibrary((prev) => [...prev, ...newMedia])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
      'video/*': ['.mp4', '.webm', '.mov'],
    },
  })

  const handleSimpleMode = async () => {
    if (mediaLibrary.length === 0) {
      alert('Por favor, adicione pelo menos uma imagem')
      return
    }

    if (!audioUrl) {
      alert('Por favor, gere um áudio primeiro no módulo de Texto para Áudio')
      return
    }

    setIsProcessing(true)
    setProgress(0)

    try {
      // Simulate video generation
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 5
        })
      }, 300)

      // Generate video with single image stretched over audio
      await generateSimpleVideo(mediaLibrary[0], audioUrl)

      clearInterval(progressInterval)
      setProgress(100)
    } catch (error) {
      console.error('Error generating video:', error)
      alert('Erro ao gerar vídeo')
    } finally {
      setTimeout(() => {
        setIsProcessing(false)
        setProgress(0)
      }, 500)
    }
  }

  const generateSimpleVideo = async (media: MediaItem, audio: string) => {
    // This would use canvas API to create video
    // For demo purposes, we'll create a preview
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.src = media.url

    await new Promise((resolve) => {
      img.onload = resolve
    })

    canvas.width = 1920
    canvas.height = 1080

    // Draw image stretched to canvas
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

    // Create preview
    const previewBlob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((blob) => resolve(blob!), 'image/jpeg', 0.95)
    })

    setPreviewUrl(URL.createObjectURL(previewBlob))
  }

  const addToTimeline = (mediaId: string) => {
    const media = mediaLibrary.find((m) => m.id === mediaId)
    if (!media) return

    const lastItem = timeline[timeline.length - 1]
    const startTime = lastItem ? lastItem.endTime : 0
    const duration = media.type === 'video' ? 5 : 3 // Default durations

    const newItem: TimelineItem = {
      ...media,
      startTime,
      endTime: startTime + duration,
      transition: 'fade',
    }

    setTimeline((prev) => [...prev, newItem])
  }

  const removeFromTimeline = (itemId: string) => {
    setTimeline((prev) => prev.filter((item) => item.id !== itemId))
  }

  const removeFromLibrary = (mediaId: string) => {
    setMediaLibrary((prev) => prev.filter((m) => m.id !== mediaId))
    removeFromTimeline(mediaId)
  }

  const generateAdvancedVideo = async () => {
    if (timeline.length === 0) {
      alert('Por favor, adicione itens à timeline')
      return
    }

    setIsProcessing(true)
    setProgress(0)

    try {
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 5
        })
      }, 300)

      // Process timeline items
      await processTimeline(timeline, audioUrl)

      clearInterval(progressInterval)
      setProgress(100)
    } catch (error) {
      console.error('Error generating video:', error)
      alert('Erro ao gerar vídeo')
    } finally {
      setTimeout(() => {
        setIsProcessing(false)
        setProgress(0)
      }, 500)
    }
  }

  const processTimeline = async (items: TimelineItem[], audio: string | null) => {
    // This would combine all timeline items with transitions
    // For demo, create a composite preview
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.width = 1920
    canvas.height = 1080

    // Simulate processing
    await new Promise(resolve => setTimeout(resolve, 2000))

    const previewBlob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((blob) => resolve(blob!), 'image/jpeg', 0.95)
    })

    setPreviewUrl(URL.createObjectURL(previewBlob))
  }

  const handleDownloadVideo = () => {
    if (previewUrl) {
      const a = document.createElement('a')
      a.href = previewUrl
      a.download = `video-${Date.now()}.mp4`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    }
  }

  return (
    <div className="space-y-6">
      {/* Mode Selector */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-2xl border border-slate-700/50 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Film className="w-6 h-6 text-purple-400" />
          <h2 className="text-2xl font-bold text-white">Editor de Vídeo</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setMode('simple')}
            className={`p-4 rounded-lg border-2 transition-all ${
              mode === 'simple'
                ? 'border-blue-500 bg-blue-500/20'
                : 'border-slate-600 bg-slate-900/50 hover:border-slate-500'
            }`}
          >
            <div className="flex items-center space-x-3">
              <ImageIcon className="w-6 h-6 text-blue-400" />
              <div className="text-left">
                <h3 className="font-semibold text-white">Modo Simples</h3>
                <p className="text-sm text-slate-400">Aplicar imagem ao longo do áudio</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => setMode('advanced')}
            className={`p-4 rounded-lg border-2 transition-all ${
              mode === 'advanced'
                ? 'border-purple-500 bg-purple-500/20'
                : 'border-slate-600 bg-slate-900/50 hover:border-slate-500'
            }`}
          >
            <div className="flex items-center space-x-3">
              <Layers className="w-6 h-6 text-purple-400" />
              <div className="text-left">
                <h3 className="font-semibold text-white">Modo Avançado</h3>
                <p className="text-sm text-slate-400">Editor com timeline e transições</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Media Upload */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-2xl border border-slate-700/50 p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
          <Upload className="w-5 h-5" />
          <span>Biblioteca de Mídia</span>
        </h3>

        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
            isDragActive
              ? 'border-blue-500 bg-blue-500/10 drag-active'
              : 'border-slate-600 bg-slate-900/30 hover:border-slate-500'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <p className="text-slate-300 font-semibold mb-1">
            {isDragActive
              ? 'Solte os arquivos aqui...'
              : 'Arraste imagens/vídeos ou clique para selecionar'}
          </p>
          <p className="text-sm text-slate-500">
            Suporta: JPG, PNG, WebP, MP4, WebM
          </p>
        </div>

        {/* Media Grid */}
        {mediaLibrary.length > 0 && (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <AnimatePresence>
              {mediaLibrary.map((media) => (
                <motion.div
                  key={media.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className={`relative group rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                    selectedMedia === media.id
                      ? 'border-blue-500'
                      : 'border-slate-600 hover:border-slate-500'
                  }`}
                  onClick={() => setSelectedMedia(media.id)}
                >
                  <div className="aspect-video bg-slate-900">
                    {media.type === 'image' ? (
                      <img
                        src={media.url}
                        alt="Media"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <video
                        src={media.url}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        removeFromLibrary(media.id)
                      }}
                      className="p-1 bg-red-600 rounded-full hover:bg-red-700"
                    >
                      <Trash2 className="w-4 h-4 text-white" />
                    </button>
                  </div>
                  {mode === 'advanced' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        addToTimeline(media.id)
                      }}
                      className="absolute bottom-2 right-2 p-1 bg-blue-600 rounded-full hover:bg-blue-700 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Plus className="w-4 h-4 text-white" />
                    </button>
                  )}
                  <div className="absolute bottom-2 left-2">
                    {media.type === 'video' ? (
                      <Film className="w-4 h-4 text-white" />
                    ) : (
                      <ImageIcon className="w-4 h-4 text-white" />
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Timeline (Advanced Mode) */}
      {mode === 'advanced' && (
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-2xl border border-slate-700/50 p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
            <Layers className="w-5 h-5" />
            <span>Timeline</span>
          </h3>

          <div className="bg-slate-900/50 rounded-lg p-4 min-h-[200px] timeline-grid">
            {timeline.length === 0 ? (
              <div className="flex items-center justify-center h-40 text-slate-500">
                <p>Adicione itens da biblioteca à timeline</p>
              </div>
            ) : (
              <div className="space-y-2">
                {timeline.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center space-x-3 p-3 bg-slate-800 rounded-lg border border-slate-600"
                  >
                    <div className="w-16 h-10 rounded overflow-hidden bg-slate-900">
                      <img
                        src={item.thumbnail}
                        alt="Thumbnail"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-mono text-slate-300">
                          {item.startTime.toFixed(1)}s - {item.endTime.toFixed(1)}s
                        </span>
                        {index < timeline.length - 1 && (
                          <>
                            <ArrowRight className="w-4 h-4 text-slate-500" />
                            <select
                              value={item.transition}
                              onChange={(e) => {
                                const newTimeline = [...timeline]
                                newTimeline[index].transition = e.target.value
                                setTimeline(newTimeline)
                              }}
                              className="text-xs px-2 py-1 bg-slate-700 border border-slate-600 rounded text-slate-300"
                            >
                              {TRANSITIONS.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.name}
                                </option>
                              ))}
                            </select>
                          </>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromTimeline(item.id)}
                      className="p-2 bg-red-600/20 hover:bg-red-600 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Generate Button */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-2xl border border-slate-700/50 p-6">
        {isProcessing && (
          <div className="mb-6 space-y-2">
            <div className="flex justify-between text-sm text-slate-300">
              <span>Processando vídeo...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {mode === 'simple' ? (
          <button
            onClick={handleSimpleMode}
            disabled={isProcessing || mediaLibrary.length === 0 || !audioUrl}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:from-slate-700 disabled:to-slate-700 text-white font-semibold rounded-lg transition-all shadow-lg flex items-center justify-center space-x-2 disabled:cursor-not-allowed"
          >
            <Sparkles className="w-5 h-5" />
            <span>Gerar Vídeo Simples</span>
          </button>
        ) : (
          <button
            onClick={generateAdvancedVideo}
            disabled={isProcessing || timeline.length === 0}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-slate-700 disabled:to-slate-700 text-white font-semibold rounded-lg transition-all shadow-lg flex items-center justify-center space-x-2 disabled:cursor-not-allowed"
          >
            <Sparkles className="w-5 h-5" />
            <span>Gerar Vídeo Avançado</span>
          </button>
        )}

        {/* Preview */}
        {previewUrl && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-semibold text-white">Preview</h4>
              <button
                onClick={handleDownloadVideo}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Download MP4</span>
              </button>
            </div>
            <div className="rounded-lg overflow-hidden bg-slate-900">
              <img src={previewUrl} alt="Preview" className="w-full" />
            </div>
          </div>
        )}
      </div>

      {/* Hidden canvas for processing */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
