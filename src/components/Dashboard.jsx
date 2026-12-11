import { ArrowRight, BookOpenText, CircleCheck, Clock3, UserRound, Users } from 'lucide-react'
import { CLASS_INFO, STATUS, displayName, isToday, studentById, todayProgress } from '../content'
import { Avatar, Card, StatusPill } from './ui'

const STATS = [
  { key: 'present', label: '出席', hint: '準時進教室', icon: Users },
  { key: 'late', label: '遲到', hint: '進教室後有跟上', icon: Clock3 },
  { key: 'leave', label: '請假', hint: '今日未到課', icon: UserRound },
]

export default function Dashboard({ students, history, onPickStudent }) {
  const progress = todayProgress(history)
  const percent = Math.round((progress.done / progress.total) * 100)
  const counts = {
    present: students.filter((student) => student.status === 'present').length,
    late: students.filter((student) => student.status === 'late').length,
    leave: students.filter((student) => student.status === 'leave').length,
  }
  const doneNames = progress.ids
    .map((id) => studentById(id))
    .filter(Boolean)
    .map((student) => student.en)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-[#6B645C]">
            {CLASS_INFO.className} · {CLASS_INFO.classEn}
          </p>
          <h1 className="mt-1 text-[1.7rem] font-semibold tracking-tight text-[#1E2933]">班級與進度看板</h1>
          <p className="mt-1 text-sm text-[#6B645C]">Dashboard · 今日出缺席與聯絡單完成進度</p>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.9fr)]">
        <Card className="relative overflow-hidden border-[#1F4D3A] bg-[#1F4D3A] text-white">
          <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-16 right-16 h-36 w-36 rounded-full bg-white/5" />
          <div className="relative p-6 sm:p-7">
            <div className="flex items-center gap-2 text-sm text-white/75">
              <BookOpenText size={16} />
              今日課程主題 · {CLASS_INFO.period}
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">
              {CLASS_INFO.unitCode}: {CLASS_INFO.unitEn}
            </h2>
            <p className="mt-2 text-white/80">{CLASS_INFO.unitZh} · 角色扮演、詢問價格、生活單字</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {['apple', 'milk', 'bread', 'How much is it?'].map((word) => (
                <span key={word} className="rounded-full bg-white/10 px-3 py-1 text-sm text-white/90 ring-1 ring-white/20">
                  {word}
                </span>
              ))}
            </div>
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
            {progress.latest ? ` · 最近寫入 ${studentById(progress.latest.studentId).zh} ${formatLatest(progress.latest.createdAt)}` : ''}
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
        <div className="flex items-end justify-between gap-3 border-b border-[#EFEAE2] px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-semibold">今日學生</h2>
            <p className="mt-1 text-sm text-[#6B645C]">點一位學生，直接為他生成雙語聯絡單</p>
          </div>
          <p className="text-xs text-[#8A8178]">全班出缺席</p>
        </div>
        <ul className="divide-y divide-[#F1ECE5]">
          {students.map((student) => {
            const done = progress.ids.includes(student.id)
            return (
              <li key={student.id}>
                <button
                  type="button"
                  onClick={() => onPickStudent(student.id)}
                  className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-[#F7F4EF] sm:gap-4 sm:px-6"
                >
                  <Avatar student={student} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-[#1E2933]">{displayName(student)}</span>
                    <span className="mt-0.5 block text-xs text-[#8A8178]">
                      {done ? '今日聯絡單已完成，可再更新' : '尚未完成本日聯絡單'}
                    </span>
                  </span>
                  <StatusPill meta={STATUS[student.status]} />
                  {done ? <CircleCheck size={18} className="hidden text-[#1F4D3A] sm:block" /> : null}
                  <span className="hidden items-center gap-1 text-sm font-medium text-[#1F4D3A] sm:inline-flex">
                    生成聯絡單
                    <ArrowRight size={15} />
                  </span>
                </button>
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
