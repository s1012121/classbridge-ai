export const CLASS_INFO = {
  school: '晨光美語',
  schoolEn: 'Dawnlight English',
  className: '週五 A 班',
  classEn: 'Friday A',
  teacher: '王老師',
  teacherEn: 'Ms. Wang',
  unitCode: 'Unit 5',
  unitEn: 'At the Supermarket',
  unitZh: '在超市',
  period: '14:00–15:00',
  keywords: ['apple', 'milk', 'bread', 'How much is it?'],
}

export const STUDENTS = [
  { id: 'leo', zh: '陳宇軒', en: 'Leo', gender: 'boy', status: 'present' },
  { id: 'chloe', zh: '林品妍', en: 'Chloe', gender: 'girl', status: 'present' },
  { id: 'ryan', zh: '王柏宇', en: 'Ryan', gender: 'boy', status: 'present' },
  { id: 'emma', zh: '張子涵', en: 'Emma', gender: 'girl', status: 'leave' },
  { id: 'sophie', zh: '黃宥恩', en: 'Sophie', gender: 'girl', status: 'late' },
  { id: 'ethan', zh: '吳承恩', en: 'Ethan', gender: 'boy', status: 'present' },
]

let runtimeStudents = [...STUDENTS]

export function syncStudents(list) {
  runtimeStudents = Array.isArray(list) ? list : [...STUDENTS]
}

export const STATUS = {
  present: { label: '出席', chip: 'bg-[#E7F2EB] text-[#1F4D3A]' },
  late: { label: '遲到', chip: 'bg-[#F8F1E3] text-[#8A5A12]' },
  leave: { label: '請假', chip: 'bg-[#F1EEE8] text-[#6B645C]' },
}

export const TAGS = [
  {
    id: 'speak',
    label: '開口說英文變積極',
    admin: '口說意願提升',
    warm: (_s, p) => `今天${p.child}願意主動開口說英文，聲音比以前更穩，角色扮演時沒有再躲到最後才說話。`,
    plain: (_s, p) => `口說參與度提升，${p.child}能在活動中主動說出短句，較少等待點名。`,
  },
  {
    id: 'phonics',
    label: '自然發音需加強',
    admin: '自然發音待加強',
    warm: (_s, p) => `自然發音還需要再托一把，尤其是 th 的音，${p.child}偶爾會用相近的音輕輕帶過。`,
    plain: () => '自然發音仍需加強，th 音（this、thank you）的舌位還不穩定。',
  },
  {
    id: 'vocab',
    label: '單字測驗滿分',
    admin: '單字測驗滿分',
    warm: () => '單字小測拿到滿分，本單元的主題單字記得又快又準，老師很替孩子開心。',
    plain: () => '單字小測滿分，目標單字的認讀與意思掌握穩定。',
  },
  {
    id: 'interact',
    label: '與外師互動佳',
    admin: '外師互動佳',
    warm: () => '和外師的互動很自然，聽得懂課堂指令，也願意看著老師把句子說完。',
    plain: () => '能聽懂外師指令並完成回應，互動穩定、禮貌良好。',
  },
  {
    id: 'focus',
    label: '專注度提升',
    admin: '專注度提升',
    warm: () => '今天專注的時間變長了，活動進行到後半段仍然跟得上，沒有提早分心。',
    plain: () => '專注時間延長，可獨立跟著活動做到結束。',
  },
]

export const TONES = [
  { id: 'warm', label: '親切鼓勵型', hint: '像下課後傳給家長的暖心短訊' },
  { id: 'plain', label: '客觀建議型', hint: '清楚寫下觀察與下一步' },
]

const AVATAR_COLORS = ['#1F4D3A', '#3E5C4C', '#6A5344', '#2C3E6B', '#3F6B5A', '#7A6248']

export function studentById(id, list = runtimeStudents) {
  return list.find((student) => student.id === id) || STUDENTS.find((student) => student.id === id)
}

export function voice(student) {
  const girl = student?.gender === 'girl'
  return {
    subject: girl ? 'she' : 'he',
    child: girl ? '她' : '他',
  }
}

export function avatarColor(studentId) {
  const index = runtimeStudents.findIndex((student) => student.id === studentId)
  if (index >= 0) return AVATAR_COLORS[index % AVATAR_COLORS.length]
  let hash = 0
  for (let i = 0; i < String(studentId).length; i += 1) {
    hash = (hash * 31 + String(studentId).charCodeAt(i)) >>> 0
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

export function displayName(student) {
  if (!student) return '未命名學生'
  return `${student.zh} ${student.en}`
}

export function exampleNotes(student) {
  const { subject } = voice(student)
  return [
    {
      id: 'roleplay',
      label: '角色扮演與 th 音',
      tone: 'warm',
      tagIds: ['speak', 'phonics', 'interact'],
      text: `${student.en} did a great job in role-play today, though ${subject} needs a bit more practice with 'th' sounds.`,
    },
    {
      id: 'vocab',
      label: '專心運用新單字',
      tone: 'plain',
      tagIds: ['vocab', 'focus', 'interact'],
      text: `${student.en} was very focused during the class role-play and used new vocabulary naturally. Please review "How much is it?" at home.`,
    },
  ]
}

function atDayOffset(days, hours, minutes) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hours, minutes, 0, 0)
  return date.toISOString()
}

