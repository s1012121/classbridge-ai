import {
  ArrowRight,
  BookOpenText,
  Check,
  CircleCheck,
  Clock3,
  Pencil,
  RotateCcw,
  Trash2,
  UserPlus,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { STATUS, displayName, isToday, studentById, todayProgress } from '../content'
import { Avatar, Card, StatusPill } from './ui'

const STATS = [
  { key: 'present', label: '出席', hint: '準時進教室', icon: Users },
  { key: 'late', label: '遲到', hint: '進教室後有跟上', icon: Clock3 },
  { key: 'leave', label: '請假', hint: '今日未到課', icon: UserRound },
]

export default function Dashboard({
  students,
  classInfo,
  history,
  onPickStudent,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onUpdateClassInfo,
  onResetDemo,
}) {
  const [editingLesson, setEditingLesson] = useState(false)
  const [lessonDraft, setLessonDraft] = useState({
    unitCode: classInfo.unitCode,
    unitEn: classInfo.unitEn,
    unitZh: classInfo.unitZh,
    period: classInfo.period,
    className: classInfo.className,
    teacher: classInfo.teacher,
    keywordsText: (classInfo.keywords || ['apple', 'milk', 'bread', 'How much is it?']).join(', '),
  })

  const [isAdding, setIsAdding] = useState(false)
  const [newStudent, setNewStudent] = useState({ zh: '', en: '', gender: 'boy', status: 'present' })

  const [editingId, setEditingId] = useState(null)
  const [editDraft, setEditDraft] = useState({ zh: '', en: '', gender: 'boy', status: 'present' })
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const progress = todayProgress(history, students)
  const percent = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0
  const counts = {
    present: students.filter((student) => student.status === 'present').length,
    late: students.filter((student) => student.status === 'late').length,
    leave: students.filter((student) => student.status === 'leave').length,
  }
  const doneNames = progress.ids
    .map((id) => studentById(id, students))
    .filter(Boolean)
    .map((student) => student.en)

  const latestStudent = progress.latest ? studentById(progress.latest.studentId, students) || progress.latest.studentSnapshot : null
  const keywords = classInfo.keywords || ['apple', 'milk', 'bread', 'How much is it?']

  function startEditLesson() {
    setLessonDraft({
      unitCode: classInfo.unitCode,
      unitEn: classInfo.unitEn,
      unitZh: classInfo.unitZh,
      period: classInfo.period,
      className: classInfo.className,
      teacher: classInfo.teacher,
      keywordsText: keywords.join(', '),
    })
    setEditingLesson(true)
  }

  function submitLesson(event) {
    event.preventDefault()
    const parsedKeywords = lessonDraft.keywordsText
      .split(/[,，、]/)
      .map((item) => item.trim())
      .filter(Boolean)
    onUpdateClassInfo({
      unitCode: lessonDraft.unitCode.trim() || classInfo.unitCode,
      unitEn: lessonDraft.unitEn.trim() || classInfo.unitEn,
      unitZh: lessonDraft.unitZh.trim() || classInfo.unitZh,
      period: lessonDraft.period.trim() || classInfo.period,
      className: lessonDraft.className.trim() || classInfo.className,
      teacher: lessonDraft.teacher.trim() || classInfo.teacher,
      keywords: parsedKeywords.length ? parsedKeywords : keywords,
    })
    setEditingLesson(false)
  }

  function submitAddStudent(event) {
    event.preventDefault()
    if (!newStudent.zh.trim() || !newStudent.en.trim()) return
    onAddStudent(newStudent)
    setNewStudent({ zh: '', en: '', gender: 'boy', status: 'present' })
    setIsAdding(false)
  }

  function startEditStudent(student) {
    setEditingId(student.id)
    setConfirmDeleteId(null)
    setEditDraft({
      zh: student.zh,
      en: student.en,
      gender: student.gender || 'boy',
      status: student.status || 'present',
    })
  }

  function saveEditStudent(id) {
    if (!editDraft.zh.trim() || !editDraft.en.trim()) return
    onUpdateStudent(id, {
      zh: editDraft.zh.trim(),
      en: editDraft.en.trim(),
      gender: editDraft.gender,
      status: editDraft.status,
    })
    setEditingId(null)
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-[#6B645C]">
            {classInfo.className} · {classInfo.classEn}
          </p>
          <h1 className="mt-1 text-[1.7rem] font-semibold tracking-tight text-[#1E2933]">班級與進度看板</h1>
          <p className="mt-1 text-sm text-[#6B645C]">Dashboard · 今日出缺席與聯絡單完成進度</p>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E0D8CC] bg-white px-3.5 py-1.5 text-xs font-medium text-[#5C564F] transition hover:bg-[#F7F4EF]"
          title="恢復原始預設名單與課程資料"
        >
          <RotateCcw size={13} />
          恢復預設範例
        </button>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.9fr)]">
        <Card className="relative overflow-hidden border-[#1F4D3A] bg-[#1F4D3A] text-white">
          <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-16 right-16 h-36 w-36 rounded-full bg-white/5" />
          <div className="relative p-6 sm:p-7">
            {!editingLesson ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm text-white/75">
                    <BookOpenText size={16} />
                    今日課程主題 · {classInfo.period}
                  </div>
                  <button
                    type="button"
                    onClick={startEditLesson}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white transition hover:bg-white/25"
                  >
                    <Pencil size={12} />
                    編輯課程
                  </button>
                </div>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                  {classInfo.unitCode}: {classInfo.unitEn}
                </h2>
                <p className="mt-2 text-white/80">{classInfo.unitZh} · 角色扮演、詢問價格、生活單字</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {keywords.map((word) => (
                    <span key={word} className="rounded-full bg-white/10 px-3 py-1 text-sm text-white/90 ring-1 ring-white/20">
                      {word}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <form onSubmit={submitLesson} className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-white/90">編輯今日課程與班級資訊</p>
                  <button
                    type="button"
                    onClick={() => setEditingLesson(false)}
                    className="rounded-full p-1 text-white/75 hover:bg-white/15"
                    aria-label="關閉編輯"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  <input
                    value={lessonDraft.unitCode}
                    onChange={(e) => setLessonDraft({ ...lessonDraft, unitCode: e.target.value })}
                    placeholder="單元代號 (如 Unit 5)"
                    className="rounded-xl bg-white/15 px-3 py-2 text-sm text-white placeholder-white/50 outline-none ring-1 ring-white/25 focus:ring-white"
                  />
                  <input
                    value={lessonDraft.unitEn}
                    onChange={(e) => setLessonDraft({ ...lessonDraft, unitEn: e.target.value })}
                    placeholder="英文單元名稱"
                    className="rounded-xl bg-white/15 px-3 py-2 text-sm text-white placeholder-white/50 outline-none ring-1 ring-white/25 focus:ring-white sm:col-span-2"
                  />
                </div>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  <input
                    value={lessonDraft.unitZh}
                    onChange={(e) => setLessonDraft({ ...lessonDraft, unitZh: e.target.value })}
                    placeholder="中文主題"
                    className="rounded-xl bg-white/15 px-3 py-2 text-sm text-white placeholder-white/50 outline-none ring-1 ring-white/25 focus:ring-white"
                  />
                  <input
                    value={lessonDraft.className}
                    onChange={(e) => setLessonDraft({ ...lessonDraft, className: e.target.value })}
                    placeholder="班級名稱"
                    className="rounded-xl bg-white/15 px-3 py-2 text-sm text-white placeholder-white/50 outline-none ring-1 ring-white/25 focus:ring-white"
                  />
                  <input
                    value={lessonDraft.teacher}
                    onChange={(e) => setLessonDraft({ ...lessonDraft, teacher: e.target.value })}
                    placeholder="授課老師"
                    className="rounded-xl bg-white/15 px-3 py-2 text-sm text-white placeholder-white/50 outline-none ring-1 ring-white/25 focus:ring-white"
                  />
                </div>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  <input
                    value={lessonDraft.period}
                    onChange={(e) => setLessonDraft({ ...lessonDraft, period: e.target.value })}
                    placeholder="上課時段"
                    className="rounded-xl bg-white/15 px-3 py-2 text-sm text-white placeholder-white/50 outline-none ring-1 ring-white/25 focus:ring-white"
                  />
                  <input
                    value={lessonDraft.keywordsText}
                    onChange={(e) => setLessonDraft({ ...lessonDraft, keywordsText: e.target.value })}
                    placeholder="重點單字（以逗號分隔）"
                    className="rounded-xl bg-white/15 px-3 py-2 text-sm text-white placeholder-white/50 outline-none ring-1 ring-white/25 focus:ring-white sm:col-span-2"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditingLesson(false)}
                    className="rounded-xl bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-white px-4 py-1.5 text-xs font-semibold text-[#1F4D3A] hover:bg-[#F6F4F0]"
                  >
                    <Check size={14} />
                    儲存課程
                  </button>
                </div>
              </form>
            )}
          </div>
        </Card>

        <Card className="bg-white p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#6B645C]">今日聯絡單完成進度</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-[#1F4D3A]">
                {progress.done}
                <span className="text-lg font-medium text-[#8A8178]"> / {progress.total}</span>
              </p>
            </div>
            <span className="rounded-full bg-[#E7F2EB] px-3 py-1 text-sm font-semibold text-[#1F4D3A]">{percent}%</span>
          </div>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#EFEAE2]" role="presentation">
            <div
              className="h-full rounded-full bg-[#1F4D3A] transition-all duration-700"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-3 text-sm leading-6 text-[#5C564F]">
            {doneNames.length ? `已完成：${doneNames.join('、')}` : '今日還沒有完成的聯絡單'}
            {progress.latest && latestStudent
              ? ` · 最近寫入 ${latestStudent.zh} ${formatLatest(progress.latest.createdAt)}`
              : ''}
          </p>
          <p className="mt-1 text-xs text-[#8A8178]">應到 {students.length} 人 · 今日聯絡單 {progress.slips} 筆</p>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {STATS.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.key} className="bg-white px-5 py-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#6B645C]">{stat.label}</p>
                <Icon size={16} className="text-[#1F4D3A]" />
              </div>
              <p className="mt-2 text-2xl font-semibold tracking-tight">{counts[stat.key]}</p>
              <p className="mt-1 text-xs text-[#8A8178]">{stat.hint}</p>
            </Card>
          )
        })}
      </div>

      <Card className="overflow-hidden bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE2] px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-semibold">今日學生（{students.length} 位）</h2>
            <p className="mt-1 text-sm text-[#6B645C]">點擊學生生成雙語聯絡單，或直接新增、編輯學生名冊</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsAdding((prev) => !prev)
              setEditingId(null)
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1F4D3A] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#173B2C]"
          >
            <UserPlus size={14} />
            {isAdding ? '收起表單' : '新增學生'}
          </button>
        </div>

        {isAdding ? (
          <form onSubmit={submitAddStudent} className="border-b border-[#EFEAE2] bg-[#FAF8F5] px-5 py-4 sm:px-6">
            <p className="mb-3 text-xs font-semibold text-[#1F4D3A]">新增班級學生</p>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              <input
                required
                value={newStudent.zh}
                onChange={(e) => setNewStudent({ ...newStudent, zh: e.target.value })}
                placeholder="中文姓名（如：林小宇）"
                className="rounded-xl border border-[#DFD7CA] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F4D3A]"
              />
              <input
                required
                value={newStudent.en}
                onChange={(e) => setNewStudent({ ...newStudent, en: e.target.value })}
                placeholder="英文名字（如：Lucas）"
                className="rounded-xl border border-[#DFD7CA] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F4D3A]"
              />
              <select
                value={newStudent.gender}
                onChange={(e) => setNewStudent({ ...newStudent, gender: e.target.value })}
                className="rounded-xl border border-[#DFD7CA] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F4D3A]"
                aria-label="性別"
              >
                <option value="boy">男生 (He / 他)</option>
                <option value="girl">女生 (She / 她)</option>
              </select>
              <select
                value={newStudent.status}
                onChange={(e) => setNewStudent({ ...newStudent, status: e.target.value })}
                className="rounded-xl border border-[#DFD7CA] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F4D3A]"
                aria-label="出缺席狀態"
              >
                <option value="present">出席</option>
                <option value="late">遲到</option>
                <option value="leave">請假</option>
              </select>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#1F4D3A] px-3 py-2 text-sm font-medium text-white hover:bg-[#173B2C]"
                >
                  確認新增
                </button>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="rounded-xl border border-[#DFD7CA] bg-white px-3 py-2 text-sm text-[#5C564F] hover:bg-[#F3EFE9]"
                >
                  取消
                </button>
              </div>
            </div>
          </form>
        ) : null}

        <ul className="divide-y divide-[#F1ECE5]">
          {students.map((student) => {
            const done = progress.ids.includes(student.id)
            const isEditing = editingId === student.id
            const isConfirmingDelete = confirmDeleteId === student.id

            if (isEditing) {
              return (
                <li key={student.id} className="bg-[#FAF8F5] px-5 py-3.5 sm:px-6">
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                    <input
                      value={editDraft.zh}
                      onChange={(e) => setEditDraft({ ...editDraft, zh: e.target.value })}
                      placeholder="中文姓名"
                      className="rounded-xl border border-[#DFD7CA] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F4D3A]"
                    />
                    <input
                      value={editDraft.en}
                      onChange={(e) => setEditDraft({ ...editDraft, en: e.target.value })}
                      placeholder="英文名字"
                      className="rounded-xl border border-[#DFD7CA] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F4D3A]"
                    />
                    <select
                      value={editDraft.gender}
                      onChange={(e) => setEditDraft({ ...editDraft, gender: e.target.value })}
                      className="rounded-xl border border-[#DFD7CA] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F4D3A]"
                    >
                      <option value="boy">男生 (He / 他)</option>
                      <option value="girl">女生 (She / 她)</option>
                    </select>
                    <select
                      value={editDraft.status}
                      onChange={(e) => setEditDraft({ ...editDraft, status: e.target.value })}
                      className="rounded-xl border border-[#DFD7CA] bg-white px-3 py-2 text-sm outline-none focus:border-[#1F4D3A]"
                    >
                      <option value="present">出席</option>
                      <option value="late">遲到</option>
                      <option value="leave">請假</option>
                    </select>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => saveEditStudent(student.id)}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#1F4D3A] px-3 py-2 text-sm font-medium text-white hover:bg-[#173B2C]"
                      >
                        <Check size={14} />
                        儲存
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-xl border border-[#DFD7CA] bg-white px-3 py-2 text-sm text-[#5C564F] hover:bg-[#F3EFE9]"
                      >
                        取消
                      </button>
                    </div>
                  </div>
                </li>
              )
            }

            return (
              <li key={student.id} className="flex items-center transition hover:bg-[#F7F4EF]">
                <button
                  type="button"
                  onClick={() => onPickStudent(student.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 py-3.5 pl-5 pr-2 text-left sm:gap-4 sm:pl-6"
                >
                  <Avatar student={student} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-[#1E2933]">{displayName(student)}</span>
                    <span className="mt-0.5 block text-xs text-[#8A8178]">
                      {done ? '今日聯絡單已完成，可再更新' : '尚未完成本日聯絡單'}
                    </span>
                  </span>
                  <StatusPill meta={STATUS[student.status] || STATUS.present} />
                  {done ? <CircleCheck size={18} className="hidden text-[#1F4D3A] sm:block" /> : null}
                  <span className="hidden items-center gap-1 text-sm font-medium text-[#1F4D3A] md:inline-flex">
                    生成聯絡單
                    <ArrowRight size={15} />
                  </span>
                </button>

                <div className="flex shrink-0 items-center gap-1 pr-4 sm:pr-6">
                  {isConfirmingDelete ? (
                    <div className="flex items-center gap-1 rounded-xl bg-[#FDF2F2] px-2 py-1 text-xs">
                      <span className="text-[#9E2A2B]">移除？</span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteStudent(student.id)
                          setConfirmDeleteId(null)
                        }}
                        className="rounded-lg bg-[#9E2A2B] px-2 py-0.5 font-medium text-white hover:bg-[#7F1D1D]"
                      >
                        確定
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg px-1.5 py-0.5 text-[#5C564F] hover:bg-black/5"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEditStudent(student)}
                        className="rounded-xl p-2 text-[#6B645C] transition hover:bg-[#EAE4DA] hover:text-[#1E2933]"
                        title="編輯學生姓名或狀態"
                        aria-label={`編輯 ${displayName(student)}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(student.id)}
                        className="rounded-xl p-2 text-[#8A8178] transition hover:bg-[#FDF2F2] hover:text-[#9E2A2B]"
                        title="移除學生"
                        aria-label={`移除 ${displayName(student)}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </Card>
    </div>
  )
}

function formatLatest(iso) {
  if (!isToday(iso)) return ''
  return new Intl.DateTimeFormat('zh-TW', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso))
}
