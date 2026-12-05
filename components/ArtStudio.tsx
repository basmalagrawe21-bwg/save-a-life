'use client'

import React, { useRef, useState, useEffect } from 'react'

type SymmetryMode =
  | 'none'
  | 'mirror-x'
  | 'mirror-y'
  | 'quad'
  | 'mandala-6'
  | 'mandala-8'
  | 'mandala-12'
  | 'spiral'

const SYMMETRY_OPTIONS: { id: SymmetryMode; label: string; icon: string }[] = [
  { id: 'none', label: 'حر (بدون تناظر)', icon: '🖌' },
  { id: 'mirror-x', label: 'تناظر أفقي (يمين/يسار)', icon: '↔️' },
  { id: 'mirror-y', label: 'تناظر عمودي (أعلى/أسفل)', icon: '↕️' },
  { id: 'quad', label: 'تناظر رباعي', icon: '💠' },
  { id: 'mandala-6', label: 'نجمة سداسية (6)', icon: '❄️' },
  { id: 'mandala-8', label: 'ماندالا ثمانية (8)', icon: '🪷' },
  { id: 'mandala-12', label: 'زهرة كونية (12)', icon: '☀️' },
  { id: 'spiral', label: 'تناظر حلزوني مزدوج', icon: '🌀' },
]

const TEMPLATES = [
  { id: 'free', label: 'رسم حر', icon: '🖌' },
  { id: 'mandala', label: 'ماندالا متناظرة', icon: '❄️' },
  { id: 'lotus', label: 'زهرة اللوتس', icon: '🪷' },
  { id: 'moon', label: 'قمر ونجوم', icon: '🌙' },
  { id: 'waves', label: 'أمواج هادئة', icon: '🌊' },
  { id: 'butterfly', label: 'فراشة السكينة', icon: '🦋' },
  { id: 'tree', label: 'شجرة الحياة', icon: '🌳' },
  { id: 'heart', label: 'قلب الطمأنينة', icon: '🫧' },
  { id: 'sunflower', label: 'زهرة الشمس', icon: '🌻' },
]

const BACKGROUNDS = [
  { id: 'night', label: 'ليل هادئ', color: '#1e1b4b' },
  { id: 'paper', label: 'ورق ناصع', color: '#ffffff' },
  { id: 'warm', label: 'ورق دافئ', color: '#fef3c7' },
  { id: 'sky', label: 'سماء صافية', color: '#e0f2fe' },
  { id: 'meadow', label: 'مرج أخضر', color: '#dcfce7' },
  { id: 'sunset', label: 'أفق الغروب', color: '#ffe4e6' },
]

const MOOD_PALETTES: Record<string, { label: string; colors: string[] }> = {
  anxious: {
    label: '😰 قلق',
    colors: ['#38bdf8', '#818cf8', '#2dd4bf', '#a5f3fc', '#c7d2fe'],
  },
  sad: {
    label: '😔 حزن',
    colors: ['#fbbf24', '#fb7185', '#f472b6', '#fde68a', '#fed7aa'],
  },
  tired: {
    label: '🥱 إرهاق',
    colors: ['#34d399', '#a7f3d0', '#6ee7b7', '#bae6fd', '#e2e8f0'],
  },
  calm: {
    label: '🌿 هادئة',
    colors: ['#10b981', '#06b6d4', '#8b5cf6', '#f59e0b', '#ec4899'],
  },
}

