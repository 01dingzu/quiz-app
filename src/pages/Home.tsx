import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  useQuiz,
  BANK,
  REAL_BANK,
  archivedCount,
  availablePapers,
  dueCount,
  examAvailability,
  examFullScore,
  examQuestionCount,
  paperOfFilter,
  paperSubjects,
  paperYears,
  practiceCount,
  resumeInfo,
} from '../store/quizStore'
import {
  PAPER_EXAM,
  PAPER_INFO,
  PAPER_KPI,
  type Paper,
  type Subject,
} from '../types'
import LessonComposer from '../components/LessonComposer'

/** 试卷切换器上的副标题：题库覆盖 / 客观题分值 / 正确率 KPI */
function paperSubtitle(p: Paper): string {
  const n = REAL_BANK.filter((q) => (q.paper ?? '408') === p).length
  return `${n} 题 · 客观 ${PAPER_INFO[p].objective}/${PAPER_INFO[p].total} 分 · 目标正确率 ${Math.round(
    PAPER_KPI[p] * 100,
  )}%`
}

/**
 * 「说明」卡片里的题库构成：一律从 BANK 现算。
 * 手写数字在每次扩容后都会变成谎话（历史上就出现过"应用题 77（2009-2024）"
 * 这种在补录 28 题之后依然留在页面上 的说法）。
 */
function bankBreakdown(): string {
  const inPaper = (p: Paper) => (q: (typeof BANK)[number]) => !q.lesson && (q.paper ?? '408') === p
  const n = (pred: (q: (typeof BANK)[number]) => boolean) => REAL_BANK.filter(pred).length
  const span = (p: Paper) => {
    const ys = paperYears(p)
    return `${Math.min(...ys)}-${Math.max(...ys)}`
  }

  const p408 = inPaper('408')
  const pol = inPaper('政治')
  const math = inPaper('数学一')
  const eng = inPaper('英语一')
  // 数学客观题的年段单独算：解答题是 2027 原创变式，不应把年段拉到 2027
  const mathObjYears = [...new Set(REAL_BANK.filter((q) => math(q) && q.type !== 'applied').map((q) => q.year))]
  const mathObjSpan = `${Math.min(...mathObjYears)}-${Math.max(...mathObjYears)}`

  return [
    `408 单选 ${n((q) => p408(q) && q.type === 'single')}（${span('408')}）`,
    `408 综合应用题 ${n((q) => p408(q) && q.type === 'applied')}（2009-2023，按小问自评计分）`,
    `政治 ${n(pol)}（${span('政治')}，${n((q) => pol(q) && q.type === 'single')} 单选 + ${n(
      (q) => pol(q) && q.type === 'multi',
    )} 多选）`,
    `数学一 ${n(math)}（${mathObjSpan} 客观题：选择 ${n((q) => math(q) && q.type === 'single')} + 填空 ${n(
      (q) => math(q) && q.type === 'blank',
    )}；另含 2027 原创解答 ${n((q) => math(q) && q.type === 'applied')} 道，按小问自评计分）`,
    `英语一 ${n(eng)}（${span('英语一')}，完形 ${n(
      (q) => eng(q) && q.subject === '完形填空',
    )} + 阅读 ${n((q) => eng(q) && q.subject === '阅读理解')}）`,
  ].join('；')
}