export const SEED_DRAFTS = [
  {
    id: 'seed-chloe',
    studentId: 'chloe',
    tone: 'plain',
    tagIds: ['vocab', 'focus', 'interact'],
    english:
      'Chloe was very focused during the supermarket role-play and used new vocabulary naturally. Please review "How much is it?" at home.',
    createdAt: atDayOffset(0, 14, 36),
  },
  {
    id: 'seed-leo',
    studentId: 'leo',
    tone: 'warm',
    tagIds: ['speak', 'phonics', 'interact'],
    english:
      "Leo did a great job in role-play today, though he needs a bit more practice with 'th' sounds.",
    createdAt: atDayOffset(1, 18, 10),
  },
]

export function isToday(iso) {
  return new Date(iso).toDateString() === new Date().toDateString()
}

export function formatLongDate(date = new Date()) {
  return new Intl.DateTimeFormat('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(date)
}

export function formatStamp(iso) {
  const date = new Date(iso)
  const day = new Intl.DateTimeFormat('zh-TW', {
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  }).format(date)
  const time = new Intl.DateTimeFormat('zh-TW', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
  return `${isToday(iso) ? '今天' : day} ${time}`
}

export function translateNote(english, student) {
  const text = english.trim()
  const { child } = voice(student)
  if (!text) return '今天沒有外師英文短評，以下以課堂觀察為主。'

  const normalized = text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
  const roleplay = new RegExp(
    `${student.en} did a great job in role-play today, though (he|she) needs a bit more practice with 'th' sounds\\.`,
    'i',
  )
  if (roleplay.test(normalized)) {
    return `${student.en} 今天在角色扮演裡表現得很棒，不過${child}的 th 發音還需要再多練一點。`
  }

  const focused = new RegExp(
    `${student.en} was very focused during the (supermarket|class) role-play and used new vocabulary naturally\\.`,
    'i',
  )
  const review = /please review "how much is it\??" at home/i.test(normalized)
    ? '也請在家複習 "How much is it?"（這個多少錢？）。'
    : ''
  if (focused.test(normalized)) {
    return `${student.en} 在角色扮演時非常專心，也能把新單字自然說出來。${review}`
  }

  const bits = []
  if (/great job|well done|excellent|did well/i.test(normalized)) bits.push(`${student.en} 今天表現得很出色`)
  if (/role-?play/i.test(normalized)) bits.push('有參加角色扮演並實際開口')
  if (/th/i.test(normalized) && /practice|sound/i.test(normalized)) bits.push(`${child}的 th 發音還需要再練習`)
  if (/focused|concentration|focus/i.test(normalized)) bits.push('上課時很專心')
  if (/vocabulary|vocab/i.test(normalized)) bits.push('新單字有被用出來')
  if (/confident/i.test(normalized)) bits.push(`${child}比以前更有自信`)
  if (/shy|quiet/i.test(normalized)) bits.push(`${child}一開始比較安靜，後來有加入討論`)
  if (/how much is it/i.test(normalized)) bits.push('外師希望回家練 "How much is it?"（這個多少錢？）')
  if (/listen/i.test(normalized)) bits.push('聽得懂外師的課堂指令')
  if (/partner|classmate|friend/i.test(normalized)) bits.push('和同學合作順利')
  if (/pronunciation|phonics/i.test(normalized)) bits.push('發音還需要再慢一點練習')
  if (bits.length === 0) {
    return '外師留下了今天的英文觀察。教室已依這段短評整理成上方的中文回饋，原文附在下面方便對照。'
  }
  return `${bits.join('，')}。`
}

function suggestionLines(student, tagIds, english) {
  const pool = []
  if (tagIds.includes('phonics') || /th/i.test(english)) {
    pool.push('跟讀 this、thank you、three，各 5 次，記得讓舌頭輕輕伸出')
  }
  if (/how much is it/i.test(english)) {
    pool.push('在家玩一次對話練習，輪流問 "How much is it?"（這個多少錢？）')
  }
  if (tagIds.includes('vocab')) {
    pool.push('從今天的課程單字挑 4 個，每個說一個很短的句子')
  }
  if (tagIds.includes('speak')) {
    pool.push('用 3 分鐘角色扮演：一位當發問者、一位當回答者')
  }
  if (tagIds.includes('focus')) {
    pool.push('複習以 8 分鐘為一輪，中間休息一下再繼續')
  }
  if (tagIds.includes('interact')) {
    pool.push(`請 ${student.en} 用一兩個英文句子，告訴您今天課堂發生的事`)
  }
  if (student.status === 'leave' && pool.length === 0) {
    pool.push('方便時把今天的單元單字讀給孩子聽，下次回教室再一起補角色扮演')
  }
  if (pool.length === 0) {
    pool.push('一起把今天的重點句型讀一遍，再讓孩子開口練習一次')
  }
  return pool.slice(0, 2)
}

function openingFor(student, tone, info = CLASS_INFO) {
  const name = `${student.zh}（${student.en}）`
  const lesson = `${info.unitCode}「${info.unitEn}／${info.unitZh}」`
  if (student.status === 'leave') {
    return tone === 'warm'
      ? `${name}家長，您好：\n今天 ${student.en} 請假，我們在教室裡很想念孩子。下面整理了 ${lesson} 的學習重點，方便之後慢慢補上，沒有壓力。`
      : `${name}家長您好：\n${student.en} 今日請假，未進教室。以下為 ${lesson} 的學習重點備忘，供補課時參考。`
  }
  if (tone === 'warm') {
    return `${name}家長，您好：\n我是${info.school}${info.className}的${info.teacher}。想用幾句話跟您分享今天 ${lesson} 的上課情形，也附上外師的英文原話與中文意思。`
  }
  return `${name}家長您好：\n以下是今日 ${info.unitCode}: ${info.unitEn}（${info.unitZh}）的學習紀錄，供您掌握課堂狀況。`
}

function closingFor(tone) {
  if (tone === 'warm') return '謝謝您天天的陪伴與信任。我們下堂課見。'
  return '若希望調整學習重點，直接回覆這則訊息即可。'
}

export function compose({ student, tagIds, tone, english, classInfo = CLASS_INFO }) {
  const selected = TAGS.filter((tag) => tagIds.includes(tag.id))
  const spoken = voice(student)
  const translation = translateNote(english, student)
  const tips = suggestionLines(student, tagIds, english)
  const feedback = []

  if (student.status === 'late') {
    feedback.push(`${student.en} 今天稍晚進教室，安頓好之後有跟上本單元的課堂活動。`)
  }
  if (selected.length === 0) {
    feedback.push('今天有跟上本單元的課堂節奏，整體狀況穩定。')
  } else {
    selected.forEach((tag) => feedback.push(tag[tone](student, spoken)))
  }

  const suggestionLead = tone === 'warm' ? '不用安排得很長，做到下面幾件事就很夠。' : '建議複習控制在 10 分鐘內。'
  const original = english.trim()
  const lineMessage = [
    openingFor(student, tone, classInfo),
    '',
    '【今日學習回饋】',
    ...feedback.map((line) => `・${line}`),
    '',
    '【外師原話與中文意思】',
    original ? `"${original}"` : '（今日未留下英文短評）',
    `中文意思：${translation}`,
    '',
    '【課後複習小建議】',
    suggestionLead,
    ...tips.map((tip) => `・${tip}`),
    '',
    closingFor(tone),
    `— ClassBridge｜${classInfo.school} ${classInfo.className}`,
  ].join('\n')

  const highlights = []
  if (/great job|well done|excellent/i.test(original) && /role-?play/i.test(original)) highlights.push('角色扮演表現佳')
  if (/th/i.test(original)) highlights.push('th 發音待加強')
  if (/vocabulary/i.test(original)) highlights.push('新單字能運用')
  if (/focused|focus/i.test(original)) highlights.push('課堂專注')
  selected.forEach((tag) => highlights.push(tag.admin))
  const uniqueHighlights = [...new Set(highlights)]

  const adminSummary = [
    `學生：${displayName(student)}｜${STATUS[student.status]?.label || '出席'}`,
    `課程：${classInfo.unitCode} ${classInfo.unitEn}（${classInfo.unitZh}）｜${classInfo.period}`,
    `語氣：${tone === 'warm' ? '親切鼓勵型' : '客觀建議型'}`,
    `課堂標籤：${selected.length ? selected.map((tag) => tag.label).join('、') : '未勾選，依外師短評整理'}`,
    `教務摘要：${uniqueHighlights.join('；') || '依外師短評整理，無額外標籤'}。`,
    `追蹤建議：${tips.join('；')}。`,
  ].join('\n')

  return { lineMessage, adminSummary, translation }
}

export function todayProgress(history, students = runtimeStudents) {
  const todays = history.filter((item) => isToday(item.createdAt))
  const validIds = new Set(students.map((student) => student.id))
  const ids = [...new Set(todays.map((item) => item.studentId))].filter((id) => validIds.has(id))
  return {
    done: ids.length,
    total: students.length,
    ids,
    slips: todays.length,
    latest: todays[0] ?? null,
  }
}

export function buildSeedHistory() {
  return SEED_DRAFTS.map((draft) => {
    const student = studentById(draft.studentId)
    return {
      ...draft,
      studentSnapshot: student ? { zh: student.zh, en: student.en, gender: student.gender } : undefined,
      ...compose({
        student,
        tagIds: draft.tagIds,
        tone: draft.tone,
        english: draft.english,
      }),
    }
  })
}