export default function ArtStudio() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const [isDrawing, setIsDrawing] = useState(false)
  const [brushColor, setBrushColor] = useState('#38bdf8')
  const [brushSize, setBrushSize] = useState(5)
  const [tool, setTool] = useState<'brush' | 'shadow' | 'eraser'>('brush')
  const [symmetry, setSymmetry] = useState<SymmetryMode>('mandala-8')
  const [bgColor, setBgColor] = useState('#1e1b4b')
  const [selectedTemplate, setSelectedTemplate] = useState('free')
  const [selectedMood, setSelectedMood] = useState<string>('calm')
  const [zoomLevel, setZoomLevel] = useState<number>(1)
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
  const [filterEffect, setFilterEffect] = useState<string>('none')
  const [history, setHistory] = useState<ImageData[]>([])
  const [lastPos, setLastPos] = useState<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    saveHistory()
  }, [])

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', handleFsChange)
    return () => document.removeEventListener('fullscreenchange', handleFsChange)
  }, [])

  const saveHistory = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height)
    setHistory((prev) => [...prev.slice(-15), snap])
  }

  const handleUndo = () => {
    const canvas = canvasRef.current
    if (!canvas || history.length <= 1) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const newHist = [...history]
    newHist.pop()
    const previous = newHist[newHist.length - 1]
    if (previous) {
      ctx.putImageData(previous, 0, 0)
      setHistory(newHist)
    }
  }

  const clearCanvas = (customBg?: string) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const fill = customBg || bgColor
    ctx.fillStyle = fill
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    drawTemplateGuide(ctx, canvas.width, canvas.height, selectedTemplate)
    saveHistory()
  }
  const drawTemplateGuide = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    tmpl: string
  ) => {
    if (tmpl === 'free') return
    ctx.save()
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'
    ctx.lineWidth = 1.5
    const cx = w / 2
    const cy = h / 2

    if (tmpl === 'mandala' || tmpl === 'sunflower') {
      for (let r = 40; r <= 180; r += 35) {
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.stroke()
      }
      const petals = tmpl === 'sunflower' ? 16 : 8
      for (let i = 0; i < petals; i++) {
        const angle = (i * Math.PI * 2) / petals
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + Math.cos(angle) * 185, cy + Math.sin(angle) * 185)
        ctx.stroke()
      }
    } else if (tmpl === 'lotus') {
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4
        ctx.beginPath()
        ctx.ellipse(
          cx + Math.cos(angle) * 65,
          cy + Math.sin(angle) * 65,
          65,
          28,
          angle,
          0,
          Math.PI * 2
        )
        ctx.stroke()
      }
    } else if (tmpl === 'heart') {
      ctx.beginPath()
      ctx.moveTo(cx, cy + 80)
      ctx.bezierCurveTo(cx - 140, cy - 20, cx - 70, cy - 130, cx, cy - 50)
      ctx.bezierCurveTo(cx + 70, cy - 130, cx + 140, cy - 20, cx, cy + 80)
      ctx.stroke()
    } else if (tmpl === 'moon') {
      ctx.beginPath()
      ctx.arc(cx - 20, cy, 90, 0.3 * Math.PI, 1.7 * Math.PI)
      ctx.stroke()
    } else if (tmpl === 'waves') {
      for (let y = 80; y < h - 60; y += 55) {
        ctx.beginPath()
        for (let x = 40; x < w - 40; x += 10) {
          const wy = y + Math.sin(x * 0.03) * 18
          if (x === 40) ctx.moveTo(x, wy)
          else ctx.lineTo(x, wy)
        }
        ctx.stroke()
      }
    } else if (tmpl === 'butterfly') {
      ctx.beginPath()
      ctx.ellipse(cx - 65, cy - 35, 60, 40, -0.4, 0, Math.PI * 2)
      ctx.ellipse(cx + 65, cy - 35, 60, 40, 0.4, 0, Math.PI * 2)
      ctx.ellipse(cx - 50, cy + 45, 45, 30, 0.4, 0, Math.PI * 2)
      ctx.ellipse(cx + 50, cy + 45, 45, 30, -0.4, 0, Math.PI * 2)
      ctx.stroke()
    } else if (tmpl === 'tree') {
      ctx.beginPath()
      ctx.moveTo(cx, cy + 130)
      ctx.lineTo(cx, cy - 30)
      ctx.moveTo(cx, cy + 20)
      ctx.lineTo(cx - 65, cy - 45)
      ctx.moveTo(cx, cy + 10)
      ctx.lineTo(cx + 65, cy - 50)
      ctx.arc(cx, cy - 55, 85, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.restore()
  }

  const getCoords = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height

    if ('touches' in e) {
      const touch = e.touches[0]
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      }
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }
  const drawSymmetricalStroke = (
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    w: number,
    h: number
  ) => {
    const cx = w / 2
    const cy = h / 2

    const strokeLine = (ax: number, ay: number, bx: number, by: number) => {
      ctx.beginPath()
      ctx.moveTo(ax, ay)
      ctx.lineTo(bx, by)
      ctx.stroke()
    }

    if (symmetry === 'none') {
      strokeLine(x1, y1, x2, y2)
      return
    }

    if (symmetry === 'mirror-x') {
      strokeLine(x1, y1, x2, y2)
      strokeLine(w - x1, y1, w - x2, y2)
      return
    }

    if (symmetry === 'mirror-y') {
      strokeLine(x1, y1, x2, y2)
      strokeLine(x1, h - y1, x2, h - y2)
      return
    }

    if (symmetry === 'quad') {
      strokeLine(x1, y1, x2, y2)
      strokeLine(w - x1, y1, w - x2, y2)
      strokeLine(x1, h - y1, x2, h - y2)
      strokeLine(w - x1, h - y1, w - x2, h - y2)
      return
    }

    if (symmetry === 'spiral') {
      strokeLine(x1, y1, x2, y2)
      strokeLine(w - x1, h - y1, w - x2, h - y2)
      strokeLine(cx + (y1 - cy), cy - (x1 - cx), cx + (y2 - cy), cy - (x2 - cx))
      strokeLine(cx - (y1 - cy), cy + (x1 - cx), cx - (y2 - cy), cy + (x2 - cx))
      return
    }

    const slices =
      symmetry === 'mandala-6' ? 6 : symmetry === 'mandala-8' ? 8 : 12
    const dx1 = x1 - cx
    const dy1 = y1 - cy
    const dx2 = x2 - cx
    const dy2 = y2 - cy

    for (let i = 0; i < slices; i++) {
      const angle = (i * Math.PI * 2) / slices
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)

      const rx1 = cx + dx1 * cos - dy1 * sin
      const ry1 = cy + dx1 * sin + dy1 * cos
      const rx2 = cx + dx2 * cos - dy2 * sin
      const ry2 = cy + dx2 * sin + dy2 * cos
      strokeLine(rx1, ry1, rx2, ry2)

      const mrx1 = cx + dx1 * cos + dy1 * sin
      const mry1 = cy + dx1 * sin - dy1 * cos
      const mrx2 = cx + dx2 * cos + dy2 * sin
      const mry2 = cy + dx2 * sin - dy2 * cos
      strokeLine(mrx1, mry1, mrx2, mry2)
    }
  }

  const startDraw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    setIsDrawing(true)
    const pos = getCoords(e)
    setLastPos(pos)
  }

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawing || !lastPos) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const pos = getCoords(e)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = brushSize

    if (tool === 'eraser') {
      ctx.strokeStyle = bgColor
      ctx.shadowBlur = 0
    } else if (tool === 'shadow') {
      ctx.strokeStyle = brushColor
      ctx.shadowColor = brushColor
      ctx.shadowBlur = 16
    } else {
      ctx.strokeStyle = brushColor
      ctx.shadowBlur = 0
    }

    drawSymmetricalStroke(
      ctx,
      lastPos.x,
      lastPos.y,
      pos.x,
      pos.y,
      canvas.width,
      canvas.height
    )
    setLastPos(pos)
  }

  const endDraw = () => {
    if (isDrawing) {
      setIsDrawing(false)
      setLastPos(null)
      saveHistory()
    }
  }

  const toggleFullscreen = async () => {
    if (!containerRef.current) return
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      setIsFullscreen((prev) => !prev)
    }
  }

  const handleZoomIn = () => {
    setZoomLevel((prev) => (prev >= 2.2 ? 1 : Number((prev + 0.3).toFixed(1))))
  }

  const downloadPNG = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `saving-a-life-art-${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  const printCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dataUrl = canvas.toDataURL('image/png')
    const win = window.open('', '_blank')
    if (!win) return
    win.document.write(
      `<html><head><title>طباعة لوحتي — إنقاذ حياة</title></head><body style="margin:0;display:flex;justify-content:center;align-items:center;min-height:100vh;"><img src="${dataUrl}" style="max-width:100%;height:auto;" onload="window.print();window.close()" /></body></html>`
    )
    win.document.close()
  }

  const getFilterClass = () => {
    switch (filterEffect) {
      case '3d':
        return 'shadow-[0_20px_50px_rgba(45,212,191,0.45)] scale-[1.01] contrast-125 saturate-150'
      case 'aurora':
        return 'hue-rotate-30 brightness-110 saturate-150'
      case 'watercolor':
        return 'blur-[0.4px] contrast-110 saturate-125'
      case 'nebula':
        return 'invert-[0.06] contrast-125 saturate-200'
      default:
        return ''
    }
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
        <span className="text-xs font-semibold text-slate-300">
          🌈 ألوان لمزاجكِ:
        </span>
        {Object.entries(MOOD_PALETTES).map(([key, item]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setSelectedMood(key)
              setBrushColor(item.colors[0])
            }}
            className={`rounded-xl px-3 py-1.5 text-xs transition ${
              selectedMood === key
                ? 'bg-teal-500 font-bold text-slate-950'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {item.label}
          </button>
        ))}
        <div className="mr-auto flex items-center gap-1.5">
          {MOOD_PALETTES[selectedMood]?.colors.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setBrushColor(c)
                if (tool === 'eraser') setTool('brush')
              }}
              style={{ backgroundColor: c }}
              className={`h-7 w-7 rounded-full border-2 transition ${
                brushColor === c ? 'scale-110 border-white' : 'border-transparent'
              }`}
              aria-label={`اختيار اللون ${c}`}
            />
          ))}
          <input
            type="color"
            value={brushColor}
            onChange={(e) => {
              setBrushColor(e.target.value)
              if (tool === 'eraser') setTool('brush')
            }}
            className="h-7 w-7 cursor-pointer rounded-full border border-slate-600 bg-transparent"
            title="لون مخصص"
          />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
          <div className="mb-2 text-xs font-semibold text-slate-300">
            ✨ القوالب الجاهزة:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedTemplate(t.id)
                  const canvas = canvasRef.current
                  if (canvas) {
                    const ctx = canvas.getContext('2d')
                    if (ctx) {
                      ctx.fillStyle = bgColor
                      ctx.fillRect(0, 0, canvas.width, canvas.height)
                      drawTemplateGuide(ctx, canvas.width, canvas.height, t.id)
                      saveHistory()
                    }
                  }
                }}
                className={`rounded-xl px-2.5 py-1.5 text-xs transition ${
                  selectedTemplate === t.id
                    ? 'bg-teal-500 font-bold text-slate-950'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
          <div className="mb-2 text-xs font-semibold text-slate-300">
            🖼 لون الخلفية:
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {BACKGROUNDS.map((bg) => (
              <button
                key={bg.id}
                type="button"
                onClick={() => {
                  setBgColor(bg.color)
                  clearCanvas(bg.color)
                }}
                className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs transition ${
                  bgColor === bg.color
                    ? 'border-teal-400 bg-slate-800 font-bold text-white'
                    : 'border-slate-700 bg-slate-900 text-slate-300'
                }`}
              >
                <span
                  className="inline-block h-3.5 w-3.5 rounded-full border border-slate-500"
                  style={{ backgroundColor: bg.color }}
                />
                {bg.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTool('brush')}
            className={`rounded-xl px-3 py-1.5 text-xs ${
              tool === 'brush'
                ? 'bg-teal-500 font-bold text-slate-950'
                : 'bg-slate-800 text-slate-200'
            }`}
          >
            🖌 فرشاة
          </button>
          <button
            type="button"
            onClick={() => setTool('shadow')}
            className={`rounded-xl px-3 py-1.5 text-xs ${
              tool === 'shadow'
                ? 'bg-teal-500 font-bold text-slate-950'
                : 'bg-slate-800 text-slate-200'
            }`}
          >
            ✨ فرشاة مضيئة
          </button>
          <button
            type="button"
            onClick={() => setTool('eraser')}
            className={`rounded-xl px-3 py-1.5 text-xs ${
              tool === 'eraser'
                ? 'bg-rose-500 font-bold text-white'
                : 'bg-slate-800 text-slate-200'
            }`}
          >
            🧹 ممحاة
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {[
            { size: 2, label: '• رفيع' },
            { size: 6, label: '● متوسط' },
            { size: 14, label: '⬤ عريض' },
          ].map((b) => (
            <button
              key={b.size}
              type="button"
              onClick={() => setBrushSize(b.size)}
              className={`rounded-xl px-2.5 py-1.5 text-xs ${
                brushSize === b.size
                  ? 'bg-indigo-500 font-bold text-white'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
          >
            ↩ تراجع
          </button>
          <button
            type="button"
            onClick={() => clearCanvas()}
            className="rounded-xl bg-rose-950/70 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-900"
          >
            🗑 مسح اللوحة
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-teal-500/30 bg-slate-900/90 p-3">
        <div className="mb-2 text-xs font-bold text-teal-300">
          💠 أشكال التناظر الهندسي (اختاري نمط التناظر):
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {SYMMETRY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSymmetry(opt.id)}
              className={`rounded-xl px-3 py-2 text-xs font-medium transition ${
                symmetry === opt.id
                  ? 'bg-teal-500 font-bold text-slate-950 shadow-md shadow-teal-500/20'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {opt.icon} {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={containerRef}
        className={`relative overflow-hidden rounded-3xl border border-slate-700 bg-slate-950 transition-all ${
          isFullscreen
            ? 'fixed inset-0 z-50 flex flex-col items-center justify-center rounded-none bg-slate-950 p-4'
            : 'p-2'
        }`}
      >
        <div className="relative flex w-full items-center justify-center overflow-auto">
          <div
            style={{
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'center center',
            }}
            className="transition-transform duration-200"
          >
            <canvas
              ref={canvasRef}
              width={760}
              height={460}
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={endDraw}
              onMouseLeave={endDraw}
              onTouchStart={startDraw}
              onTouchMove={draw}
              onTouchEnd={endDraw}
              className={`max-w-full cursor-crosshair touch-none rounded-2xl border border-slate-800 transition-all ${getFilterClass()}`}
            />
          </div>

          <button
            type="button"
            onClick={handleZoomIn}
            title={`تكبير اللوحة (Zoom In) — الحالي ${Math.round(zoomLevel * 100)}%`}
            aria-label="تكبير اللوحة Zoom In"
            className="absolute bottom-4 left-4 z-20 flex items-center gap-1.5 rounded-full border border-teal-400/50 bg-slate-900/90 px-3.5 py-2.5 text-xs font-bold text-teal-300 shadow-lg backdrop-blur hover:bg-slate-800"
          >
            <svg
              xmlns="http://w3.org"
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="11" y1="8" x2="11" y2="14" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
            <span>{Math.round(zoomLevel * 100)}%</span>
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'none', label: '🔄 الأصل' },
              { id: '3d', label: '🧊 صورة 3D حية' },
              { id: 'aurora', label: '🌌 شفق مضيء' },
              { id: 'watercolor', label: '🎨 ألوان مائية' },
              { id: 'nebula', label: '🪐 سديم كوني' },
            ].map((fx) => (
              <button
                key={fx.id}
                type="button"
                onClick={() => setFilterEffect(fx.id)}
                className={`rounded-xl px-2.5 py-1.5 text-xs ${
                  filterEffect === fx.id
                    ? 'bg-indigo-500 font-bold text-white'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {fx.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={downloadPNG}
              className="rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-500"
            >
              💾 حفظ PNG
            </button>
            <button
              type="button"
              onClick={printCanvas}
              className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
            >
              🖨 طباعة اللوحة
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
            >
              {isFullscreen ? '🗗 إنهاء ملء الشاشة' : '⛶ ملء الشاشة'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
