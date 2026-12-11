import { Check, ChevronDown, Copy, LoaderCircle, Save, Sparkles } from 'lucide-react'
import { CLASS_INFO, STATUS, TAGS, TONES, displayName, exampleNotes } from '../content'
import { Card } from './ui'

export default function Builder({
  students,
  studentId,
  tagIds,
  tone,
  english,
  phase,
  result,
  stale,
  saved,
  onStudentChange,
  onToggleTag,
  onToneChange,
  onEnglishChange,
  onApplyExample,
  onGenerate,
  onCopy,
  onSave,
  copied,
}) {
  const student = students.find((item) => item.id === studentId)
  const examples = exampleNotes(student)

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm text-[#6B645C]">
          {CLASS_INFO.className} · {displayName(student)}
        </p>
        <h1 className="mt-1 text-[1.7rem] font-semibold tracking-tight text-[#1E2933]">AI 雙語聯絡單生成器</h1>
        <p className="mt-1 text-sm text-[#6B645C]">AI Communication Builder · 把外師短評變成家長看得懂的 LINE 訊息</p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card className="bg-white p-5 sm:p-6">
          <h2 className="text-base font-semibold">課堂輸入</h2>
          <p className="mt-1 text-sm leading-6 text-[#6B645C]">勾選今天的觀察、選擇語氣，再貼上外師的英文短評。</p>

          <label className="mt-5 block text-sm font-medium text-[#3E4A44]" htmlFor="student">
            學生
          </label>
          <div className="relative mt-2">
            <select
              id="student"
              value={studentId}
              onChange={(event) => onStudentChange(event.target.value)}
              className="w-full appearance-none rounded-2xl border border-[#E6DFD4] bg-[#FBF9F6] px-4 py-3 pr-10 text-[15px] outline-none focus:border-[#1F4D3A]"
            >
              {students.map((item) => (
                <option key={item.id} value={item.id}>
                  {displayName(item)} · {STATUS[item.status].label}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8178]" />
          </div>

          <p className="mt-5 text-sm font-medium text-[#3E4A44]">課堂表現</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {TAGS.map((tag) => {
              const active = tagIds.includes(tag.id)
              return (
                <button
                  key={tag.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleTag(tag.id)}
                  className={`rounded-full border px-3 py-1.5 text-sm transition ${
                    active
                      ? 'border-[#1F4D3A] bg-[#E7F2EB] text-[#1F4D3A]'
                      : 'border-[#E6DFD4] bg-white text-[#4E5853] hover:border-[#C9C0B4]'
                  }`}
                >
                  {tag.label}
                </button>
              )
            })}
          </div>

          <p className="mt-5 text-sm font-medium text-[#3E4A44]">語氣風格</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {TONES.map((item) => {
              const active = tone === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToneChange(item.id)}
                  className={`rounded-2xl border px-3 py-3 text-left transition ${
                    active ? 'border-[#1F4D3A] bg-[#F3F8F5]' : 'border-[#E6DFD4] bg-white hover:border-[#C9C0B4]'
                  }`}
                >
                  <span className="block text-sm font-medium">{item.label}</span>
                  <span className="mt-1 block text-xs leading-5 text-[#6B645C]">{item.hint}</span>
                </button>
              )
            })}
          </div>

          <label className="mt-5 block text-sm font-medium text-[#3E4A44]" htmlFor="teacher-note">
            外師英文短評
          </label>
          <textarea
            id="teacher-note"
            value={english}
            onChange={(event) => onEnglishChange(event.target.value)}
            rows={5}
            className="mt-2 w-full resize-y rounded-2xl border border-[#E6DFD4] bg-[#FBF9F6] px-4 py-3 text-[15px] leading-7 outline-none focus:border-[#1F4D3A]"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {examples.map((example) => (
              <button
                key={example.id}
                type="button"
                onClick={() => onApplyExample(example)}
                className="rounded-full border border-[#D9E0EA] bg-[#F4F6FA] px-3 py-1.5 text-sm text-[#2C3E6B] transition hover:bg-[#E8EDF6]"
              >
                範例：{example.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onGenerate}
            disabled={phase === 'loading'}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1F4D3A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#173C2D] disabled:cursor-wait disabled:opacity-80"
          >
            {phase === 'loading' ? <LoaderCircle size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {phase === 'loading' ? '正在潤飾…' : '生成雙語聯絡單'}
          </button>
          <p className="mt-3 text-xs leading-5 text-[#8A8178]">示範模式會依標籤、語氣與外師短評，在本機組合成家長訊息與教務摘要。</p>
        </Card>

        <Card className="bg-white p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">給家長的 LINE 雙語訊息</h2>
              <p className="mt-1 text-sm text-[#6B645C]">可直接貼到家長群組或私訊</p>
            </div>
            {result && phase !== 'loading' ? (
              <span className="rounded-full bg-[#E7F2EB] px-2.5 py-1 text-xs font-medium text-[#1F4D3A]">已生成</span>
            ) : null}
          </div>

          <div className="mt-4 min-h-[280px]">
            {phase === 'loading' ? <LoadingState /> : null}
            {phase !== 'loading' && result ? (
              <div className="rise space-y-4">
                {stale ? (
                  <p className="rounded-2xl bg-[#F8F1E3] px-3 py-2 text-sm text-[#8A5A12]">內容已修改，請再按一次生成，才會反映最新勾選。</p>
                ) : null}
                <div className="rounded-2xl rounded-tl-md border border-[#E6DFD4] bg-[#FBF9F6] px-4 py-4">
                  <p className="whitespace-pre-wrap text-[15px] leading-7 text-[#1E2933]">{result.lineMessage}</p>
                </div>
                <div className="rounded-2xl border border-[#E4E0F0] bg-[#F7F6FB] px-4 py-4">
                  <p className="text-xs font-semibold tracking-wide text-[#2C3E6B]">教務端留存摘要</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[#2A3340]">{result.adminSummary}</p>
                </div>
              </div>
            ) : null}
            {phase !== 'loading' && !result ? (
              <div className="grid min-h-[280px] place-items-center rounded-2xl border border-dashed border-[#E0D8CC] bg-[#FBF9F6] px-6 text-center">
                <div>
                  <Sparkles className="mx-auto text-[#1F4D3A]" size={20} />
                  <p className="mt-3 text-sm leading-7 text-[#5C564F]">
                    右側會出現可貼上 LINE 的雙語聯絡單：親切開場、中文學習回饋、外師原話與溫暖翻譯，以及課後複習小建議。
                  </p>
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={onCopy}
              disabled={!result || phase === 'loading'}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#1F4D3A] px-4 py-3 text-sm font-semibold text-[#1F4D3A] transition hover:bg-[#F3F8F5] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? '已複製' : '一鍵複製 LINE 訊息'}
            </button>
            <button
              type="button"
              onClick={onSave}
              disabled={!result || phase === 'loading' || stale || saved}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#243056] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1B2644] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saved ? <Check size={16} /> : <Save size={16} />}
              {saved ? '已儲存至歷史紀錄' : '儲存至歷史紀錄'}
            </button>
          </div>
        </Card>
      </div>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="space-y-3 rounded-2xl border border-[#E6DFD4] bg-[#FBF9F6] px-4 py-5" role="status" aria-live="polite">
      <p className="flex items-center gap-2 text-sm text-[#1F4D3A]">
        <LoaderCircle size={16} className="animate-spin" />
        正在把外師短評潤飾成家長看得懂的雙語聯絡單…
      </p>
      <div className="skeleton h-3 w-4/5 rounded-full" />
      <div className="skeleton h-3 w-full rounded-full" />
      <div className="skeleton h-3 w-11/12 rounded-full" />
      <div className="skeleton h-3 w-2/3 rounded-full" />
    </div>
  )
}