/** 练习设置页：试卷 / 年份 / 科目筛选 + 自由练习 / 模拟考试 / 机试入口 */
export default function Home() {
  const {
    filter,
    setFilter,
    setPaper,
    startSession,
    startExam,
    startReview,
    attempts,
    flagged,
    resumeSession,
    unarchived,
  } = useQuiz()
  const nav = useNavigate()

  const paper = paperOfFilter(filter)
  const bp = PAPER_EXAM[paper]

  /** 时长：null = 用该试卷的默认时长；切换试卷时重置 */
  const [duration, setDuration] = useState<number | null>(null)
  useEffect(() => setDuration(null), [paper])
  const effDuration = duration ?? bp?.durationMin ?? 0

  const due = useMemo(() => dueCount(attempts, flagged), [attempts, flagged])

  const resume = useMemo(() => resumeInfo(), [attempts])
  const papers = useMemo(() => availablePapers(), [])
  const years = useMemo(() => paperYears(paper), [paper])
  const subs = useMemo(() => paperSubjects(paper), [paper])

  // null = 不筛（全部）；空数组 = 用户把所有选项都取消了，此时一题都抽不到
  const allYears = !filter.years
  const allSubjects = !filter.subjects
  const noYear = !!filter.years && filter.years.length === 0
  const noSubject = !!filter.subjects && filter.subjects.length === 0

  const count = useMemo(
    () =>
      REAL_BANK.filter(
        (q) =>
          (q.paper ?? '408') === paper &&
          (allYears || (filter.years as number[]).includes(q.year)) &&
          (allSubjects || (filter.subjects as Subject[]).includes(q.subject)),
      ).length,
    [paper, allYears, allSubjects, filter],
  )

  const available = useMemo(() => practiceCount(filter), [filter, attempts, unarchived])
  const archN = useMemo(() => archivedCount(paper), [attempts, unarchived, paper])

  const slots = useMemo(() => examAvailability(filter), [filter])
  const examCanStart = slots.length > 0 && slots.every((s) => s.ok)
  const examQ = examQuestionCount(paper)
  const examScore = examFullScore(filter)

  /**
   * 年份 / 科目都是「点谁选谁」的多选：null 状态下点一个 = 只看它，
   * 再点别的 = 加进来，点已选的 = 取消。取消到空就停在空（0 题），不回落到「全部」。
   */
  const toggleYear = (y: number) => {
    const cur = filter.years ?? []
    const next = cur.includes(y) ? cur.filter((v) => v !== y) : [...cur, y].sort((a, b) => a - b)
    setFilter({ years: next.length === years.length ? null : next })
  }

  const toggleSubject = (s: string) => {
    const cur: string[] = filter.subjects ?? []
    const next = cur.includes(s) ? cur.filter((v) => v !== s) : [...cur, s]
    setFilter({ subjects: next.length === subs.length ? null : (next as Subject[]) })
  }

  const startPractice = () => {
    startSession()
    nav('/practice')
  }

  const startExamNow = () => {
    startExam(effDuration)
    nav('/practice')
  }

  const startReviewNow = () => {
    startReview()
    nav('/practice')
  }

  const resumeNow = () => {
    resumeSession()
    nav('/practice')
  }

  const durationChoices = useMemo(() => {
    const s = new Set<number>([0, 60, 90, 180])
    if (bp) s.add(bp.durationMin)
    return [...s].sort((a, b) => a - b)
  }, [bp])

  /** 自由练习按钮文案：把「一个都没选」和「都归档了」区分开，别让人误以为题目刷完了 */
  const startLabel = noSubject
    ? '请至少选择一个科目'
    : noYear
      ? '请至少选择一个年份'
      : available === 0
        ? `当前筛选已全部归档（${archN} 题）`
        : `开始练习 · 共 ${available} 题`

  return (
    <>
      {resume && (
        <div className="card resume-card">
          <div className="sec-title">⏸ 继续上次练习（进度已自动保存，刷新/关闭页面不丢失）</div>
          <div className="review-info">
            <div className="review-lbl">
              <b>{resume.label}</b> · 上次做到第 {resume.index + 1} / {resume.total} 题 · 已答{' '}
              {resume.done} 题
              <div className="review-sub">
                {resume.skipped > 0
                  ? `有 ${resume.skipped} 道跳过的题未答，继续后将优先展示。`
                  : '继续后从上次的题目接着做，作答记录全部保留。'}
              </div>
            </div>
          </div>
          <button className="start-btn review" onClick={resumeNow}>
            继续练习 →
          </button>
        </div>
      )}

      <div className="card paper-card">
        <div className="sec-title" style={{ marginTop: 0 }}>
          试卷（切换会重置年份 / 科目筛选）
        </div>
        <div className="paper-row">
          {papers.map((p) => (
            <button
              key={p}
              className={'paper-btn' + (p === paper ? ' on' : '')}
              onClick={() => setPaper(p)}
            >
              <span className="paper-name">{PAPER_INFO[p].short}</span>
              <span className="paper-full">{PAPER_INFO[p].full}</span>
            </button>
          ))}
        </div>
        <div className="paper-sub">
          当前：{PAPER_INFO[paper].full} —— {paperSubtitle(paper)}
        </div>
      </div>

      <div className="card">
        <div className="sec-title">
          年份（当前：
          {allYears
            ? `全部 ${years.length} 年`
            : noYear
              ? '未选择'
              : `${filter.years!.length} 年`}
          ）
        </div>
        <div className="chips">
          <button className={'chip' + (allYears ? ' on' : '')} onClick={() => setFilter({ years: null })}>
            全部
          </button>
          {years.map((y) => (
            <button
              key={y}
              className={'chip' + (!noYear && (allYears || (filter.years as number[]).includes(y)) ? ' on' : '')}
              onClick={() => toggleYear(y)}
            >
              {y}
            </button>
          ))}
        </div>

        <div className="sec-title">
          科目（当前：
          {allSubjects
            ? `全部 ${subs.length} 科`
            : noSubject
              ? '未选择'
              : `${filter.subjects!.length} 科`}
          ）
        </div>
        <div className="chips">
          <button
            className={'chip' + (allSubjects ? ' on' : '')}
            onClick={() => setFilter({ subjects: null })}
          >
            全部
          </button>
          {subs.map((s) => (
            <button
              key={s}
              className={
                'chip' +
                (!noSubject && (allSubjects || (filter.subjects as Subject[]).includes(s as Subject)) ? ' on' : '')
              }
              onClick={() => toggleSubject(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="sec-title">出题方式</div>
        <div className="toggle-row">
          <button
            className={'switch' + (filter.shuffle ? ' on' : '')}
            onClick={() => setFilter({ shuffle: !filter.shuffle })}
            aria-label="随机出题"
          />
          <span>{filter.shuffle ? '随机顺序（每次不同）' : '按题号顺序'}</span>
        </div>

        <div className="sec-title">自由练习</div>
        <button className="start-btn" disabled={available === 0} onClick={startPractice}>
          {startLabel}
        </button>
        {available < count && (
          <div className="exam-hint">
            已自动隐藏 {count - available} 道答对归档的题；如需重做可到「归档」页移出。
          </div>
        )}
      </div>

      <div className="card">
        <LessonComposer paper={paper} />
      </div>

      <div className="card review-card">
        <div className="sec-title">今日复习（SRS 间隔重复 · 错题自动消化）</div>
        <div className="review-info">
          <div className="review-num">{due}</div>
          <div className="review-lbl">
            题待复习
            <div className="review-sub">
              {due === 0
                ? '当前没有需要复习的题目。做完练习或考试后，错题会自动加入复习队列。'
                : '基于 SM-2 算法：答对延后复习，答错立即重排。队列跨试卷共用。'}
            </div>
          </div>
        </div>
        <button className="start-btn review" disabled={due === 0} onClick={startReviewNow}>
          {due === 0 ? '暂无待复习' : `开始复习 · ${due} 题`}
        </button>
      </div>

      {bp ? (
        <div className="card exam-card">
          <div className="sec-title" style={{ marginTop: 0 }}>
            模拟考试（{paper} · {bp.note}）
          </div>
          <div className={'ratio-grid' + (slots.length > 2 ? ' g3' : '')}>
            {slots.map((s) => (
              <div key={s.label} className={'ratio-cell' + (s.ok ? '' : ' warn')}>
                <div className="ratio-sub">{s.label}</div>
                <div className="ratio-need">
                  {s.need} 题 <span className="ratio-have">/ 可用 {s.have}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="sec-title">时长</div>
          <div className="chips">
            {durationChoices.map((m) => (
              <button
                key={m}
                className={'chip' + (effDuration === m ? ' on' : '')}
                onClick={() => setDuration(m)}
              >
                {m === 0 ? '不限时' : `${m} 分钟${bp.durationMin === m ? '（默认）' : ''}`}
              </button>
            ))}
          </div>

          <button className="start-btn exam" disabled={!examCanStart} onClick={startExamNow}>
            {examCanStart
              ? `开始考试 · ${examQ} 题 · ${effDuration === 0 ? '不限时' : `${effDuration} 分钟`}`
              : '当前筛选题量不足组卷'}
          </button>
          <div className="exam-hint">
            计分按题目自身分值累加 · 估算满分 {examScore} · 完成后展示分数与分科正确率
          </div>
        </div>
      ) : (
        <div className="card exam-card">
          <div className="sec-title" style={{ marginTop: 0 }}>
            模拟考试
          </div>
          <div className="exam-hint" style={{ textAlign: 'left' }}>
            {paper} 暂未配置组卷结构，请用「自由练习」按年份 / 科目刷题。
          </div>
        </div>
      )}

      <div className="card" style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.8 }}>
        <b style={{ color: 'var(--ink)' }}>说明</b>
        <br />
        · 题库共 {BANK.length} 题：{bankBreakdown()}。
        <br />
        · 覆盖边界：政治分析题、英语主观题（作文 / 翻译 / 新题型）按方案 §6 明确不做；数学一解答题已补入 2027 原创变式，408 综合应用题（2009-2023 共 105 道）已成套纳入模拟考试，两者都可进自由练习与模拟考试、手写后按小问自评计分；已收录的四张试卷之外暂未纳入。
        <br />
        · 自由练习：可任意选择年份 / 科目 / 顺序，答错自动入错题本，每题可手动「☆ 标记」。做过且从没错过的题自动归档，不再重复出现（可在「归档」页查看/移出）。
        <br />
        · 按考点组题：勾选考点即组卷（可选只刷新题＋错题、每考点题数上限、随机打乱），已归档自动跳过；完整版在「考点」页的「按考点组题」。
        <br />
        · 模拟考试：按各试卷真实结构组卷（408 按 11/11/10/8 抽 40 单选 + 同年成套 7 道综合应用题 = 47 题 150 分；政治 16 单选 + 17 多选；
        数学一 10 选择 + 6 填空 + 6 解答 = 150 分；英语一 20 完形 + 20 阅读），可选计时；始终使用完整题库（含已归档题）。
        <br />
        · 填空题判定支持等价写法（分数 / 小数、π 与 pi、`x=1` 与 `1`、多解乱序），由受限求值器完成，不执行任何代码。
        <br />
        · 数据保存在本机浏览器（localStorage），换设备不迁移。
      </div>
    </>
  )
}
