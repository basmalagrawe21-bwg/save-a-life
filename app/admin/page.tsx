'use client'

import React, { useState, useEffect } from 'react'
import {
  DEFAULT_SITE_CONTENT,
  STORAGE_KEY_CONTENT,
  SiteContentData,
  CompanionCharacter,
  NatureScene,
  ContentSection,
} from '@/lib/app-data'

export default function AdminDashboardPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [content, setContent] = useState<SiteContentData>(DEFAULT_SITE_CONTENT)
  const [activeTab, setActiveTab] = useState<'texts' | 'characters' | 'phrases' | 'nature' | 'sections'>('texts')
  const [savedNotice, setSavedNotice] = useState('')

  useEffect(() => {
    const auth = sessionStorage.getItem('sal_admin_auth')
    if (auth === 'true') setIsAuthenticated(true)

    try {
      const saved = localStorage.getItem(STORAGE_KEY_CONTENT)
      if (saved) {
        setContent({ ...DEFAULT_SITE_CONTENT, ...JSON.parse(saved) })
      }
    } catch {
      // ignore
    }
  }, [])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === 'basmala2026' || password === 'admin1234') {
      setIsAuthenticated(true)
      sessionStorage.setItem('sal_admin_auth', 'true')
      setError('')
    } else {
      setError('كلمة المرور غير صحيحة')
    }
  }

  const saveAll = (updated: SiteContentData) => {
    setContent(updated)
    localStorage.setItem(STORAGE_KEY_CONTENT, JSON.stringify(updated))
    setSavedNotice('✅ تم حفظ التغييرات وتطبيقها على الموقع بنجاح!')
    setTimeout(() => setSavedNotice(''), 3000)
  }

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    onResult: (base64: string) => void
  ) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onResult(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
        >
          <div className="text-center">
            <div className="text-3xl">🔐</div>
            <h1 className="mt-2 text-xl font-bold text-teal-300">
              لوحة التحكم — إنقاذ حياة
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              مساحة إدارة النصوص والأقسام والصور والبيانات
            </p>
          </div>

          <input
            type="password"
            placeholder="أدخلي كلمة مرور الإدارة (admin1234)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-teal-400"
          />

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-xl bg-teal-500 py-3 text-sm font-bold text-slate-950 hover:bg-teal-400"
          >
            دخول لوحة التحكم
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 p-4 text-slate-100 md:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-800 bg-slate-900 p-5">
          <div>
            <h1 className="text-xl font-bold text-teal-300">
              ⚙️ لوحة التحكم الكاملة — Admin Dashboard
            </h1>
            <p className="text-xs text-slate-400">
              تحكم كامل في النصوص، الكلام، الصور، الأقسام، والبيانات
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => saveAll(DEFAULT_SITE_CONTENT)}
              className="rounded-xl bg-amber-900/60 px-3 py-2 text-xs text-amber-200 hover:bg-amber-800"
            >
              🔄 استعادة الافتراضي
            </button>
            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem('sal_admin_auth')
                setIsAuthenticated(false)
              }}
              className="rounded-xl bg-rose-900/70 px-3 py-2 text-xs text-rose-200 hover:bg-rose-800"
            >
              🚪 خروج
            </button>
          </div>
        </div>

        {savedNotice && (
          <div className="rounded-2xl border border-teal-500/40 bg-teal-950/70 p-3 text-center text-sm font-bold text-teal-200">
            {savedNotice}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'texts', label: '📝 النصوص الرئيسية' },
            { id: 'characters', label: '🪷 الشخصيات والكائنات' },
            { id: 'phrases', label: '💬 عبارات الإنقاذ' },
            { id: 'nature', label: '🏞 صور ومشاهد الطبيعة' },
            { id: 'sections', label: '📚 الأقسام والمهارات' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                activeTab === tab.id
                  ? 'bg-teal-500 text-slate-950'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'texts' && (
          <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-5">
            <div>
              <label className="mb-1 block text-xs text-slate-400">عنوان الموقع الرئيسي</label>
              <input
                type="text"
                value={content.heroTitle}
                onChange={(e) => setContent({ ...content, heroTitle: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">الوصف التعريفي</label>
              <input
                type="text"
                value={content.heroSubtitle}
                onChange={(e) => setContent({ ...content, heroSubtitle: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">رسالة ترحيب الكائن/الرفيق</label>
              <textarea
                rows={3}
                value={content.companionWelcome}
                onChange={(e) => setContent({ ...content, companionWelcome: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">عنوان حقيبة الأمان</label>
              <input
                type="text"
                value={content.safetyTitle}
                onChange={(e) => setContent({ ...content, safetyTitle: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">نص الطمأنينة في حقيبة الأمان</label>
              <textarea
                rows={3}
                value={content.safetyText}
                onChange={(e) => setContent({ ...content, safetyText: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => saveAll(content)}
              className="rounded-xl bg-teal-500 px-6 py-2.5 text-sm font-bold text-slate-950"
            >
              💾 حفظ النصوص
            </button>
          </div>
        )}

        {activeTab === 'characters' && (
          <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-5">
            <button
              type="button"
              onClick={() => {
                const newChar: CompanionCharacter = {
                  id: `char-${Date.now()}`,
                  name: 'رفيق جديد',
                  emoji: '✨',
                  role: 'دعم وطمأنينة',
                }
                saveAll({ ...content, characters: [...content.characters, newChar] })
              }}
              className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white"
            >
              ➕ إضافة شخصية جديدة
            </button>

            <div className="grid gap-3 md:grid-cols-2">
              {content.characters.map((ch, idx) => (
                <div key={ch.id} className="space-y-2 rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ch.emoji}
                      onChange={(e) => {
                        const list = [...content.characters]
                        list[idx] = { ...ch, emoji: e.target.value }
                        setContent({ ...content, characters: list })
                      }}
                      className="w-16 rounded-xl border border-slate-700 bg-slate-900 p-2 text-center text-lg"
                    />
                    <input
                      type="text"
                      value={ch.name}
                      onChange={(e) => {
                        const list = [...content.characters]
                                                 list[idx] = { ...ch, name: e.target.value }
                        setContent({ ...content, characters: list })
                      }}
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-900 p-2 text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    value={ch.role}
                    onChange={(e) => {
                      const list = [...content.characters]
                      list[idx] = { ...ch, role: e.target.value }
                      setContent({ ...content, characters: list })
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2 text-xs"
                  />
                  <div className="flex items-center justify-between pt-1">
                    <label className="cursor-pointer rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-teal-300">
                      🖼️ رفع صورة للشخصية
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(e, (base64) => {
                            const list = [...content.characters]
                            list[idx] = { ...ch, imageUrl: base64 }
                            saveAll({ ...content, characters: list })
                          })
                        }
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const list = content.characters.filter((_, i) => i !== idx)
                        saveAll({ ...content, characters: list })
                      }}
                      className="rounded-lg bg-rose-900/70 px-3 py-1.5 text-xs text-rose-200"
                    >
                      🗑 حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => saveAll(content)}
              className="rounded-xl bg-teal-500 px-6 py-2.5 text-sm font-bold text-slate-950"
            >
              💾 حفظ الشخصيات
            </button>
          </div>
        )}

        {activeTab === 'phrases' && (
          <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-5">
            <button
              type="button"
              onClick={() =>
                saveAll({
                  ...content,
                  randomPhrases: [...content.randomPhrases, 'عبارة طمأنينة جديدة...'],
                })
              }
              className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white"
            >
              ➕ إضافة عبارة جديدة
            </button>

            <div className="space-y-2">
              {content.randomPhrases.map((phrase, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={phrase}
                    onChange={(e) => {
                      const list = [...content.randomPhrases]
                      list[idx] = e.target.value
                      setContent({ ...content, randomPhrases: list })
                    }}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const list = content.randomPhrases.filter((_, i) => i !== idx)
                      saveAll({ ...content, randomPhrases: list })
                    }}
                    className="rounded-xl bg-rose-900/70 px-3 text-xs text-rose-200"
                  >
                    🗑
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => saveAll(content)}
              className="rounded-xl bg-teal-500 px-6 py-2.5 text-sm font-bold text-slate-950"
            >
              💾 حفظ العبارات
            </button>
          </div>
        )}

        {activeTab === 'nature' && (
          <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-5">
            <button
              type="button"
              onClick={() => {
                const newScene: NatureScene = {
                  id: `scene-${Date.now()}`,
                  title: '🌄 مشهد طبيعي جديد',
                  subtitle: 'وصف المشهد الهادئ',
                  imageUrl: 'https://unsplash.com',
                  soundType: 'forest',
                }
                saveAll({ ...content, natureScenes: [...content.natureScenes, newScene] })
              }}
              className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white"
            >
              ➕ إضافة مشهد طبيعي جديد
            </button>

            <div className="grid gap-4 md:grid-cols-2">
              {content.natureScenes.map((sc, idx) => (
                <div key={sc.id} className="space-y-2 rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <img src={sc.imageUrl} alt={sc.title} className="h-32 w-full rounded-xl object-cover" />
                  <input
                    type="text"
                    value={sc.title}
                    onChange={(e) => {
                      const list = [...content.natureScenes]
                      list[idx] = { ...sc, title: e.target.value }
                      setContent({ ...content, natureScenes: list })
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2 text-sm"
                  />
                  <input
                    type="text"
                    value={sc.subtitle}
                    onChange={(e) => {
                      const list = [...content.natureScenes]
                      list[idx] = { ...sc, subtitle: e.target.value }
                      setContent({ ...content, natureScenes: list })
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2 text-xs"
                  />
                  <div className="flex items-center justify-between pt-1">
                    <label className="cursor-pointer rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-teal-300">
                      🖼️ تغيير الصورة من الجهاز
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(e, (base64) => {
                            const list = [...content.natureScenes]
                            list[idx] = { ...sc, imageUrl: base64 }
                            saveAll({ ...content, natureScenes: list })
                          })
                        }
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const list = content.natureScenes.filter((_, i) => i !== idx)
                        saveAll({ ...content, natureScenes: list })
                      }}
                      className="rounded-lg bg-rose-900/70 px-3 py-1.5 text-xs text-rose-200"
                    >
                      🗑 حذف المشهد
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => saveAll(content)}
              className="rounded-xl bg-teal-500 px-6 py-2.5 text-sm font-bold text-slate-950"
            >
              💾 حفظ المشاهد
            </button>
          </div>
        )}

        {activeTab === 'sections' && (
          <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-5">
            <button
              type="button"
              onClick={() => {
                const newSec: ContentSection = {
                  id: `sec-${Date.now()}`,
                  category: 'custom',
                  badge: 'قسم جديد',
                  title: 'عنوان المهارة أو القسم',
                  description: 'شرح مختصر للمهارة',
                  steps: ['الخطوة الأولى', 'الخطوة الثانية'],
                }
                saveAll({ ...content, sections: [...content.sections, newSec] })
              }}
              className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white"
            >
              ➕ إضافة قسم / مهارة جديدة
            </button>

            <div className="space-y-4">
              {content.sections.map((sec, idx) => (
                <div key={sec.id} className="space-y-2 rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={sec.badge}
                      onChange={(e) => {
                        const list = [...content.sections]
                        list[idx] = { ...sec, badge: e.target.value }
                        setContent({ ...content, sections: list })
                      }}
                      className="w-36 rounded-xl border border-slate-700 bg-slate-900 p-2 text-xs"
                    />
                    <input
                      type="text"
                      value={sec.title}
                      onChange={(e) => {
                        const list = [...content.sections]
                        list[idx] = { ...sec, title: e.target.value }
                        setContent({ ...content, sections: list })
                      }}
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-900 p-2 text-sm font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const list = content.sections.filter((_, i) => i !== idx)
                        saveAll({ ...content, sections: list })
                      }}
                      className="rounded-xl bg-rose-900/70 px-3 text-xs text-rose-200"
                    >
                      🗑 حذف
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={sec.description}
                    onChange={(e) => {
                      const list = [...content.sections]
                      list[idx] = { ...sec, description: e.target.value }
                      setContent({ ...content, sections: list })
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2 text-xs"
                  />
                  <textarea
                    rows={3}
                    value={sec.steps.join('\n')}
                    onChange={(e) => {
                      const list = [...content.sections]
                      list[idx] = { ...sec, steps: e.target.value.split('\n') }
                      setContent({ ...content, sections: list })
                    }}
                    placeholder="كل خطوة في سطر مستقل"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2 text-xs"
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => saveAll(content)}
              className="rounded-xl bg-teal-500 px-6 py-2.5 text-sm font-bold text-slate-950"
            >
              💾 حفظ الأقسام
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

