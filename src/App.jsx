import { LayoutDashboard, School, ScrollText, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import Builder from './components/Builder'
import Dashboard from './components/Dashboard'
import HistoryLog from './components/HistoryLog'
import {
  CLASS_INFO,
  STUDENTS,
  buildSeedHistory,
  compose,
  exampleNotes,
  formatLongDate,
  studentById,
} from './content'

const NAV = [
  { id: 'dashboard', label: '班級與進度看板', en: 'Dashboard', icon: LayoutDashboard },
  { id: 'builder', label: 'AI 雙語聯絡單', en: 'Builder', icon: Sparkles },
  { id: 'history', label: '溝通歷史紀錄', en: 'History', icon: ScrollText },
]

const leo = STUDENTS[0]

function signatureOf({ studentId, tagIds, tone, english }) {
  return JSON.stringify({
    studentId,
    tagIds: [...tagIds].sort(),
    tone,
    english: english.trim(),
  })
}

function retargetEnglish(text, from, to) {
  const samples = exampleNotes(from).map((example) => example.text)
  if (!text.trim() || samples.includes(text)) return exampleNotes(to)[0].text
  return text.replaceAll(from.en, to.en)
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.left = '-9999px'
    document.body.appendChild(area)
    area.select()
    document.execCommand('copy')
    area.remove()
  }
}

export default function App() {
  const [view, setView] = useState('dashboard')
  const [history, setHistory] = useState(() => buildSeedHistory())
  const [studentId, setStudentId] = useState(leo.id)
  const [tagIds, setTagIds] = useState(['speak', 'phonics'])
  const [tone, setTone] = useState('warm')
  const [english, setEnglish] = useState(
    "Leo did a great job in role-play today, though he needs a bit more practice with 'th' sounds.",
  )
  const [phase, setPhase] = useState('idle')
  const [result, setResult] = useState(null)
  const [savedId, setSavedId] = useState(null)
  const [copied, setCopied] = useState(false)
  const [toast, setToast] = useState('')

  const signature = useMemo(
    () => signatureOf({ studentId, tagIds, tone, english }),
    [studentId, tagIds, tone, english],
  )
  const stale = Boolean(result) && result.signature !== signature
  const saved = Boolean(result) && savedId === result.id
  const dateLabel = formatLongDate()

  function notify(message) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2200)
  }

  function openView(next) {
    setView(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function changeStudent(nextId) {
    if (nextId === studentId) return
    const from = studentById(studentId)
    const to = studentById(nextId)
    setEnglish((current) => retargetEnglish(current, from, to))
    setStudentId(nextId)
  }

  function pickStudent(nextId) {
    changeStudent(nextId)
    openView('builder')
  }

  function applyExample(example) {
    setEnglish(example.text)
    setTagIds(example.tagIds)
    setTone(example.tone)
  }

  async function generate() {
    const snapshot = { studentId, tagIds: [...tagIds], tone, english }
    setPhase('loading')
    setCopied(false)
    await new Promise((resolve) => window.setTimeout(resolve, 800))
    const student = studentById(snapshot.studentId)
    const composed = compose({
      student,
      tagIds: snapshot.tagIds,
      tone: snapshot.tone,
      english: snapshot.english,
    })
    setResult({
      id: crypto.randomUUID(),
      signature: signatureOf(snapshot),
      ...snapshot,
      ...composed,
    })
    setPhase('ready')
  }

  async function copyLine() {
    if (!result) return
    await copyText(result.lineMessage)
    setCopied(true)
    notify('已複製 LINE 訊息')
    window.setTimeout(() => setCopied(false), 2000)
  }

  function saveResult() {
    if (!result || stale || saved) return
    const item = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      studentId: result.studentId,
      tone: result.tone,
      tagIds: result.tagIds,
      english: result.english,
      lineMessage: result.lineMessage,
      adminSummary: result.adminSummary,
    }
    setHistory((current) => [item, ...current])
    setSavedId(result.id)
    notify('已儲存，看板進度已更新')
  }

  return (
    <div className="min-h-screen bg-[#F6F4F0] text-[#1E2933] md:grid md:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-[#E6DFD4] bg-white px-4 py-5 md:flex">
        <div className="flex items-center gap-3 px-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#1F4D3A] text-white">
            <School size={18} />
          </span>
          <span>
            <span className="block text-[15px] font-semibold tracking-tight">ClassBridge AI</span>
            <span className="block text-xs text-[#6B645C]">親師溝通 · 教務協作</span>
          </span>
        </div>
        <nav className="mt-8 space-y-1" aria-label="主要功能">
          {NAV.map((item) => {
            const Icon = item.icon
            const active = view === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openView(item.id)}
                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                  active ? 'bg-[#E7F2EB] text-[#1F4D3A]' : 'text-[#3E4A44] hover:bg-[#F7F4EF]'
                }`}
              >
                <Icon size={18} />
                <span>
                  <span className="block text-sm font-medium">{item.label}</span>
                  <span className={`block text-[11px] ${active ? 'text-[#3F6B5A]' : 'text-[#8A8178]'}`}>{item.en}</span>
                </span>
              </button>
            )
          })}
        </nav>
        <div className="mt-auto rounded-2xl bg-[#F7F4EF] px-3 py-3">
          <p className="text-sm font-medium">{CLASS_INFO.school}</p>
          <p className="text-xs text-[#6B645C]">{CLASS_INFO.schoolEn}</p>
          <p className="mt-2 text-xs leading-5 text-[#5C564F]">
            {CLASS_INFO.className} · {CLASS_INFO.classEn}
            <br />
            {CLASS_INFO.teacher} · {CLASS_INFO.teacherEn}
          </p>
        </div>
      </aside>

      <div>
        <div className="sticky top-0 z-20 border-b border-[#E6DFD4] bg-[#F6F4F0]/95 backdrop-blur md:hidden">
          <div className="flex items-center gap-2 px-4 pt-3">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#1F4D3A] text-white">
              <School size={15} />
            </span>
            <span className="text-sm font-semibold">ClassBridge AI</span>
          </div>
          <div className="flex gap-2 overflow-x-auto px-4 py-3">
            {NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openView(item.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${
                  view === item.id ? 'bg-[#1F4D3A] text-white' : 'bg-white text-[#3E4A44]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <main className="px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto max-w-6xl">
            <p className="mb-5 hidden text-sm text-[#6B645C] md:block">
              {dateLabel} · {CLASS_INFO.school} {CLASS_INFO.className}
            </p>
            {view === 'dashboard' ? <Dashboard students={STUDENTS} history={history} onPickStudent={pickStudent} /> : null}
            {view === 'builder' ? (
              <Builder
                students={STUDENTS}
                studentId={studentId}
                tagIds={tagIds}
                tone={tone}
                english={english}
                phase={phase}
                result={result}
                stale={stale}
                saved={saved}
                copied={copied}
                onStudentChange={changeStudent}
                onToggleTag={(id) => setTagIds((current) => (current.includes(id) ? current.filter((tag) => tag !== id) : [...current, id]))}
                onToneChange={setTone}
                onEnglishChange={setEnglish}
                onApplyExample={applyExample}
                onGenerate={generate}
                onCopy={copyLine}
                onSave={saveResult}
              />
            ) : null}
            {view === 'history' ? <HistoryLog history={history} /> : null}
          </div>
        </main>
      </div>

      {toast ? (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1E2933] px-4 py-2 text-sm text-white shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </div>
  )
}
