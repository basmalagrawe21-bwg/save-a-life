'use client'

import React, { useState, useRef, useEffect } from 'react'
import { NatureScene } from '@/lib/app-data'

interface NatureAndBreathingProps {
  scenes: NatureScene[]
  onSpeak: (text: string) => void
  onStopAllSpeech: () => void
  stopAllSignal: number
}

const NATURE_TRACKS = [
  { id: 'rain', label: '🌧 مطر هادئ', freq: 180 },
  { id: 'ocean', label: '🌊 أمواج البحر', freq: 110 },
  { id: 'forest', label: '🍃 نسيم الغابة', freq: 240 },
  { id: 'brown', label: '🤎 ضوضاء دافئة', freq: 90 },
  { id: 'stream', label: '💧 جدول ماء', freq: 310 },
]

export default function NatureAndBreathing({
  scenes,
  onSpeak,
  onStopAllSpeech,
  stopAllSignal,
}: NatureAndBreathingProps) {
  const [activeTrack, setActiveTrack] = useState<string | null>(null)
  const [isNaturePlaying, setIsNaturePlaying] = useState(false)
  const [volume, setVolume] = useState(0.55)
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null)
  const [customAudioName, setCustomAudioName] = useState<string>('')
  const [isCustomPlaying, setIsCustomPlaying] = useState(false)

  const [selectedSceneIndex, setSelectedSceneIndex] = useState(0)
  const [isScenePlaying, setIsScenePlaying] = useState(true)
  const [sceneZoom, setSceneZoom] = useState<number>(1)

  const audioCtxRef = useRef<AudioContext | null>(null)
  const noiseNodeRef = useRef<AudioNode | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)
  const customAudioRef = useRef<HTMLAudioElement | null>(null)

  const currentScene = scenes[selectedSceneIndex] || scenes[0]

  useEffect(() => {
    if (stopAllSignal > 0) {
      stopNatureSound()
      stopCustomAudio()
    }
  }, [stopAllSignal])

  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(
        volume,
        audioCtxRef.current.currentTime
      )
    }
    if (customAudioRef.current) {
      customAudioRef.current.volume = volume
    }
  }, [volume])

  const startNatureSound = (trackId: string) => {
    stopNatureSound()
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext
      const ctx = new AudioContextClass()
      const bufferSize = 2 * ctx.sampleRate
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const output = noiseBuffer.getChannelData(0)

      let lastOut = 0.0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        output[i] = (lastOut + 0.04 * white) / 1.04
        lastOut = output[i]
        output[i] *= 2.8
      }

      const whiteNoise = ctx.createBufferSource()
      whiteNoise.buffer = noiseBuffer
      whiteNoise.loop = true

      const filter = ctx.createBiquadFilter()
      const track = NATURE_TRACKS.find((t) => t.id === trackId)
      filter.type = 'lowpass'
      filter.frequency.value = track ? track.freq * 2.5 : 350

      const gainNode = ctx.createGain()
      gainNode.gain.value = volume

      whiteNoise.connect(filter)
      filter.connect(gainNode)
      gainNode.connect(ctx.destination)

      whiteNoise.start(0)
      audioCtxRef.current = ctx
      noiseNodeRef.current = whiteNoise
      gainNodeRef.current = gainNode
      setActiveTrack(trackId)
      setIsNaturePlaying(true)
    } catch {
      setIsNaturePlaying(false)
    }
  }

  const stopNatureSound = () => {
    try {
      if (noiseNodeRef.current && 'stop' in noiseNodeRef.current) {
        ;(noiseNodeRef.current as AudioBufferSourceNode).stop()
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close()
      }
    } catch {
      // ignore
    }
    noiseNodeRef.current = null
    audioCtxRef.current = null
    setIsNaturePlaying(false)
  }

  const handleCustomFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setCustomAudioUrl(url)
    setCustomAudioName(file.name)
    setIsCustomPlaying(false)
  }

  const playCustomAudio = () => {
    if (!customAudioRef.current || !customAudioUrl) return
    customAudioRef.current.play()
    setIsCustomPlaying(true)
  }

  const stopCustomAudio = () => {
    if (!customAudioRef.current) return
    customAudioRef.current.pause()
    customAudioRef.current.currentTime = 0
    setIsCustomPlaying(false)
  }
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-teal-300">
              🌿 أصوات الطبيعة للاسترخاء والتأمل
            </h3>
            <p className="text-xs text-slate-400">
              أصوات طبيعية صافية خالية تماماً من الموسيقى — مع أزرار تشغيل وإيقاف مستقلة.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-300">
              🔈 {Math.round(volume * 100)}%
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-24 accent-teal-500"
            />
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {NATURE_TRACKS.map((track) => {
            const isThisPlaying = isNaturePlaying && activeTrack === track.id
            return (
              <div
                key={track.id}
                className={`flex items-center justify-between rounded-2xl border p-3 transition ${
                  isThisPlaying
                    ? 'border-teal-400 bg-teal-950/40'
                    : 'border-slate-800 bg-slate-950/60'
                }`}
              >
                <span className="text-sm font-medium text-slate-200">
                  {track.label}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => startNatureSound(track.id)}
                    className="rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-500"
                  >
                    ▶ تشغيل
                  </button>
                  <button
                    type="button"
                    onClick={stopNatureSound}
                    className="rounded-xl bg-rose-900/80 px-3 py-1.5 text-xs font-bold text-rose-100 hover:bg-rose-800"
                  >
                    ⏹ إيقاف
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-3">
          <div className="text-xs text-slate-300">
            🎵 ملف صوتي مخصص:{' '}
            <strong className="text-teal-300">
              {customAudioName || 'لا يوجد ملف محدد'}
            </strong>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="cursor-pointer rounded-xl bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700">
              📂 اختيار ملف
              <input
                type="file"
                accept="audio/*"
                onChange={handleCustomFileChange}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={playCustomAudio}
              disabled={!customAudioUrl}
              className="rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-500 disabled:opacity-40"
            >
              ▶ تشغيل الملف
            </button>
            <button
              type="button"
              onClick={stopCustomAudio}
              className="rounded-xl bg-rose-900/80 px-3 py-1.5 text-xs font-bold text-rose-100 hover:bg-rose-800"
            >
              ⏹ إيقاف الملف
            </button>
          </div>
          {customAudioUrl && (
            <audio
              ref={customAudioRef}
              src={customAudioUrl}
              onEnded={() => setIsCustomPlaying(false)}
            />
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-indigo-300">
            🏞 مشاهد الطبيعة الحية والتأمل البصري
          </h3>

          <div className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950 px-3 py-1.5">
            <button
              type="button"
              onClick={() =>
                setSceneZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))
              }
              title="تصغير المشهد (عدسة تصغير)"
              className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-200 hover:bg-slate-700"
            >
              🔍➖ تصغير
            </button>
            <span className="text-xs font-bold text-teal-300">
              {Math.round(sceneZoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() =>
                setSceneZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))
              }
              title="تكبير المشهد (عدسة تكبير)"
              className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-200 hover:bg-slate-700"
            >
              🔍➕ تكبير
            </button>
          </div>
        </div>

        {currentScene && (
          <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 sm:h-96">
            <img
              src={currentScene.imageUrl}
              alt={currentScene.title}
              style={{
                transform: `scale(${sceneZoom})`,
              }}
              className={`h-full w-full object-cover transition-transform duration-700 ${
                isScenePlaying ? 'animate-pulse' : ''
              }`}
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent p-4">
              <div className="text-base font-bold text-white">
                {currentScene.title}
              </div>
              <div className="text-xs text-slate-300">
                {currentScene.subtitle}
              </div>
            </div>
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {scenes.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                setSelectedSceneIndex(idx)
                setIsScenePlaying(true)
              }}
              className={`rounded-xl px-3 py-2 text-xs font-medium transition ${
                selectedSceneIndex === idx
                  ? 'bg-indigo-500 font-bold text-white'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {sc.title}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
            <span className="text-xs font-semibold text-slate-300">
              🎬 المشهد البصري:
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setIsScenePlaying(true)}
                className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                ▶ تشغيل المشهد
              </button>
              <button
                type="button"
                onClick={() => setIsScenePlaying(false)}
                className="rounded-xl bg-rose-900/80 px-3 py-1.5 text-xs font-bold text-rose-100 hover:bg-rose-800"
              >
                ⏹ إيقاف المشهد
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
            <span className="text-xs font-semibold text-slate-300">
              🌿 صوت الطبيعة:
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => startNatureSound(activeTrack || 'forest')}
                className="rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-500"
              >
                ▶ تشغيل الصوت
              </button>
              <button
                type="button"
                onClick={stopNatureSound}
                className="rounded-xl bg-rose-900/80 px-3 py-1.5 text-xs font-bold text-rose-100 hover:bg-rose-800"
              >
                ⏹ إيقاف الصوت
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
            <span className="text-xs font-semibold text-slate-300">
              🎙 التأمل الصوتي:
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onSpeak(
                    'أغمضي عينيكِ بهدوء، استشعري نسمات الطبيعة من حولكِ، خذي شهيقاً عميقاً لمدة أربع ثواني، ثم أخرجي الزفير ببطء وأمان.'
                  )
                }
                className="rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-500"
              >
                ▶ تشغيل
              </button>
              <button
                type="button"
                onClick={onStopAllSpeech}
                className="rounded-xl bg-rose-900/80 px-3 py-1.5 text-xs font-bold text-rose-100 hover:bg-rose-800"
              >
                ⏹ إيقاف
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
      
  )
}
