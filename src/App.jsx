import { LayoutDashboard, School, ScrollText, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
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
  syncStudents,
} from './content'

const NAV = [
  { id: 'dashboard', label: '班級與進度看板', en: 'Dashboard', icon: LayoutDashboard },
  { id: 'builder', label: 'AI 雙語聯絡單', en: 'Builder', icon: Sparkles },
  { id: 'history', label: '溝通歷史紀錄', en: 'History', icon: ScrollText },
]

const STORAGE_KEYS = {
  students: 'classbridge_students_v1',
  classInfo: 'classbridge_classinfo_v1',
  history: 'classbridge_history_v1',
}

function loadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

function signatureOf({ studentId, tagIds, tone, english }) {
  return JSON.stringify({
    studentId,
    tagIds: [...tagIds].sort(),
    tone,
    english: english.trim(),
  })
}

function retargetEnglish(text, from, to) {
  if (!from || !to) return text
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
  const [students, setStudents] = useState(() => {
    const initial = loadJson(STORAGE_KEYS.students, STUDENTS)
    const valid = Array.isArray(initial) && initial.length > 0 ? initial : STUDENTS
    syncStudents(valid)
    return valid
  })
  const [classInfo, setClassInfo] = useState(() => ({
    ...CLASS_INFO,
    ...loadJson(STORAGE_KEYS.classInfo, CLASS_INFO),
  }))
  const [history, setHistory] = useState(() => loadJson(STORAGE_KEYS.history, buildSeedHistory()))

  const [view, setView] = useState('dashboard')
  const [studentId, setStudentId] = useState(() => students[0]?.id ?? STUDENTS[0].id)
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

  syncStudents(students)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(students))
    } catch {
      // ignore storage quota errors
    }
  }, [students])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.classInfo, JSON.stringify(classInfo))
    } catch {
      // ignore storage quota errors
    }
  }, [classInfo])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history))
    } catch {
      // ignore storage quota errors
    }
  }, [history])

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

  function changeStudent(nextId, list = students) {
    if (nextId === studentId) return
    const from = studentById(studentId, list)
    const to = studentById(nextId, list)
    setEnglish((current) => retargetEnglish(current, from, to))
    setStudentId(nextId)
  }

  function pickStudent(nextId) {
    changeStudent(nextId)
    openView('builder')
  }

  function addStudent({ zh, en, gender, status }) {
    const newStudent = {
      id: `stu-${crypto.randomUUID().slice(0, 8)}`,
      zh: zh.trim(),
      en: en.trim(),
      gender: gender === 'girl' ? 'girl' : 'boy',
      status: status || 'present',
    }
    const nextList = [...students, newStudent]
    syncStudents(nextList)
    setStudents(nextList)
    notify(`已新增學生：${newStudent.zh} ${newStudent.en}`)
  }

  function updateStudent(id, patch) {
    const oldStudent = studentById(id, students)
    const nextList = students.map((student) => (student.id === id ? { ...student, ...patch } : student))
    syncStudents(nextList)
    setStudents(nextList)
    if (id === studentId && oldStudent && patch.en && patch.en !== oldStudent.en) {
      const updated = studentById(id, nextList)
      setEnglish((current) => retargetEnglish(current, oldStudent, updated))
    }
    notify('已更新學生資料')
  }

  function deleteStudent(id) {
    if (students.length <= 1) {
      notify('班級至少需保留 1 位學生')
      return
    }
    const target = studentById(id, students)
    const nextList = students.filter((student) => student.id !== id)
    syncStudents(nextList)
    setStudents(nextList)
    if (studentId === id && nextList[0]) {
      changeStudent(nextList[0].id, nextList)
    }
    notify(`已移除學生${target ? `：${target.zh}` : ''}`)
  }

  function updateClassInfo(patch) {
    setClassInfo((current) => ({ ...current, ...patch }))
    notify('已更新課程與班級資訊')
  }

  function resetDemoData() {
    syncStudents(STUDENTS)
    setStudents(STUDENTS)
    setClassInfo(CLASS_INFO)
    const seed = buildSeedHistory()
    setHistory(seed)
    setStudentId(STUDENTS[0].id)
    setEnglish(
      "Leo did a great job in role-play today, though he needs a bit more practice with 'th' sounds.",
    )
    setResult(null)
    notify('已恢復為預設範例資料')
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
    const student = studentById(snapshot.studentId, students) || students[0]
    const composed = compose({
      student,
      tagIds: snapshot.tagIds,
      tone: snapshot.tone,
      english: snapshot.english,
      classInfo,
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
    const student = studentById(result.studentId, students)
    const item = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      studentId: result.studentId,
      studentSnapshot: student ? { zh: student.zh, en: student.en, gender: student.gender } : undefined,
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
          <p className="text-sm font-medium">{classInfo.school}</p>
          <p className="text-xs text-[#6B645C]">{classInfo.schoolEn}</p>
          <p className="mt-2 text-xs leading-5 text-[#5C564F]">
            {classInfo.className} · {classInfo.classEn}
            <br />
            {classInfo.teacher} · {classInfo.teacherEn}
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
              {dateLabel} · {classInfo.school} {classInfo.className}
            </p>
            {view === 'dashboard' ? (
              <Dashboard
                students={students}
                classInfo={classInfo}
                history={history}
                onPickStudent={pickStudent}
                onAddStudent={addStudent}
                onUpdateStudent={updateStudent}
                onDeleteStudent={deleteStudent}
                onUpdateClassInfo={updateClassInfo}
                onResetDemo={resetDemoData}
              />
            ) : null}
            {view === 'builder' ? (
              <Builder
                students={students}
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
                onToggleTag={(id) =>
                  setTagIds((current) => (current.includes(id) ? current.filter((tag) => tag !== id) : [...current, id]))
                }
                onToneChange={setTone}
                onEnglishChange={setEnglish}
                onApplyExample={applyExample}
                onGenerate={generate}
                onCopy={copyLine}
                onSave={saveResult}
              />
            ) : null}
            {view === 'history' ? <HistoryLog history={history} students={students} /> : null}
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
