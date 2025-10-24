'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Copy, RefreshCw } from 'lucide-react'
import parseLLMJson from '@/utils/jsonParser'

const POEM_TYPES = ['Haiku', 'Sonnet', 'Free Verse', 'Acrostic', 'Limerick']

interface PoemResponse {
  result?: {
    poem: string
    poem_type: string
    theme: string
    mood: string
    explanation: string
    success: boolean
  }
  confidence?: number
  metadata?: {
    processing_time: string
    poem_type_used: string
    theme_captured: boolean
  }
}

interface Toast {
  id: number
  message: string
}

export default function HomePage() {
  const [topic, setTopic] = useState('')
  const [poemType, setPoemType] = useState('Haiku')
  const [mood, setMood] = useState('')
  const [poem, setPoem] = useState('')
  const [loading, setLoading] = useState(false)
  const [explanation, setExplanation] = useState('')
  const [toasts, setToasts] = useState<Toast[]>([])
  const toastIdRef = useRef(0)

  const showToast = (message: string) => {
    const id = toastIdRef.current++
    setToasts(prev => [...prev, { id, message }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3000)
  }

  const generatePoem = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!topic.trim()) {
      showToast('Please enter a topic')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Create a ${poemType} poem about "${topic}"${mood ? ` with a ${mood} mood` : ''}. Return the poem and metadata in the specified JSON format.`,
          agent_id: '68fb4b6f058210757bf637cd',
          session_id: 'poem-creator-session'
        })
      })

      const data = await response.json()

      if (data.success && data.response) {
        const parsedResponse = parseLLMJson(data.response, {})

        if (parsedResponse.result && parsedResponse.result.success) {
          setPoem(parsedResponse.result.poem)
          setExplanation(parsedResponse.result.explanation)
          showToast('Poem generated successfully!')
        } else {
          showToast('Failed to generate poem. Please try again.')
        }
      } else {
        showToast('Error connecting to agent. Please try again.')
      }
    } catch (error) {
      showToast('An error occurred. Please try again.')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(poem)
    showToast('Poem copied to clipboard!')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 flex items-center justify-center">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Poem Creator</h1>
          <p className="text-slate-600">Generate beautiful poems with AI</p>
        </div>

        {/* Form Card */}
        <Card className="mb-6 shadow-lg">
          <CardHeader className="bg-white border-b">
            <CardTitle className="text-xl">Create Your Poem</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <form onSubmit={generatePoem} className="space-y-4">
              {/* Topic Input */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Topic
                </label>
                <Input
                  type="text"
                  placeholder="Enter a topic for your poem (e.g., 'autumn leaves', 'lost love')"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  disabled={loading}
                  className="w-full"
                />
              </div>

              {/* Poem Type Selector */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Poem Type
                </label>
                <div className="flex flex-wrap gap-2">
                  {POEM_TYPES.map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setPoemType(type)}
                      disabled={loading}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                        poemType === type
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                      } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mood Input */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Mood (Optional)
                </label>
                <Input
                  type="text"
                  placeholder="e.g., 'melancholic', 'joyful', 'mysterious'"
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  disabled={loading}
                  className="w-full"
                />
              </div>

              {/* Generate Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 h-auto"
              >
                {loading ? 'Generating...' : 'Generate Poem'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Poem Result Card */}
        {poem && (
          <Card className="shadow-lg">
            <CardHeader className="bg-white border-b flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">{poemType} Poem</CardTitle>
                <p className="text-sm text-slate-600 mt-1">{topic}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={copyToClipboard}
                  className="p-2 hover:bg-slate-100 rounded-lg transition"
                  title="Copy poem"
                >
                  <Copy className="w-5 h-5 text-slate-600" />
                </button>
                <button
                  onClick={generatePoem}
                  disabled={loading || !topic.trim()}
                  className="p-2 hover:bg-slate-100 rounded-lg transition disabled:opacity-50"
                  title="Regenerate poem"
                >
                  <RefreshCw className="w-5 h-5 text-slate-600" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="mb-6">
                <p className="text-slate-800 whitespace-pre-wrap leading-relaxed font-serif text-lg">
                  {poem}
                </p>
              </div>

              {explanation && (
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <h4 className="font-semibold text-slate-900 mb-2">Explanation</h4>
                  <p className="text-sm text-slate-700">{explanation}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Toast Notifications */}
        <div className="fixed bottom-4 right-4 space-y-2 pointer-events-none">
          {toasts.map(toast => (
            <div
              key={toast.id}
              className="bg-slate-900 text-white px-4 py-3 rounded-lg shadow-lg animate-in fade-in slide-in-from-bottom-2 pointer-events-auto"
            >
              {toast.message}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
