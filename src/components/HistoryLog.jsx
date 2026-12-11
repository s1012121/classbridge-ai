import { ChevronDown, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { TAGS, TONES, displayName, formatStamp, studentById } from '../content'
import { Avatar, Card } from './ui'

export default function HistoryLog({ history }) {
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState(null)
  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    if (!keyword) return history
    return history.filter((item) => {
      const student = studentById(item.studentId)
      return `${student.zh} ${student.en}`.toLowerCase().includes(keyword)
    })
  }, [history, query])

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-[#6B645C]">溝通紀錄會留在這台瀏覽器裡</p>
          <h1 className="mt-1 text-[1.7rem] font-semibold tracking-tight text-[#1E2933]">溝通歷史紀錄</h1>
          <p className="mt-1 text-sm text-[#6B645C]">History Log · 依學生搜尋，點開可看完整雙語內容</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8A8178]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜尋學生，例如 Leo 或 品妍"
            className="w-full rounded-2xl border border-[#E6DFD4] bg-white py-3 pr-3 pl-9 text-sm outline-none focus:border-[#1F4D3A]"
            aria-label="依學生姓名搜尋"
          />
        </div>
      </header>

      {filtered.length === 0 ? (
        <Card className="bg-white px-6 py-14 text-center">
          <p className="text-sm text-[#6B645C]">找不到符合「{query.trim()}」的聯絡單。</p>
        </Card>
      ) : (
        <ol className="relative space-y-4 border-l border-[#E0D8CC] pl-5 sm:pl-6">
          {filtered.map((item) => {
            const student = studentById(item.studentId)
            const open = openId === item.id
            const toneLabel = TONES.find((tone) => tone.id === item.tone)?.label
            const tagLabels = TAGS.filter((tag) => item.tagIds.includes(tag.id)).map((tag) => tag.label)
            return (
              <li key={item.id} className="relative">
                <span className="absolute top-6 -left-[1.55rem] h-3 w-3 rounded-full border-2 border-white bg-[#1F4D3A] sm:-left-[1.7rem]" />
                <Card className="overflow-hidden bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : item.id)}
                    className="flex w-full items-start gap-3 px-4 py-4 text-left sm:px-5"
                    aria-expanded={open}
                  >
                    <Avatar student={student} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-medium">{displayName(student)}</span>
                        <span className="text-xs text-[#8A8178]">{formatStamp(item.createdAt)}</span>
                      </span>
                      <span className="mt-1 block text-sm text-[#5C564F]">{toneLabel} · {tagLabels.join('、') || '依外師短評'}</span>
                    </span>
                    <ChevronDown size={18} className={`mt-1 shrink-0 text-[#8A8178] transition ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open ? (
                    <div className="space-y-3 border-t border-[#F1ECE5] px-4 py-4 sm:px-5">
                      <div className="rounded-2xl bg-[#FBF9F6] px-4 py-4">
                        <p className="text-xs font-semibold text-[#1F4D3A]">給家長的 LINE 訊息</p>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-7">{item.lineMessage}</p>
                      </div>
                      <div className="rounded-2xl bg-[#F7F6FB] px-4 py-4">
                        <p className="text-xs font-semibold text-[#2C3E6B]">教務端留存摘要</p>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[#2A3340]">{item.adminSummary}</p>
                      </div>
                    </div>
                  ) : null}
                </Card>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
