'use client'

import React, { useState, useEffect, useRef } from 'react'
import {
  DEFAULT_SITE_CONTENT,
  STORAGE_KEY_CONTENT,
  SiteContentData,
  LANGUAGES,
  LanguageCode,
} from '@/lib/app-data'
import ArtStudio from '@/components/ArtStudio'
import NatureAndBreathing from '@/components/NatureAndBreathing'

interface GratitudeItem {
  id: string
  text: string
  date: string
  selected: boolean
}

export default function SavingALifeApp() {
  const [content, setContent] = useState<SiteContentData>(DEFAULT_SITE_CONTENT)
  const [lang, setLang] = useState<LanguageCode>('ar')
  const [activeTab, setActiveTab] = useState<
    'home' | 'companion' | 'breathing' | 'nature' | 'art' | 'writing' | 'skills'
  >('home')
  const [showGuide, setShowGuide] = useState(false)

  const [selectedCharId, setSelectedCharId] = useState('lotus')
  const [voiceMode, setVoiceMode] = useState<'auto' | 'custom'>('auto')
  const [voiceGender, setVoiceGender] = useState<'female' | 'male'>('female')
  const [speechRate, setSpeechRate] = useState(0.95)
  const [speechPitch, setSpeechPitch] = useState(1.05)
  const [userMessage, setUserMessage] = useState('')
  const [companionReply, setCompanionReply] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [stopAllSignal, setStopAllSignal] = useState(0)

  const [isRecording, setIsRecording] = useState(false)
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null)
  const [uploadedVoiceUrl, setUploadedVoiceUrl] = useState<string | null>(null)
  const [uploadedVoiceName, setUploadedVoiceName] = useState('')
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const customVoicePlayerRef = useRef<HTMLAudioElement | null>(null)

  const [breathPhase, setBreathPhase] = useState<'idle' | 'inhale' | 'hold' | 'exhale'>('idle')
  const [breathSeconds, setBreathSeconds] = useState(0)
  const [isBreathingActive, setIsBreathingActive] = useState(false)

  const [gratitudeInput, setGratitudeInput] = useState('')
  const [gratitudeList, setGratitudeList] = useState<GratitudeItem[]>([])
  const [writingPrompt, setWritingPrompt] = useState('اكتبي بحرية كل ما يثقل قلبكِ الآن دون قيود...')
  const [freeWritingText, setFreeWritingText] = useState('')
  const [writingSavedMsg, setWritingSavedMsg] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONTENT)
      if (saved) {
        const parsed = JSON.parse(saved)
        setContent({ ...DEFAULT_SITE_CONTENT, ...parsed })
        setCompanionReply(parsed.companionWelcome || DEFAULT_SITE_CONTENT.companionWelcome)
      } else {
        setCompanionReply(DEFAULT_SITE_CONTENT.companionWelcome)
      }

      const savedGratitude = localStorage.getItem('sal_gratitude_list')
      if (savedGratitude) setGratitudeList(JSON.parse(savedGratitude))

      const savedWriting = localStorage.getItem('sal_free_writing')
      if (savedWriting) setFreeWritingText(savedWriting)
    } catch {
      setCompanionReply(DEFAULT_SITE_CONTENT.companionWelcome)
    }
  }, [])
  const formatSecondsSpeech = (rawText: string) => {
    return rawText
      .replace(/(\d+)\s*ث\b/g, '$1 ثواني')
      .replace(/\bث\b/g, 'ثواني')
  }

  const stopAllSounds = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    if (customVoicePlayerRef.current) {
      customVoicePlayerRef.current.pause()
      customVoicePlayerRef.current.currentTime = 0
    }
    setIsSpeaking(false)
    setStopAllSignal((s) => s + 1)
  }

  const speakRescueText = (textToSpeak: string) => {
    const cleanText = formatSecondsSpeech(textToSpeak)
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }

    const activeCustomAudio = uploadedVoiceUrl || recordedAudioUrl
    if (voiceMode === 'custom' && activeCustomAudio && customVoicePlayerRef.current) {
      customVoicePlayerRef.current.src = activeCustomAudio
      customVoicePlayerRef.current.play().catch(() => {})
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(cleanText)
      utterance.lang = lang === 'en' ? 'en-US' : lang === 'fr' ? 'fr-FR' : 'ar-SA'
      utterance.rate = speechRate

      const voices = window.speechSynthesis.getVoices()
      if (voiceMode === 'custom') {
        utterance.pitch = voiceGender === 'male' ? 0.85 : 1.12
      } else {
        utterance.pitch = voiceGender === 'male' ? 0.78 : 1.18
      }

      const matchedVoice = voices.find((v) => {
        const nameLower = v.name.toLowerCase()
        const isLangMatch =
          lang === 'en'
            ? v.lang.startsWith('en')
            : lang === 'fr'
            ? v.lang.startsWith('fr')
            : v.lang.startsWith('ar')
        if (!isLangMatch) return false
        if (voiceGender === 'male') {
          return (
            nameLower.includes('male') ||
            nameLower.includes('hamed') ||
            nameLower.includes('tariq') ||
            nameLower.includes('naayf') ||
            nameLower.includes('maged') ||
            nameLower.includes('david')
          )
        }
        return (
          nameLower.includes('female') ||
          nameLower.includes('salma') ||
          nameLower.includes('fatima') ||
          nameLower.includes('laila') ||
          nameLower.includes('zira')
        )
      })

      if (matchedVoice) {
        utterance.voice = matchedVoice
      }

      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      utterance.onerror = () => setIsSpeaking(false)
      window.speechSynthesis.speak(utterance)
    }
  }

  const handleSendToCompanion = (e: React.FormEvent) => {
    e.preventDefault()
    if (!userMessage.trim()) return
    const randomRescue =
      content.randomPhrases[Math.floor(Math.random() * content.randomPhrases.length)] ||
      'أنا أسمعكِ بكل حب، أنتِ في أمان الآن وكل شيء سيمر بسلام.'
    setCompanionReply(randomRescue)
    setUserMessage('')
    speakRescueText(randomRescue)
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      audioChunksRef.current = []
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data)
      }
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        const url = URL.createObjectURL(blob)
        setRecordedAudioUrl(url)
        setVoiceMode('custom')
        stream.getTracks().forEach((t) => t.stop())
      }
      recorder.start()
      mediaRecorderRef.current = recorder
      setIsRecording(true)
    } catch {
      alert('يرجى السماح بالوصول إلى الميكروفون لتسجيل بصمة صوتكِ.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }
  useEffect(() => {
    if (!isBreathingActive) return
    const timer = setInterval(() => {
      setBreathSeconds((prev) => {
        if (breathPhase === 'inhale') {
          if (prev >= 4) {
            setBreathPhase('hold')
            speakRescueText('احبسي النفس بهدوء لمدة أربع ثواني')
            return 1
          }
          return prev + 1
        }
        if (breathPhase === 'hold') {
          if (prev >= 4) {
            setBreathPhase('exhale')
            speakRescueText('أخرجي الزفير ببطء لمدة ست ثواني')
            return 1
          }
          return prev + 1
        }
        if (breathPhase === 'exhale') {
          if (prev >= 6) {
            setBreathPhase('inhale')
            speakRescueText('خذي شهيقاً عميقاً لمدة أربع ثواني')
            return 1
          }
          return prev + 1
        }
        return 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [isBreathingActive, breathPhase])

  const startBreathing = () => {
    setIsBreathingActive(true)
    setBreathPhase('inhale')
    setBreathSeconds(1)
    speakRescueText('خذي شهيقاً عميقاً لمدة أربع ثواني')
  }

  const stopBreathing = () => {
    setIsBreathingActive(false)
    setBreathPhase('idle')
    setBreathSeconds(0)
    stopAllSounds()
  }

  const addGratitude = (e: React.FormEvent) => {
    e.preventDefault()
    if (!gratitudeInput.trim()) return
    const newItem: GratitudeItem = {
      id: `g-${Date.now()}`,
      text: gratitudeInput.trim(),
      date: new Date().toLocaleDateString('ar-KW'),
      selected: false,
    }
    const updated = [newItem, ...gratitudeList]
    setGratitudeList(updated)
    localStorage.setItem('sal_gratitude_list', JSON.stringify(updated))
    setGratitudeInput('')
  }

  const exportGratitude = (onlySelected: boolean, mode: 'txt' | 'print') => {
    const items = onlySelected
      ? gratitudeList.filter((i) => i.selected)
      : gratitudeList
    if (items.length === 0) {
      alert(onlySelected ? 'يرجى تحديد عنصر واحد على الأقل أولاً.' : 'دفتر الامتنان فارغ حالياً.')
      return
    }
    const lines = items.map((item, idx) => `${idx + 1}. [${item.date}] ${item.text}`).join('\n')
    if (mode === 'txt') {
      const blob = new Blob([`دفتر الامتنان — إنقاذ حياة\n\n${lines}`], {
        type: 'text/plain;charset=utf-8',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `gratitude-${onlySelected ? 'selected' : 'all'}.txt`
      a.click()
    } else {
      const win = window.open('', '_blank')
      if (!win) return
      const htmlItems = items
        .map((i) => `<li style="margin-bottom:10px;"><strong>${i.date}:</strong> ${i.text}</li>`)
        .join('')
      win.document.write(
        `<html dir="rtl"><head><title>دفتر الامتنان — إنقاذ حياة</title></head><body style="font-family:sans-serif;padding:30px;"><h2>✨ دفتر الامتنان — إنقاذ حياة</h2><ul>${htmlItems}</ul><script>window.print();</script></body></html>`
      )
      win.document.close()
    }
  }

  const currentLangObj = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0]
  const currentCharacter =
    content.characters.find((c) => c.id === selectedCharId) || content.characters[0]

  return (
    <div dir={currentLangObj.dir} className="min-h-screen bg-slate-950 text-slate-100">
      <audio ref={customVoicePlayerRef} className="hidden" />

      {/* النقطة 2 و 3: شريط علوي يضم الشعار (يعود للرئيسية)، اللغات بالأعلام في الأعلى، دليل الاستخدام، والزر الموحد لإيقاف كل الأصوات */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 text-right transition hover:opacity-90"
            title="العودة للصفحة الرئيسية"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-500/15 text-2xl text-teal-400">
              🌙
            </span>
            <div>
              <div className="text-base font-extrabold text-white">
                {content.heroTitle}
              </div>
              <div className="text-[11px] text-teal-400">
                اضغطي على الشعار للعودة للرئيسية
              </div>
            </div>
          </button>

          {/* النقطة 2: اللغات واللهجات بالأعلام في أعلى الصفحة مباشرة */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/90 p-1.5">
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLang(item.code)}
                className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                  lang === item.code
                    ? 'bg-teal-500 text-slate-950 shadow'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span className="text-sm">{item.flag}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="rounded-xl border border-indigo-500/40 bg-indigo-950/60 px-3 py-2 text-xs font-bold text-indigo-200 hover:bg-indigo-900/70"
            >
              📖 دليل الاستخدام
            </button>

            {/* النقطة 3: زر موحد لإيقاف كل الأصوات بما فيها الكائن */}
            <button
              type="button"
              onClick={stopAllSounds}
              className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-lg shadow-rose-600/20 hover:bg-rose-500"
            >
              ⏹ إيقاف كل الأصوات
            </button>
          </div>
        </div>
      </header>
      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-teal-500/40 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-teal-300">
                📖 دليل استخدام مساحة «إنقاذ حياة»
              </h2>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-700"
              >
                ✕ إغلاق
              </button>
            </div>
            <ul className="space-y-3 text-sm leading-relaxed text-slate-200">
              <li>
                <strong>1. الشعار واللغات:</strong> اضغطي على شعار الموقع في الأعلى للعودة للصفحة الرئيسية في أي وقت، واختاري اللغة أو اللهجة من شريط الأعلام العلوي.
              </li>
              <li>
                <strong>2. إيقاف الأصوات:</strong> زر <strong>«⏹ إيقاف كل الأصوات»</strong> في الشريط العلوي يوقف فوراً صوت الكائن وأصوات الطبيعة والتسجيل، كما يوجد زر إيقاف مستقل بجانب كل صوت.
              </li>
              <li>
                <strong>3. الكائن وبصمة الصوت:</strong> اختاري بين <strong>الصوت التلقائي (ذكر / بنت)</strong> أو <strong>بصمة صوتكِ / الملف المرفوع</strong>، وسينطق الكائن عبارات إنقاذ حياة بنبرة هادئة دون تكرار كلامكِ.
              </li>
              <li>
                <strong>4. التنفس والطبيعة:</strong> اتبعي عدّاد التنفس بالثواني الكاملة، أو استمتعي بمشاهد الطبيعة مع عدسة التكبير والتصغير وأزرار التحكم المستقلة.
              </li>
              <li>
                <strong>5. استوديو الفن والكتابة:</strong> ارسمي بأشكال التناظر الهندسي فوق اللوحة، أو اكتبي في <strong>دفتر الامتنان</strong> و<strong>العلاج بالكتابة</strong> مع إمكانية التصدير والطباعة.
              </li>
            </ul>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <nav className="flex flex-wrap gap-2 rounded-3xl border border-slate-800 bg-slate-900/80 p-2">
          {[
            { id: 'home', label: '🏠 الرئيسية وحقيبة الأمان' },
            { id: 'companion', label: '🪷 الكائن والصوت والمسجل' },
            { id: 'breathing', label: '🌬 التنفس بالثواني' },
            { id: 'nature', label: '🏞 الطبيعة والتأمل' },
            { id: 'art', label: '🎨 استوديو الفن والتناظر' },
            { id: 'writing', label: '✍️ دفتر الامتنان والعلاج بالكتابة' },
            { id: 'skills', label: '🛡️ مهارات التوازن والهلع' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`rounded-2xl px-4 py-2.5 text-xs font-bold transition ${
                activeTab === tab.id
                  ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {activeTab === 'home' && (
          <div className="space-y-6">
            <section className="rounded-3xl border border-teal-500/30 bg-gradient-to-br from-slate-900 via-teal-950/30 to-slate-900 p-6 md:p-8">
              <h1 className="text-2xl font-extrabold text-white md:text-3xl">
                {content.heroTitle}
              </h1>
              <p className="mt-2 text-sm text-slate-300">{content.heroSubtitle}</p>

              <div className="mt-5 rounded-2xl border border-teal-500/30 bg-slate-950/70 p-5">
                <div className="text-base font-bold text-teal-300">
                  {content.safetyTitle}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  {content.safetyText}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => speakRescueText(content.safetyText)}
                    className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-500"
                  >
                    ▶ استمعي لرسالة الأمان
                  </button>
                  <button
                    type="button"
                    onClick={stopAllSounds}
                    className="rounded-xl bg-rose-900/80 px-4 py-2 text-xs font-bold text-rose-100 hover:bg-rose-800"
                  >
                    ⏹ إيقاف الصوت
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('breathing')}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                  >
                    🌬 ابدئي تمرين التنفس الآن
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}
        {activeTab === 'companion' && (
          <div className="space-y-5 rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-3xl border border-teal-400/40 bg-slate-950 text-4xl">
                  {currentCharacter?.imageUrl ? (
                    <img
                      src={currentCharacter.imageUrl}
                      alt={currentCharacter.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    currentCharacter?.emoji
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-teal-300">
                    {currentCharacter?.name}
                  </h2>
                  <p className="text-xs text-slate-400">{currentCharacter?.role}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {content.characters.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedCharId(ch.id)}
                    className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                      selectedCharId === ch.id
                        ? 'bg-teal-500 text-slate-950'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {ch.emoji} {ch.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-teal-500/30 bg-slate-950/80 p-4">
              <p className="text-sm leading-relaxed text-teal-100">{companionReply}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => speakRescueText(companionReply)}
                  className="rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-500"
                >
                  ▶ تشغيل صوت الكائن
                </button>
                <button
                  type="button"
                  onClick={stopAllSounds}
                  className="rounded-xl bg-rose-900/80 px-3.5 py-2 text-xs font-bold text-rose-100 hover:bg-rose-800"
                >
                  ⏹ إيقاف الكائن
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const phrase =
                      content.randomPhrases[
                        Math.floor(Math.random() * content.randomPhrases.length)
                      ]
                    setCompanionReply(phrase)
                    speakRescueText(phrase)
                  }}
                  className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  ✨ عبارة إنقاذ حياة جديدة
                </button>
              </div>
            </div>

            <form onSubmit={handleSendToCompanion} className="flex gap-2">
              <input
                type="text"
                value={userMessage}
                onChange={(e) => setUserMessage(e.target.value)}
                placeholder="اكتبي ما تشعرين به هنا (سيرد الكائن بعبارة إنقاذ حياة دون تكرار كلامكِ)..."
                className="flex-1 rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-teal-400"
              />
              <button
                type="submit"
                className="rounded-2xl bg-teal-500 px-5 py-3 text-xs font-extrabold text-slate-950 hover:bg-teal-400"
              >
                إرسال
              </button>
            </form>

            {/* النقطة 1: حصر الأصوات في خيارين فقط + تحديد الذكر والأنثى + المسجل والملف المرفوع */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="text-xs font-bold text-teal-300">
                  🎙 اختيار مصدر الصوت (خياران فقط):
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVoiceMode('auto')}
                    className={`rounded-xl p-2.5 text-xs font-bold ${
                      voiceMode === 'auto'
                        ? 'bg-teal-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    🤖 1. صوت تلقائي
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoiceMode('custom')}
                    className={`rounded-xl p-2.5 text-xs font-bold ${
                      voiceMode === 'custom'
                        ? 'bg-teal-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    🎤 2. بصمة صوتكِ / ملف مرفوع
                  </button>
                </div>

                <div className="text-xs font-bold text-slate-300">
                  👤 نوع النبرة الصوتية:
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVoiceGender('female')}
                    className={`rounded-xl p-2 text-xs font-bold ${
                      voiceGender === 'female'
                        ? 'bg-pink-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    👩 صوت بنت (أنثوي)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoiceGender('male')}
                    className={`rounded-xl p-2 text-xs font-bold ${
                      voiceGender === 'male'
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    👨 صوت ذكر (رجالي)
                  </button>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="text-xs font-bold text-indigo-300">
                  ⏺ مسجل الصوت أو رفع ملف صوتي لنطق عبارات الإنقاذ:
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={startRecording}
                    disabled={isRecording}
                    className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-40"
                  >
                    {isRecording ? '🔴 جاري التسجيل...' : '🎙 تشغيل التسجيل'}
                  </button>
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="rounded-xl bg-slate-800 px-3 py-2 text-xs font-bold text-slate-200"
                  >
                    ⏹ إيقاف المسجل
                  </button>
                  <label className="cursor-pointer rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white">
                    📂 رفع ملف صوتي
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (!f) return
                        setUploadedVoiceUrl(URL.createObjectURL(f))
                        setUploadedVoiceName(f.name)
                        setVoiceMode('custom')
                      }}
                    />
                  </label>
                </div>
                <p className="text-[11px] text-slate-400">
                  {uploadedVoiceName
                    ? `الملف المرفوع: ${uploadedVoiceName}`
                    : recordedAudioUrl
                    ? 'تم حفظ بصمة صوتكِ بنجاح وجاهزة لنطق عبارات الإنقاذ.'
                    : 'يعمل الكائن بنطق عبارات إنقاذ حياة تلقائياً حتى بدون تسجيل صوت.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'breathing' && (
          <div className="space-y-5 rounded-3xl border border-slate-800 bg-slate-900/70 p-6 text-center">
            <h2 className="text-xl font-bold text-teal-300">
              🌬 تمرين التنفس الهادئ (4 - 4 - 6 ثواني)
            </h2>
            <div className="mx-auto flex h-48 w-48 flex-col items-center justify-center rounded-full border-4 border-teal-400/50 bg-teal-950/30 shadow-xl">
              <div className="text-lg font-extrabold text-white">
                {breathPhase === 'idle' && 'مستعدة؟'}
                {breathPhase === 'inhale' && 'شهيق عميق'}
                {breathPhase === 'hold' && 'حبس النفس'}
                {breathPhase === 'exhale' && 'زفير بطيء'}
              </div>
              <div className="mt-1 text-2xl font-black text-teal-300">
                {breathSeconds > 0 ? `${breathSeconds} ثواني` : '—'}
              </div>
            </div>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={startBreathing}
                className="rounded-2xl bg-teal-500 px-6 py-3 text-xs font-extrabold text-slate-950 hover:bg-teal-400"
              >
                ▶ ابدئي التمرين
              </button>
              <button
                type="button"
                onClick={stopBreathing}
                className="rounded-2xl bg-rose-900/80 px-6 py-3 text-xs font-extrabold text-rose-100 hover:bg-rose-800"
              >
                ⏹ إيقاف التمرين
              </button>
            </div>
          </div>
        )}

        {activeTab === 'nature' && (
          <NatureAndBreathing
            scenes={content.natureScenes}
            onSpeak={speakRescueText}
            onStopAllSpeech={stopAllSounds}
            stopAllSignal={stopAllSignal}
          />
        )}

        {activeTab === 'art' && <ArtStudio />}

        {activeTab === 'writing' && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* دفتر الامتنان: تصدير وطباعة للكل أو للعناصر المحددة */}
            <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
              <h2 className="text-lg font-bold text-amber-300">
                ✨ دفتر الامتنان اليومي
              </h2>
              <form onSubmit={addGratitude} className="flex gap-2">
                <input
                  type="text"
                  value={gratitudeInput}
                  onChange={(e) => setGratitudeInput(e.target.value)}
                  placeholder="اكتبي شيئاً جميلاً تشعرين بالامتنان له اليوم..."
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-slate-950"
                >
                  ➕ إضافة
                </button>
              </form>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => exportGratitude(false, 'txt')}
                  className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
                >
                  📥 تصدير الكل (ملف)
                </button>
                <button
                  type="button"
                  onClick={() => exportGratitude(true, 'txt')}
                  className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs text-teal-300 hover:bg-slate-700"
                >
                  📥 تصدير المحدد فقط
                </button>
                <button
                  type="button"
                  onClick={() => exportGratitude(false, 'print')}
                  className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  🖨 طباعة الكل
                </button>
                <button
                  type="button"
                  onClick={() => exportGratitude(true, 'print')}
                  className="rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-500"
                >
                  🖨 طباعة المحدد فقط
                </button>
              </div>

              <div className="max-h-72 space-y-2 overflow-y-auto">
                {gratitudeList.length === 0 && (
                  <p className="text-xs text-slate-400">
                    لا توجد عناصر مسجلة بعد. ابدئي بكتابة أول نعمة أو لحظة جميلة.
                  </p>
                )}
                {gratitudeList.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3"
                  >
                    <label className="flex flex-1 cursor-pointer items-center gap-2.5 text-sm">
                      <input
                        type="checkbox"
                        checked={item.selected}
                        onChange={() => {
                          const updated = gratitudeList.map((g) =>
                            g.id === item.id ? { ...g, selected: !g.selected } : g
                          )
                          setGratitudeList(updated)
                          localStorage.setItem('sal_gratitude_list', JSON.stringify(updated))
                        }}
                        className="h-4 w-4 accent-teal-500"
                      />
                      <span>{item.text}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = gratitudeList.filter((g) => g.id !== item.id)
                        setGratitudeList(updated)
                        localStorage.setItem('sal_gratitude_list', JSON.stringify(updated))
                      }}
                      className="text-xs text-rose-400 hover:text-rose-300"
                    >
                      🗑
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* قسم العلاج بالكتابة */}
            <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900/70 p-5">
              <h2 className="text-lg font-bold text-teal-300">
                ✍️ العلاج بالكتابة والتفريغ الآمن
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'اكتبي رسالة طمأنينة لنفسكِ في المستقبل...',
                  'ما الذي يقلقني الآن وكيف يمكنني تخفيفه خطوة بخطوة؟',
                  'ثلاثة أشياء تجاوزتُها بنجاح وأفخر بنفسي لأجلها...',
                ].map((promptText, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setWritingPrompt(promptText)}
                    className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-700"
                  >
                    💡 تمرين {idx + 1}
                  </button>
                ))}
              </div>
              <div className="rounded-xl border border-teal-500/20 bg-slate-950/70 p-3 text-xs text-teal-200">
                {writingPrompt}
              </div>
              <textarea
                rows={7}
                value={freeWritingText}
                onChange={(e) => setFreeWritingText(e.target.value)}
                placeholder="ابدئي الكتابة هنا بكل أمان وخصوصية..."
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 p-3.5 text-sm leading-relaxed text-white outline-none focus:border-teal-400"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.setItem('sal_free_writing', freeWritingText)
                      setWritingSavedMsg('✅ تم حفظ كتابتكِ بأمان')
                      setTimeout(() => setWritingSavedMsg(''), 2500)
                    }}
                    className="rounded-xl bg-teal-500 px-4 py-2 text-xs font-extrabold text-slate-950"
                  >
                    💾 حفظ في مساحتي
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFreeWritingText('')
                      localStorage.removeItem('sal_free_writing')
                    }}
                    className="rounded-xl bg-rose-900/80 px-4 py-2 text-xs font-bold text-rose-100"
                  >
                    🔥 تفريغ الورقة
                  </button>
                </div>
                {writingSavedMsg && (
                  <span className="text-xs font-bold text-teal-300">{writingSavedMsg}</span>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="grid gap-4 md:grid-cols-2">
            {content.sections.map((sec) => (
              <div
                key={sec.id}
                className="space-y-3 rounded-3xl border border-slate-800 bg-slate-900/70 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-xl bg-teal-500/15 px-3 py-1 text-xs font-bold text-teal-300">
                    {sec.badge}
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        speakRescueText(`${sec.title}. ${sec.description}. ${sec.steps.join('. ')}`)
                      }
                      className="rounded-lg bg-teal-600 px-2.5 py-1 text-xs font-bold text-white"
                    >
                      ▶ استماع
                    </button>
                    <button
                      type="button"
                      onClick={stopAllSounds}
                      className="rounded-lg bg-rose-900/80 px-2.5 py-1 text-xs font-bold text-rose-100"
                    >
                      ⏹ إيقاف
                    </button>
                  </div>
                </div>
                <h3 className="text-base font-bold text-white">{sec.title}</h3>
                <p className="text-xs text-slate-400">{sec.description}</p>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {sec.steps.map((st, idx) => (
                    <li key={idx} className="rounded-xl bg-slate-950/70 p-2.5">
                      {st}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
