/**
 * 真实渲染冒烟：用系统自带的 Chrome/Edge + 零依赖 CDP 驱动（Node 22 自带 WebSocket）。
 *
 * 为什么不用 agent-browser：它要装 ~500MB Chromium，而本机已有 Chrome，
 * 而且这个项目的冒烟只需要「路由能渲染 + 关键交互生效 + 无运行时报错」，
 * 不需要截图与视觉校验。
 *
 * 为什么必须有渲染级冒烟：tsc/vite 只保证编译通过，验证脚本只保证纯逻辑正确，
 * 两者都抓不到「React 挂载即抛异常 → 白屏」。这里专门监听 Runtime.exceptionThrown
 * 与 Log.entryAdded 把白屏暴露出来。
 *
 * Chrome 由本脚本自己 spawn 托管，不需要事先启动。
 *   两个 Windows 坑：
 *   1. chrome.exe 是 GUI 子系统程序，PowerShell 的 `&` 既不等待也不捕获它的 stdout，
 *      所以 `--dump-dom` 在 PowerShell 里永远拿到空字符串 —— 必须在 Node 里 spawn。
 *   2. 如果复用已在运行的 Chrome 实例，命令行参数会被转发给那个旧进程，headless 不生效，
 *      因此必须给独立的 user-data-dir。
 *
 * 用法：
 *   node scripts/smoke-cdp.mjs            （需先另开 vite preview 或 dev）
 *   环境变量：SMOKE_BASE（默认 http://localhost:4173）、SMOKE_REPORT、SMOKE_CHROME
 */

import { setTimeout as sleep } from 'node:timers/promises'
import { writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const PORT = Number(process.env.CDP_PORT || 9333)
const BASE = process.env.SMOKE_BASE || 'http://localhost:4173'
const REPORT = process.env.SMOKE_REPORT || 'smoke-report.txt'

const CHROME_CANDIDATES = [
  process.env.SMOKE_CHROME,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean)

const lines = []
let pass = 0
let fail = 0

function check(name, ok, extra = '') {
  if (ok) {
    pass++
    lines.push(`PASS  ${name}${extra ? `  [${extra}]` : ''}`)
  } else {
    fail++
    lines.push(`FAIL  ${name}${extra ? `  [${extra}]` : ''}`)
  }
}
function section(t) {
  lines.push('', `=== ${t} ===`)
}
function excerpt(t, n = 260) {
  return t.replace(/\s+/g, ' ').trim().slice(0, n)
}

// ---------- CDP 极简客户端 ----------

async function probeCdp() {
  try {
    const r = await fetch(`http://127.0.0.1:${PORT}/json/version`)
    if (r.ok) return await r.json()
  } catch {
    /* 还没起来 */
  }
  return null
}

async function waitForCdp(timeoutMs) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    const v = await probeCdp()
    if (v) return v
    await sleep(250)
  }
  return null
}

// 没人在监听就自己起一个无头 Chrome；退出时负责收尸，避免残留进程。
let chromeProc = null
let profileDir = null
let version = await waitForCdp(1200)

if (!version) {
  const exe = CHROME_CANDIDATES.find((p) => existsSync(p))
  if (!exe) throw new Error(`找不到可用的 Chrome/Edge，试过：${CHROME_CANDIDATES.join(' / ')}`)
  profileDir = mkdtempSync(join(tmpdir(), 'qb-smoke-'))
  chromeProc = spawn(
    exe,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--disable-background-networking',
      `--user-data-dir=${profileDir}`,
      `--remote-debugging-port=${PORT}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true },
  )
  chromeProc.stderr.on('data', () => {}) // 吞掉 DevTools listening 之类的噪声
  version = await waitForCdp(25000)
  if (!version) throw new Error(`自行启动的 Chrome 未能开放 CDP 端口 ${PORT}`)
  lines.push(`Chrome（本次启动）: ${version.Browser}  · ${exe}`)
} else {
  lines.push(`Chrome（复用已有）: ${version.Browser}`)
}

function cleanup() {
  if (chromeProc) {
    try {
      chromeProc.kill()
    } catch {
      /* 已退出 */
    }
  }
  if (profileDir) {
    try {
      rmSync(profileDir, { recursive: true, force: true })
    } catch {
      /* Windows 上偶发占用，忽略 */
    }
  }
}
process.on('exit', cleanup)

// 取一个 page target；headless 刚起来时列表可能还没填好，轮询一下。
let page = null
for (let i = 0; i < 30 && !page; i++) {
  const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
  page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl)
  if (!page) await sleep(200)
}
if (!page) throw new Error('没有可用的 page target')

const ws = new WebSocket(page.webSocketDebuggerUrl)
let msgId = 0
const pending = new Map()
let events = []

ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data)
  if (m.id != null) {
    const p = pending.get(m.id)
    if (p) {
      pending.delete(m.id)
      if (m.error) p.reject(new Error(JSON.stringify(m.error)))
      else p.resolve(m.result)
    }
  } else {
    events.push(m)
  }
})

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++msgId
    pending.set(id, { resolve, reject })
    ws.send(JSON.stringify({ id, method, params }))
  })
}

await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve)
  ws.addEventListener('error', reject)
})

await send('Runtime.enable')
await send('Page.enable')
await send('Log.enable')

/**
 * 导航并等 load；SPA 有异步 chunk，额外等一拍让 React 完成渲染。
 * 应用用的是 HashRouter（main.tsx），所以路由地址是 `#/jishi` 这种形式。
 * 只有 hash 变化时属于同文档导航，不会触发 loadEventFired —— 这种情况不能白等超时。
 */
async function goto(hashPath) {
  const url = `${BASE}/#${hashPath}`
  events = []
  const cur = await evaluate('location.href')
  const sameDoc = cur.split('#')[0] === url.split('#')[0]

  if (!sameDoc) {
    const loadFired = new Promise((resolve) => {
      const h = (ev) => {
        const m = JSON.parse(ev.data)
        if (m.method === 'Page.loadEventFired') {
          ws.removeEventListener('message', h)
          resolve()
        }
      }
      ws.addEventListener('message', h)
    })
    await send('Page.navigate', { url })
    await Promise.race([loadFired, sleep(12000)])
  } else {
    await send('Page.navigate', { url })
  }
  await sleep(1200)
}

async function evaluate(expression, awaitPromise = false) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise })
  if (r.exceptionDetails) {
    throw new Error(`evaluate 抛错: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`)
  }
  return r.result.value
}

const bodyText = () => evaluate('document.body.innerText')

/** 收集本次导航后的错误级事件 */
function runtimeErrors() {
  const out = []
  for (const e of events) {
    if (e.method === 'Runtime.exceptionThrown') {
      const d = e.params.exceptionDetails
      out.push('exception: ' + (d.exception?.description || d.text))
    } else if (e.method === 'Log.entryAdded' && e.params.entry.level === 'error') {
      out.push('log: ' + e.params.entry.text)
    }
  }
  return out
}

/** 按可见文案点击按钮（文案可能带前后缀，用 startsWith/includes 匹配） */
async function clickButton(label, mode = 'includes') {
  const expr = `(() => {
    const bs = [...document.querySelectorAll('button')]
    const b = bs.find(x => {
      const t = (x.innerText || '').trim()
      return ${mode === 'startsWith' ? `t.startsWith(${JSON.stringify(label)})` : `t.includes(${JSON.stringify(label)})`}
    })
    if (!b) return 'NOT_FOUND'
    if (b.disabled) return 'DISABLED'
    b.click()
    return 'OK'
  })()`
  const r = await evaluate(expr)
  await sleep(700)
  return r
}

// ---------- 各路由断言 ----------

// [A] 首页：三试卷切换器
section('A · 首页 / 试卷切换')
await goto('/')
{
  const t = await bodyText()
  const errs = runtimeErrors()
  check('首页渲染出内容（非白屏）', t.length > 600, `len=${t.length}`)
  check('试卷切换器标题存在', t.includes('试卷（切换会重置年份 / 科目筛选）'))
  check('四张可用试卷都在（408 / 政治 / 英语一 / 数学一）', ['408', '政治', '英语一', '数学一'].every((x) => t.includes(x)))
  check('英语一已是可选试卷（不再有「暂不纳入」占位）', !t.includes('暂不纳入'))
  check('默认落在 408 卷', t.includes('当前：计算机学科专业基础'))
  check('默认卷副标题含题目数与 KPI', /701 题 · 客观 80\/150 分 · 目标正确率 88%/.test(t), excerpt(t, 120))
  check(
    '机试入口存在（顶栏 tab，入口卡片已移除）',
    await evaluate(`[...document.querySelectorAll('a')].some(a => (a.innerText || '').trim() === '机试')`),
  )
  // 「说明」卡的题库构成必须是现算的：历史上这里是手写数字，
  // 补录 28 道综合应用题之后依然写着「408 综合应用题 77（2009-2024）」。
  check('说明卡题库构成随题库现算（含 105 道应用题 / 560 道英语）', t.includes('408 综合应用题 105') && t.includes('英语一 560'), excerpt(t, 200))
  check('说明卡无陈旧数字（77 道应用题 / 199 道数学）', !t.includes('综合应用题 77') && !t.includes('数学一客观题 199'), '')
  // 408 综合应用题成套纳入模拟考试后，首页组卷槽位 / 题量 / 满分都要跟着变
  check('408 模拟考试出现成套大题槽位', t.includes('综合应用题（成套 7 题）'), excerpt(t, 200))
  check('408 组卷题量 = 47 题（40 单选 + 7 大题）', t.includes('开始考试 · 47 题'), excerpt(t, 160))
  check('408 估算满分 = 150', t.includes('估算满分 150'), excerpt(t, 160))
  check('首页无运行时报错', errs.length === 0, errs.join(' | '))
  lines.push(`  text: ${excerpt(t, 200)}`)
}

// [B] 试卷切换：政治
section('B · 切到政治')
{
  const r = await clickButton('政治', 'startsWith')
  check('点击「政治」按钮成功', r === 'OK', r)
  const sub = await evaluate(`document.querySelector('.paper-sub')?.innerText || ''`)
  check('副标题切到思想政治理论', sub.includes('思想政治理论'), excerpt(sub, 120))
  check('政治题库量 = 589 题（495 真题 + 94 道 2027 模拟）', sub.includes('589 题'), excerpt(sub, 120))
  check('政治客观分 50/100', sub.includes('50/100'), excerpt(sub, 120))
  const t = await bodyText()
  check('多选题型在筛选中出现（政治特有）', t.includes('多选'), '')
}

// [C] 试卷切换：数学一
section('C · 切到数学一')
{
  const r = await clickButton('数学一', 'startsWith')
  check('点击「数学一」按钮成功', r === 'OK', r)
  const sub = await evaluate(`document.querySelector('.paper-sub')?.innerText || ''`)
  check('副标题切到数学（一）', sub.includes('数学（一）'), excerpt(sub, 120))
  // 218 客观题 + 10 道 2027 原创解答题 = 228（补数学大题后同步）
  check('数学题库量 = 228 题', sub.includes('228 题'), excerpt(sub, 120))
  const t = await bodyText()
  check('数学一考纲出现填空题型', t.includes('填空'), '')
  check('数学一模拟卷不出现 11/11/10/8（那是 408 的比例）', !t.includes('11 / 11 / 10 / 8'), '')
}

// [D] 机试页
section('D · 机试页 /jishi')
await goto('/jishi')
{
  const t = await bodyText()
  const errs = runtimeErrors()
  check('机试页渲染出内容', t.length > 600, `len=${t.length}`)
  check('页头文案存在', t.includes('复试机试 · 独立赛道'))
  check('14 个模板区块存在', t.includes('14 个必默写模板'))
  check('三档分层筛选存在', t.includes('第一层') && t.includes('第二层') && t.includes('第三层'))
  check('180 分钟作战时间轴存在', t.includes('180'))
  check('机试页无运行时报错', errs.length === 0, errs.join(' | '))

  const before = await evaluate(`document.querySelectorAll('.jishi-timer').length`)
  check('默写前没有计时器', before === 0, `count=${before}`)

  const started = await clickButton('▶ 开始默写计时')
  check('点击「开始默写计时」成功', started === 'OK', started)
  const clock1 = await evaluate(`document.querySelector('.jishi-timer-clock')?.innerText || ''`)
  // fmtSec 的格式是「0 秒 / 1 分 5 秒」，不是 mm:ss
  check('计时器已出现且格式正确', /⏱\s*(\d+ 秒|\d+ 分 \d+ 秒)/.test(clock1), clock1 || '(空)')
  await sleep(1600)
  const clock2 = await evaluate(`document.querySelector('.jishi-timer-clock')?.innerText || ''`)
  check('计时器在走字（1.6s 后读数变化）', clock1 !== clock2, `${clock1} → ${clock2}`)

  const finished = await clickButton('我写完了 · 记录用时')
  check('点击「我写完了 · 记录用时」成功', finished === 'OK', finished)
  const afterT = await bodyText()
  check('弹回列表（计时器消失）', (await evaluate(`document.querySelectorAll('.jishi-timer').length`)) === 0)
  check('训练次数已 +1（已练 1 次）', afterT.includes('已练 1 次'), '')
  const persisted = await evaluate(`(() => {
    const raw = localStorage.getItem('quiz-app:jishi:v1')
    if (!raw) return 'NO_KEY'
    const s = JSON.parse(raw)
    const rounds = JSON.stringify(s.state?.templates ?? {})
    return rounds
  })()`)
  check('记录落到 localStorage（quiz-app:jishi:v1）', persisted !== 'NO_KEY' && persisted !== '{}', excerpt(String(persisted), 160))
}

// [E] 统计页
section('E · 统计页 /stats')
await goto('/stats')
{
  const t = await bodyText()
  const errs = runtimeErrors()
  // 空档位下的统计页本来就短（各项都是 0），阈值只用于识别白屏
  check('统计页渲染出内容', t.length > 150, `len=${t.length}`)
  check('分试卷客观题 KPI 区块存在', t.includes('分试卷客观题正确率'), excerpt(t, 160))
  check('统计页无运行时报错', errs.length === 0, errs.join(' | '))
}

// [F] 政治自由练习：真正抽题 → 渲染选项 → 作答 → 判题
section('F · 政治自由练习（抽题 → 作答 → 判题）')
await goto('/')
{
  await clickButton('政治', 'startsWith')
  const started = await clickButton('开始练习', 'startsWith')
  check('点击「开始练习」成功', started === 'OK', started)
  const hash = await evaluate('location.hash')
  check('已进入练习页（hash 路由 #/practice）', hash === '#/practice', hash)

  const hasProgress = await evaluate(`!!document.querySelector('.progress-row')`)
  check('练习进度条已渲染', hasProgress === true)

  const t = await bodyText()
  check('题干已渲染', t.includes('第 1 / 589 题'), excerpt(t, 120))
  check('分册信息正确（政治 · 589 题）', t.includes('马原') || t.includes('毛中特'), '')

  const optCount = await evaluate(`document.querySelectorAll('button.opt').length`)
  check('单选题渲染出 4 个选项', optCount === 4, `opts=${optCount}`)

  // 选 A 作答：无论对错，都应立刻进入「只读回顾」态并给出判定
  const picked = await evaluate(`(() => {
    const b = document.querySelector('button.opt')
    if (!b) return 'NOT_FOUND'
    b.click()
    return 'OK'
  })()`)
  check('点击选项作答成功', picked === 'OK', picked)
  await sleep(500)

  const verdict = await evaluate(`document.querySelector('.verdict')?.innerText || ''`)
  check('作答后出现判题结论', verdict.length > 0, excerpt(verdict, 80))
  check('判定为对或错（ok/bad 二选一）',
    (await evaluate(`!!document.querySelector('.verdict.ok') || !!document.querySelector('.verdict.bad')`)) === true)
  check('正确选项被高亮（.opt.correct）',
    (await evaluate(`document.querySelectorAll('button.opt.correct').length`)) === 1)
  check('已答选项全部禁用（防重复作答）',
    (await evaluate(`[...document.querySelectorAll('button.opt')].every(b => b.disabled)`)) === true)
  check('「下一题」已解锁', (await evaluate(`!!document.querySelector('.nav-btn.primary:not([disabled])')`)) === true)
  const errs = runtimeErrors()
  check('练习页无运行时报错', errs.length === 0, errs.join(' | '))
}

// [G] 数学一填空：等价判题引擎在真实浏览器里的表现（含恶意输入）
section('G · 数学一填空（等价写法 + 恶意输入）')
await goto('/')
{
  await clickButton('数学一', 'startsWith')
  const started = await clickButton('开始练习', 'startsWith')
  check('点击「开始练习」成功', started === 'OK', started)

  // 数学一按题号排：1–10 选择、11–16 填空，跳过前面直到出现填空输入框
  let found = false
  let skips = 0
  for (; skips < 20; skips++) {
    if (await evaluate(`!!document.querySelector('.blank-input')`)) {
      found = true
      break
    }
    if ((await clickButton('跳过')) !== 'OK') break
  }
  check('跳过选择题后能翻到填空题', found, `skips=${skips}`)

  if (found) {
    const hint = await bodyText()
    check('等价写法提示对用户可见', hint.includes('支持分数 / 小数等等价写法'))

    // React 受控输入：必须用原生 setter + input 事件，直接改 value 不会触发 onChange
    const typed = await evaluate(`(() => {
      const el = document.querySelector('.blank-input')
      if (!el) return 'NOT_FOUND'
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      setter.call(el, '!!!smoke 恶意输入 !!!')
      el.dispatchEvent(new Event('input', { bubbles: true }))
      return el.value
    })()`)
    check('填空输入框可输入', typed === '!!!smoke 恶意输入 !!!', String(typed))

    const submitted = await clickButton('确认作答')
    check('点击「确认作答」成功', submitted === 'OK', submitted)
    await sleep(500)

    const verdict = await evaluate(`document.querySelector('.verdict')?.innerText || ''`)
    check('填空作答后出现判题结论', verdict.length > 0, excerpt(verdict, 80))
    check('恶意输入被判为错误（未误判为对）',
      (await evaluate(`!!document.querySelector('.verdict.bad')`)) === true, excerpt(verdict, 60))
    const revealed = await evaluate(`document.querySelector('.blank-answer')?.innerText || ''`)
    // 正确答案本身可能很短（这道题的答案就是「0」），只验证「有揭示」不验证长度
    check('答错后揭示正确答案', revealed.includes('正确：'), excerpt(revealed, 80))
    const errs = runtimeErrors()
    check('等价判题引擎未抛异常（恶意输入未击穿）', errs.length === 0, errs.join(' | '))
  }
}

// [H] 英语一：共享长文（完形 20 空共用一篇、阅读 5 题共用一篇）
// 这是本次扩充唯一新增的**渲染形态**：长文不在题干里，只能靠 materialId 关联，
// 所以必须在真实浏览器里确认「长文渲染出来 + 当前空被高亮 + 换篇/换题不串号」。
section('H · 英语一共享长文（完形高亮当前空 → 阅读换篇）')
await goto('/')
{
  const r = await clickButton('英语一', 'startsWith')
  check('点击「英语一」按钮成功（已可切换）', r === 'OK', r)
  const sub = await evaluate(`document.querySelector('.paper-sub')?.innerText || ''`)
  check('副标题切到英语（一）', sub.includes('英语（一）'), excerpt(sub, 120))
  check('英语一题库量 = 560 题', sub.includes('560 题'), excerpt(sub, 120))
  check('英语一客观分 60/100', sub.includes('60/100'), excerpt(sub, 120))

  const t0 = await bodyText()
  check('模拟考试按科目分槽（完形填空 / 阅读理解）', t0.includes('完形填空') && t0.includes('阅读理解'), '')
  check('组卷题量 = 40 题', t0.includes('开始考试 · 40 题'), excerpt(t0, 160))
  check('估算满分 50（20×0.5 + 20×2）', t0.includes('估算满分 50'), '')

  const started = await clickButton('开始练习', 'startsWith')
  check('点击「开始练习」成功', started === 'OK', started)
  const t = await bodyText()
  check('进入英语一练习（第 1 / 560 题）', t.includes('第 1 / 560 题'), excerpt(t, 160))
  check('完形题干是空号提示（第 1 空）', t.includes('第 1 空'), excerpt(t, 120))

  const demo = `document.querySelector('details.material')`
  check('长文区块已渲染', (await evaluate(`!!${demo}`)) === true)
  check('长文默认展开（练习页 materialOpen）', (await evaluate(`!!document.querySelector('details.material[open]')`)) === true)
  const blanks = await evaluate(`document.querySelectorAll('.material-blank').length`)
  check('完形长文渲染出 20 个空位标记（{{N}} 已解析）', blanks === 20, `blanks=${blanks}`)
  const active = await evaluate(`document.querySelectorAll('.material-blank.active').length`)
  check('只有当前空被高亮（第 1 题 → 恰 1 个 active）', active === 1, `active=${active}`)
  const activeTxt = await evaluate(`document.querySelector('.material-blank.active')?.innerText || ''`)
  check('高亮的是第 1 空', activeTxt.trim() === '1', JSON.stringify(activeTxt))
  const clozeLen = await evaluate(`document.querySelector('.material-body')?.innerText.length || 0`)
  check('完形长文正文已渲染（> 800 字符）', clozeLen > 800, `len=${clozeLen}`)

  // 作答完形 → 判题
  const picked = await evaluate(`(() => {
    const b = document.querySelector('button.opt')
    if (!b) return 'NOT_FOUND'
    b.click()
    return 'OK'
  })()`)
  check('完形选项可作答', picked === 'OK', picked)
  await sleep(450)
  check('完形作答后出现判题结论', (await evaluate(`document.querySelector('.verdict')?.innerText || ''`)).length > 0)
  const optCount = await evaluate(`document.querySelectorAll('button.opt').length`)
  check('完形渲染出 4 个选项', optCount === 4, `opts=${optCount}`)

  // 翻到第 2 题：高亮必须跟着题号移动（这是「20 空共用一篇」最容易做错的地方）
  const n2 = await clickButton('下一题')
  if (n2 === 'OK') {
    const activeTxt2 = await evaluate(`document.querySelector('.material-blank.active')?.innerText || ''`)
    check('翻到第 2 题后高亮移到第 2 空', activeTxt2.trim() === '2', JSON.stringify(activeTxt2))
    check('翻页后长文仍是同一篇（未重新加载新篇）', (await evaluate(`document.querySelectorAll('.material-blank').length`)) === 20)
  } else {
    check('翻到第 2 题（下一题可点）', false, n2)
  }

  // 连续作答 + 前进，直到进入阅读理解（第 21 题）
  let landed = false
  for (let i = 0; i < 24; i++) {
    const no = await evaluate(`document.querySelector('.q-no')?.innerText || ''`)
    if (no.includes('第 21 题')) {
      landed = true
      break
    }
    if ((await evaluate(`!!document.querySelector('.verdict')`)) === false) {
      await evaluate(`(() => { const b = document.querySelector('button.opt'); if (b) b.click(); return !!b })()`)
      await sleep(120)
    }
    if ((await clickButton('下一题')) !== 'OK') break
  }
  check('连续作答后翻到阅读理解第 21 题', landed, `i=${landed}`)

  if (landed) {
    const stem = await evaluate(`document.querySelector('.q-stem')?.innerText || ''`)
    check('阅读题干是英文设问句（非空且无缺字）', (stem.match(/[A-Za-z]/g) ?? []).length >= 20, `${stem.length} 字: ${excerpt(stem, 90)}`)
    check('阅读理解长文同样已渲染', (await evaluate(`!!document.querySelector('details.material')`)) === true)
    const readBlanks = await evaluate(`document.querySelectorAll('.material-blank').length`)
    check('阅读长文没有空位标记（只有完形才有）', readBlanks === 0, `blanks=${readBlanks}`)
    const readLen = await evaluate(`document.querySelector('.material-body')?.innerText.length || 0`)
    check('阅读长文正文已渲染（> 800 字符）', readLen > 800, `len=${readLen}`)
    check('已换到另一篇长文（正文与完形那篇不同）', readLen !== clozeLen, `${clozeLen} vs ${readLen}`)
    check('阅读页无运行时报错', runtimeErrors().length === 0, runtimeErrors().join(' | '))
  }

  // 顶部品牌副标题必须由题库实际覆盖的试卷推导（曾经硬编码漏掉英语一）
  const t2 = await bodyText()
  check('顶栏试卷列表包含英语一', t2.includes('408 / 政治 / 英语一 / 数学一'), excerpt(t2, 90))
  check('顶栏题量为全库 2078 题', t2.includes('2078 题'), excerpt(t2, 90))
  const errs = runtimeErrors()
  check('英语一练习页无运行时报错', errs.length === 0, errs.join(' | '))
}

// [I] 408 综合应用题：OCR 补录题的小问拆分（缺图页模态里看最省事）
// 2022 / 2023 补录的那批是从 PDF 文本层抠出来的，小问靠正则还原 —— 属于「解析产物」，
// 必须在真实浏览器里确认拆出来的小问、分值、参考要点都真的渲染出来了。
section('I · 408 综合应用题（OCR 补录题的小问拆分）')
await goto('/missing')
{
  const head = await bodyText()
  check('缺图清单渲染出内容', head.includes('缺图反馈收集'), excerpt(head, 120))
  // 补录 2022/2023 应用题后，全库缺图从 33 涨到 40（多出的都是 PDF 里取不回的位图）
  check('缺图总数已含补录应用题（33 道）', head.includes('题库有 33 道题'), excerpt(head, 200))

  const opened = await evaluate(`(() => {
    const row = [...document.querySelectorAll('.list-item')].find(x => (x.innerText || '').includes('2022-Q43'))
    if (!row) return 'NOT_FOUND'
    row.click()
    return 'OK'
  })()`)
  check('点开 2022-Q43（OCR 补录、5 小问）', opened === 'OK', opened)
  await sleep(500)

  const parts = await evaluate(`document.querySelectorAll('.applied-part').length`)
  check('OCR 题按小问渲染出 5 问', parts === 5, `parts=${parts}`)
  const nos = await evaluate(`[...document.querySelectorAll('.applied-no')].map(x => x.innerText.trim()).join(',')`)
  check('小问号连续 1）2）3）4）5）', nos === '1）,2）,3）,4）,5）', nos)
  const scoreTxt = await evaluate(`[...document.querySelectorAll('.applied-score')].map(x => x.innerText).join('|')`)
  const scored = (scoreTxt.match(/分/g) ?? []).length
  // 原始真题只给题目总分（43 题共 15 分），不给小问切分 —— 缺的时候宁可不标，也不编。
  check('小问分值要么全标、要么整题不标（不编造）', scored === 0 || scored === parts, `scored=${scored} parts=${parts}`)
  const hint = await evaluate(`document.querySelector('.applied-hint')?.innerText || ''`)
  check('题目总分与小问数对用户可见', hint.includes('满分 15 分') && hint.includes('共 5 问'), excerpt(hint, 120))
  const stems = await evaluate(`[...document.querySelectorAll('.applied-stem')].map(x => x.innerText.trim().length)`)
  check('5 个小问题干均非空（> 5 字）', stems.length === 5 && stems.every((n) => n > 5), stems)

  const openOne = await clickButton('展开参考要点')
  check('可展开参考要点', openOne === 'OK', openOne)
  const ansLen = await evaluate(`document.querySelector('.applied-answer')?.innerText.length || 0`)
  check('参考要点非空（> 30 字）', ansLen > 30, `len=${ansLen}`)
  const errs = runtimeErrors()
  check('缺图页无运行时报错', errs.length === 0, errs.join(' | '))
}

// [J] 综合应用题自评链路：小问 → 自评档位 → 落库掌握判定
// 这一条走的是完整练习会话，覆盖 gradeAnswer 的 applied 分支（0 / 0.5 / 1 求平均，≥0.6 视为掌握）。
section('J · 综合应用题自评（自评 → 掌握判定）')
await goto('/')
{
  await clickButton('408', 'startsWith')

  /**
   * 年份 chip 的语义是「在『全部』态下点某年 = 排除该年」，所以想只留一年，
   * 得把其余 15 个逐个点掉。用精确文案匹配，避免误碰「全部」和时长 chip。
   */
  const clickChip = async (label) => {
    const r = await evaluate(`(() => {
      const b = [...document.querySelectorAll('button.chip')].find(x => (x.innerText || '').trim() === ${JSON.stringify(label)})
      if (!b) return 'NOT_FOUND'
      b.click()
      return 'OK'
    })()`)
    await sleep(90)
    return r
  }

  let excluded = 0
  for (const y of [2009, 2010, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]) {
    if ((await clickChip(String(y))) === 'OK') excluded++
  }
  for (const s of ['数据结构', '计算机组成原理', '操作系统']) await clickChip(s)
  // 时长 chip 也是 .chip.on，读选中状态时按「年份 / 科目」形状过滤掉它
  const picked = await evaluate(
    `[...document.querySelectorAll('.chip.on')].map(x => x.innerText.trim()).filter(t => /^\\d{4}$/.test(t) || ['数据结构','计算机组成原理','操作系统','计算机网络'].includes(t)).join(',')`,
  )
  check('筛选收敛到「2011 · 计算机网络」', picked === '2011,计算机网络', picked)

  const startTxt = await evaluate(
    `([...document.querySelectorAll('.start-btn')].map(x => x.innerText.replace(/\\s+/g, ' ')).find(t => t.includes('开始练习')) || '')`,
  )
  check('该筛选下池子 = 9 题（8 单选 + 1 应用题）', startTxt.includes('共 9 题'), startTxt)

  const started = await clickButton('开始练习', 'startsWith')
  check('点击「开始练习」成功', started === 'OK', started)

  let hit = false
  let skips = 0
  for (; skips < 12; skips++) {
    if ((await evaluate(`document.querySelectorAll('.applied-part').length`)) > 0) {
      hit = true
      break
    }
    if ((await clickButton('跳过')) !== 'OK') break
  }
  check('跳过前面 8 道单选后翻到综合应用题', hit, `skips=${skips}`)

  if (hit) {
    const parts = await evaluate(`document.querySelectorAll('.applied-part').length`)
    check('2011-a47 按小问渲染（4 问）', parts === 4, `parts=${parts}`)
    const hint = await evaluate(`document.querySelector('.applied-hint')?.innerText || ''`)
    check('题目总分与小问数对用户可见（9 分 · 4 问）', hint.includes('满分 9 分') && hint.includes('共 4 问'), excerpt(hint, 120))
    check(
      '每问 3 档自评（4 问 → 12 个按钮）',
      (await evaluate(`document.querySelectorAll('.applied-part .applied-levels').length`)) === 4 &&
        (await evaluate(`document.querySelectorAll('.level-btn').length`)) === 12,
    )
    check(
      '未自评完时提交按钮禁用（且提示还差几问）',
      (await evaluate(`document.querySelector('.submit-row .nav-btn.primary')?.disabled === true`)) === true &&
        (await evaluate(`document.querySelector('.submit-row .nav-btn.primary')?.innerText || ''`)).includes('还差'),
    )

    // 只答对 2 问「基本对」+ 1 问「部分对」+ 1 问没答对 → 得分率 (1+1+0.5+0)/4 = 0.625 ≥ 0.6
    const rated = await evaluate(`(() => {
      const parts = [...document.querySelectorAll('.applied-part')]
      const want = ['基本对', '基本对', '部分对', '没答对']
      let n = 0
      parts.forEach((p, i) => {
        const b = [...p.querySelectorAll('.level-btn')].find(x => (x.innerText || '').includes(want[i]))
        if (b) { b.click(); n++ }
      })
      return n
    })()`)
    check('4 问按 1/1/0.5/0 档位自评', rated === 4, `rated=${rated}`)
    await sleep(350)

    const submitTxt = await evaluate(`document.querySelector('.submit-row .nav-btn.primary')?.innerText || ''`)
    check('自评完成后按钮变为「提交自评」', submitTxt.includes('提交自评'), submitTxt)
    const submitted = await clickButton('提交自评')
    check('点击「提交自评」成功', submitted === 'OK', submitted)
    await sleep(500)

    const verdict = await evaluate(`document.querySelector('.verdict')?.innerText || ''`)
    check('得分率按小问平均算（1+1+0.5+0 → 63%）', verdict.includes('63%'), excerpt(verdict, 90))
    check('≥60% 判为已掌握', (await evaluate(`!!document.querySelector('.verdict.ok')`)) === true, excerpt(verdict, 60))
    check('提交后不再出现自评按钮（防重复提交）', (await evaluate(`document.querySelectorAll('.level-btn').length`)) === 0)
    const selfTxt = await evaluate(`[...document.querySelectorAll('.applied-self')].map(x => x.innerText).join('|')`)
    check('提交后每问回显自评档位', selfTxt.includes('基本对') && selfTxt.includes('部分对') && selfTxt.includes('没答对'), selfTxt)
    // 这是会话最后一题，所以「下一题」不渲染 —— 要看的是作答后的进度与对错计数
    const head = await bodyText()
    check('作答后进度记到「第 9 / 9 题 · 已答 1」', head.includes('第 9 / 9 题') && head.includes('已答 1'), excerpt(head, 140))
    const errs = runtimeErrors()
    check('应用题练习页无运行时报错', errs.length === 0, errs.join(' | '))
  }
}

// [K] AI 指引面板：验的不是排版，而是两条硬约束 ——
//   ① 信息披露的时机：作答前不能出现干扰项诊断（提前看到＝直接排除三个错项），
//      母题骨架也必须折叠（摊开＝把题变成填空题）。
//   ② 结论可核验：作答后每条诊断都要带来源徽标，且「引用原文」这一档
//      必须能展开逐字原文供学生自己核对 —— 这是整套机制信任的来源。
section('K · AI 指引面板（知识点 / 母题折叠 / 干扰项诊断 + 来源徽标）')
await goto('/')
{
  // 切试卷会顺带重置年份/科目（Home 的 setPaper），所以这里从「全部」态开始收敛
  await clickButton('408', 'startsWith')

  const clickChip = async (label) => {
    const r = await evaluate(`(() => {
      const b = [...document.querySelectorAll('button.chip')].find(x => (x.innerText || '').trim() === ${JSON.stringify(String(label))})
      if (!b) return 'NOT_FOUND'
      b.click()
      return 'OK'
    })()`)
    await sleep(80)
    return r
  }
  // 年份/科目 chip 的语义是「在『全部』态点某年 = 排除该年」，所以只留一格要点掉其余所有
  for (const y of [2009, 2010, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]) await clickChip(y)
  for (const s of ['计算机组成原理', '操作系统', '计算机网络']) await clickChip(s)
  const picked = await evaluate(
    `[...document.querySelectorAll('.chip.on')].map(x => x.innerText.trim()).filter(t => /^\\d{4}$/.test(t) || ['数据结构','计算机组成原理','操作系统','计算机网络'].includes(t)).join(',')`,
  )
  check('筛选收敛到「2011 · 数据结构」', picked === '2011,数据结构', picked)

  const started = await clickButton('开始练习', 'startsWith')
  check('点击「开始练习」成功', started === 'OK', started)
  await sleep(900)

  /**
   * 题库按「年升序 + 题号升序」排列，且随机出题默认关，所以该池首题恒为 2011-01
   * （打样样本里它带 B/C/D 三条诊断：判据型 2 + 结论型 1）。
   * 仍然写成「逐题前进直到找到带诊断的题」：万一排序前提变了，只会少验几条，不会假绿。
   */
  let sawGuide = false
  let preAnswerDiag = -1
  let foldedOk = false
  let peekOk = false
  let diagCount = 0
  let badges = []
  let badgeCls = []
  let quoteOk = false
  let quoteLen = 0
  let scanned = 0

  for (; scanned < 6; scanned++) {
    if (!(await evaluate(`!!document.querySelector('.guide')`))) {
      if ((await clickButton('跳过')) !== 'OK') break
      continue
    }
    sawGuide = true

    // 作答前：干扰项诊断必须一条都不在 DOM 里
    preAnswerDiag = await evaluate(`document.querySelectorAll('.guide-list').length`)

    // 作答前：母题骨架必须折叠（无步骤、按钮为「展开 ▼」）；点开属于用户主动求助，允许展开
    const skelBefore = await evaluate(`document.querySelectorAll('.guide-skel').length`)
    const motherBtn = `[...document.querySelectorAll('.guide .guide-h')].find((x) => (x.innerText || '').includes('母题'))?.querySelector('button.guide-toggle')`
    const folded = await evaluate(`(() => {
      const b = ${motherBtn}
      return !!b && !b.classList.contains('on') && (b.innerText || '').includes('展开')
    })()`)
    // 循环里点开过骨架会把 pref.mother 固定为 true，后续题自动展开；
    // 故用「至少观测到一次作答前折叠」，避免被后续题的状态覆盖成失败
    foldedOk = foldedOk || (folded && skelBefore === 0)
    if (folded) {
      const peeked = await evaluate(`(() => { const b = ${motherBtn}; if (!b) return 'NO_BTN'; b.click(); return 'OK' })()`)
      peekOk = peeked === 'OK' && (await evaluate(`document.querySelectorAll('.guide-skel li').length`)) >= 3
    }

    // 作答（点第一个选项即可，对错都会进入只读回顾态）
    const opted = await evaluate(`(() => {
      const b = document.querySelector('button.opt')
      if (!b) return 'NOT_FOUND'
      b.click()
      return 'OK'
    })()`)
    if (opted !== 'OK') break
    await sleep(700)

    diagCount = await evaluate(`document.querySelectorAll('.guide-list .g-item').length`)
    if (diagCount > 0) {
      badges = await evaluate(`[...document.querySelectorAll('.guide-list .g-badge')].map(x => x.innerText.trim())`)
      badgeCls = await evaluate(
        `[...document.querySelectorAll('.guide-list .g-badge')].map(x => [...x.classList].filter(c => c === 'g-conc' || c === 'g-crit' || c === 'g-probe').join(''))`,
      )
      const clicked = await evaluate(`(() => {
        const t = document.querySelector('.guide-list .g-quote-toggle')
        if (!t) return 'NO_TOGGLE'
        t.click()
        return 'OK'
      })()`)
      if (clicked === 'OK') {
        await sleep(220)
        const q = await evaluate(`document.querySelector('.guide-list .g-quote')?.innerText || ''`)
        quoteLen = q.length
        quoteOk = q.startsWith('「') && q.endsWith('」') && q.length > 8
      }
      break
    }
    if ((await clickButton('下一题', 'startsWith')) !== 'OK') break
  }

  // 三个区块的显隐控件必须是同一类：右侧胶囊按钮，不再混用原生 details/summary
  const guideCtl = await evaluate(`(() => {
    const bs = [...document.querySelectorAll('.guide button.guide-toggle')]
    return {
      count: bs.length,
      allInH: bs.every((b) => !!b.closest('.guide-h')),
      allHaveTitle: bs.every((b) => !!b.title),
      legacy: document.querySelectorAll('.guide details, .guide summary, .guide .guide-fold').length,
      labels: bs.map((b) => (b.innerText || '').trim()),
      labelOk: bs.every((b) => ['展开 ▼', '隐藏 ▲'].includes((b.innerText || '').trim())),
      hiddenHint: document.querySelectorAll('.guide .guide-hidden').length,
      hiddenText: (document.querySelector('.guide')?.innerText || '').includes('解题骨架已折叠'),
    }
  })()`)
  check(
    'AI 指引显隐控件统一（≥2 个同类胶囊按钮 / 位于标题行 / 带提示 / 无原生折叠残留）',
    guideCtl.count >= 2 && guideCtl.allInH && guideCtl.allHaveTitle && guideCtl.legacy === 0,
    JSON.stringify(guideCtl),
  )
  check(
    '三块按钮文案统一为「展开 ▼ / 隐藏 ▲」，且折叠态不再显示说明文字',
    guideCtl.labelOk === true && guideCtl.hiddenHint === 0 && guideCtl.hiddenText === false,
    JSON.stringify(guideCtl),
  )

  // 前置知识：点胶囊按钮能展开有序链、按钮切到「隐藏 ▲」on 态，且偏好写入 localStorage
  const findPreBtn = `[...document.querySelectorAll('.guide .guide-h')].find((x) => (x.innerText || '').includes('前置知识'))?.querySelector('button.guide-toggle')`
  // 若上一轮遗留了展开态，先收起，保证下面从折叠态开始测
  if (await evaluate(`!!document.querySelector('.guide .guide-pre')`)) {
    await evaluate(`(() => { const b = ${findPreBtn}; if (b) b.click() })()`)
    await sleep(220)
  }
  const preClicked = await evaluate(`(() => { const b = ${findPreBtn}; if (!b) return 'NO_BTN'; b.click(); return 'OK' })()`)
  await sleep(260)
  const preItems = await evaluate(`document.querySelectorAll('.guide .guide-pre li').length`)
  const preOn = await evaluate(`(() => { const b = ${findPreBtn}; return !!b && b.classList.contains('on') && (b.innerText || '').includes('隐藏') })()`)
  check(
    '前置知识胶囊按钮可展开有序链并切到「隐藏 ▲」on 态',
    preClicked === 'OK' && preItems >= 2 && preOn === true,
    `clicked=${preClicked} items=${preItems} on=${preOn}`,
  )
  const prePref = await evaluate(`localStorage.getItem('quiz-app:guide-pref') || ''`)
  check('前置知识显隐写入 quiz-app:guide-pref（跨题记忆）', /"prereq":true/.test(prePref), prePref)
  // 收起还原，避免把展开态带给后续段
  await evaluate(`(() => { const b = ${findPreBtn}; if (b) b.click() })()`)
  await sleep(200)

  check('该池题目渲染出 AI 指引面板', sawGuide === true, `第 ${scanned + 1} 题命中`)
  check('作答前不出现干扰项诊断（防提前送答案）', preAnswerDiag === 0, `n=${preAnswerDiag}`)
  check('作答前母题骨架折叠、不渲染步骤（按钮为「展开 ▼」）', foldedOk === true)
  check('点母题「展开 ▼」可展开解题骨架（≥3 步）', peekOk === true)
  check('作答后出现干扰项诊断', diagCount === 3, `items=${diagCount}`)
  check('每条诊断都带来源徽标', badges.length === diagCount, `badges=${badges.length}`)
  check(
    '徽标只取三档可信度（引用原文 / 依判据推得 / 请你自查）',
    badges.length > 0 && badges.every((b) => ['引用原文', '依判据推得', '请你自查'].includes(b)),
    badges.join(','),
  )
  check(
    '徽标与 evidence.kind 一致（结论型 g-conc / 判据型 g-crit / 提问式 g-probe）',
    badgeCls.length === badges.length &&
      badgeCls.every((c, i) =>
        badges[i] === '引用原文' ? c === 'g-conc' : badges[i] === '依判据推得' ? c === 'g-crit' : c === 'g-probe',
      ),
    badgeCls.join(','),
  )
  check('「原文」可展开逐字引用供学生核对', quoteOk === true, `len=${quoteLen}`)
  const errs = runtimeErrors()
  check('指引面板无运行时报错', errs.length === 0, errs.join(' | '))
}

// [L] 污染解析的兜底：走提问式引导，只给自查问题、不给结论。
// 2023 年那批解析整体错位（题干问排序、解析在讲别的题），这些解析既当不了证据，
// 也不该照常展示 —— 面板必须显式打出「解析未通过校验」，且诊断全部降级为「请你自查」，
// 连「原文」都不给展开（展开一段错位原文只会更误导）。
section('L · 解析未通过校验（只给自查问题，不给结论）')
await goto('/')
{
  await clickButton('408', 'startsWith')

  const clickChip = async (label) => {
    const r = await evaluate(`(() => {
      const b = [...document.querySelectorAll('button.chip')].find(x => (x.innerText || '').trim() === ${JSON.stringify(String(label))})
      if (!b) return 'NOT_FOUND'
      b.click()
      return 'OK'
    })()`)
    await sleep(80)
    return r
  }
  for (const y of [2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2024]) await clickChip(y)
  for (const s of ['计算机组成原理', '操作系统', '计算机网络']) await clickChip(s)
  const picked = await evaluate(
    `[...document.querySelectorAll('.chip.on')].map(x => x.innerText.trim()).filter(t => /^\\d{4}$/.test(t) || ['数据结构','计算机组成原理','操作系统','计算机网络'].includes(t)).join(',')`,
  )
  check('筛选收敛到「2023 · 数据结构」', picked === '2023,数据结构', picked)

  const started = await clickButton('开始练习', 'startsWith')
  check('点击「开始练习」成功', started === 'OK', started)
  await sleep(900)

  let warnTxt = ''
  let probeHeader = ''
  let probeBadges = []
  let probeToggleCount = -1
  let scanned = 0

  for (; scanned < 6; scanned++) {
    const w = await evaluate(`document.querySelector('.guide-warn')?.innerText || ''`)
    if (w) warnTxt = w
    const opted = await evaluate(`(() => {
      const b = document.querySelector('button.opt')
      if (!b) return 'NOT_FOUND'
      b.click()
      return 'OK'
    })()`)
    if (opted !== 'OK') break
    await sleep(700)

    const items = await evaluate(`document.querySelectorAll('.guide-list .g-item').length`)
    if (items > 0) {
      probeHeader = await evaluate(
        `document.querySelector('.guide-list')?.closest('.guide-block')?.querySelector('.guide-h-sub')?.innerText || ''`,
      )
      probeBadges = await evaluate(`[...document.querySelectorAll('.guide-list .g-badge')].map(x => x.innerText.trim())`)
      probeToggleCount = await evaluate(`document.querySelectorAll('.guide-list .g-quote-toggle').length`)
      break
    }
    if ((await clickButton('下一题', 'startsWith')) !== 'OK') break
  }

  check('解析未通过校验的题打出警示条', warnTxt.includes('解析未通过校验'), excerpt(warnTxt, 120))
  check('警示条说明该解析已不作为结论来源', warnTxt.includes('已不作为结论来源'), excerpt(warnTxt, 120))
  check('诊断区标头声明只给自查问题', probeHeader.includes('只给自查问题'), probeHeader)
  check('诊断全部降级为「请你自查」', probeBadges.length > 0 && probeBadges.every((b) => b === '请你自查'), probeBadges.join(','))
  check('不给「原文」展开按钮（错位原文不展示）', probeToggleCount === 0, `n=${probeToggleCount}`)
  const errs = runtimeErrors()
  check('解析警示与提问式引导无运行时报错', errs.length === 0, errs.join(' | '))
}

// ---------- 收尾 ----------

// [M] 考点卡片 /learn：列表 → 详情 → 例题折叠 → 成组练习 → 进度联动
{
  section('M · 考点页 /learn（列表 → 详情 → 例题 → 练习联动）')

  await goto('/learn')
  const listTxt = await bodyText()
  check('考点列表页渲染出考点卡片', listTxt.includes('用泰勒展开求极限'), excerpt(listTxt, 120))
  check('列表页展示掌握标准与练习数', listTxt.includes('掌握标准') && listTxt.includes('5 道练习'), excerpt(listTxt, 160))
  check('列表页初始状态为未开始', listTxt.includes('未开始'), '')
  const errsList = runtimeErrors()
  check('考点列表无运行时报错', errsList.length === 0, errsList.join(' | '))

  // 点卡片进详情
  const openCard = await evaluate(`(() => {
    const c = [...document.querySelectorAll('.lesson-card')].find(x => x.innerText.includes('泰勒'))
    if (!c) return 'NOT_FOUND'
    c.click()
    return 'OK'
  })()`)
  await sleep(900)
  check('点击卡片进入考点详情', openCard === 'OK' && (await evaluate('location.hash')).includes('/learn/lsn-taylor'), openCard)

  const detTxt = await bodyText()
  check('详情页含核心思路 / 必背公式 / 易错红线', detTxt.includes('核心思路') && detTxt.includes('必背公式') && detTxt.includes('易错红线'), '')
  check('公式表渲染出 8 行（KaTeX 表格）', await evaluate(`document.querySelectorAll('.q-table tbody tr').length`) >= 8, '')
  check('两道例题都在（含经典陷阱题）', detTxt.includes('例 1（基础）') && detTxt.includes('例 2（经典陷阱）'), '')

  // 例题折叠：初始收起，点开后出现步骤与结论
  const solBefore = await evaluate(`document.querySelectorAll('.ex-sol').length`)
  await clickButton('先自己写', 'includes')
  const solAfter = await evaluate(`document.querySelectorAll('.ex-sol').length`)
  const solTxt = await bodyText()
  check('例题解法默认折叠', solBefore === 0, `n=${solBefore}`)
  check('点开后出现解法步骤与结论', solAfter > 0 && solTxt.includes('要点：'), `n=${solAfter}`)
  check('错误做法警示条展示', solTxt.includes('✗ 错误做法'), '')

  // 练习联动：点「开始练习」进练习页作答第一题
  const errsDetail = runtimeErrors()
  check('考点详情无运行时报错', errsDetail.length === 0, errsDetail.join(' | '))

  await clickButton('开始练习', 'startsWith')
  const pracHash = await evaluate('location.hash')
  const pracTxt = await bodyText()
  check('成组练习进入练习页', pracHash.includes('/practice') && (pracTxt.includes('1 / 5') || pracTxt.includes('第 1 题')), pracHash)
  // 作答：无论抽到单选还是填空，答第一题后前进
  const answered = await evaluate(`(() => {
    const opt = document.querySelector('.opt, .option, [class*=opt-]')
    if (opt) { opt.click(); return 'OPT' }
    const inp = document.querySelector('input[type=text]')
    if (inp) { return 'BLANK' }
    return 'NONE'
  })()`)
  check('练习页出现作答控件（单选或填空）', answered === 'OPT' || answered === 'BLANK', answered)

  // 回考点列表验证进度联动
  await goto('/learn')
  const progTxt = await bodyText()
  check(
    '作答后考点进度联动（不再是未开始）',
    progTxt.includes('已做 1/5') || progTxt.includes('已做 1/5 ·'),
    excerpt(progTxt, 200),
  )
  const errsEnd = runtimeErrors()
  check('考点进度联动无运行时报错', errsEnd.length === 0, errsEnd.join(' | '))
}

// [M2] 全部考点逐个打开：结构完整性 + 渲染无异常
{
  section('M2 · 全部考点逐个渲染校验')

  await goto('/learn')
  const titlesRaw = await evaluate(
    `[...document.querySelectorAll('.lesson-card .lesson-title')].map(x => (x.innerText||'').trim()).join('|')`,
  )
  const titles = titlesRaw ? String(titlesRaw).split('|').filter(Boolean) : []
  const groupRaw = await evaluate(
    `[...document.querySelectorAll('.learn-group')].map(x => (x.innerText||'').trim().split('\\n')[0]).join('|')`,
  )
  const groups = groupRaw ? String(groupRaw).split('|') : []
  const wantGroups = [
    '高等数学', '线性代数', '概率统计',
    '数据结构', '操作系统', '计算机组成原理', '计算机网络',
    '马原', '毛中特', '习思想', '史纲', '思修法纪', '时政',
  ]
  check(
    '列表按 13 个学科分组（数学 3 + 408 四科 + 政治六科）',
    groups.length === 13 && wantGroups.every((g, i) => groups[i].includes(g)),
    groups.join(' / '),
  )
  const groupCounts = await evaluate(
    `[...document.querySelectorAll('.learn-group')].map(x => (x.innerText||'').trim().replace(/\\s+/g,' ')).join(' | ')`,
  )
  // 卡片总数与各分组明细里的「N 个考点」之和必须一致；不写死总数，新增考点卡片无需改这条
  const perGroup = [...String(groupCounts).matchAll(/(\d+)\s*个考点/g)].map((m) => Number(m[1]))
  const sumFromGroups = perGroup.reduce((s, n) => s + n, 0)
  check(
    '考点卡片数与分组明细自洽',
    titles.length > 0 && sumFromGroups === titles.length,
    `卡片 ${titles.length} 个 / 分组合计 ${sumFromGroups} 个`,
  )
  check(
    '数学三科分组考点数正确（高数 14 / 线代 5 / 概率 8）且所有分组非空',
    perGroup.length >= 13 &&
      perGroup[0] === 14 &&
      perGroup[1] === 5 &&
      perGroup[2] === 8 &&
      perGroup.every((n) => n > 0),
    String(groupCounts),
  )
  const listOver = await bodyText()
  check('列表页展示总览（考点数与练习总数）', listOver.includes('个考点') && listOver.includes('道原创练习'), excerpt(listOver, 160))

  const bad = []
  const kerrBad = []
  let nExTotal = 0
  for (let i = 0; i < titles.length; i++) {
    await goto('/learn')
    const clicked = await evaluate(`(() => {
      const cs = [...document.querySelectorAll('.lesson-card')]
      if (!cs[${i}]) return 'NO_CARD'
      cs[${i}].click()
      return 'OK'
    })()`)
    await sleep(700)
    const t = await bodyText()
    const nEx = await evaluate(`document.querySelectorAll('.ex-block').length`)
    const nPrac = await evaluate(`document.querySelectorAll('.prac-item').length`)
    const nRows = await evaluate(`document.querySelectorAll('.q-table tbody tr').length`)
    const errs = runtimeErrors()
    // KaTeX 开了 throwOnError:false —— 公式写错不会抛异常，只会渲染成带 .katex-error 的红字，
    // 所以必须单独数一遍，否则语料里的 LaTeX 语法错误会静默上线
    const kerr = await evaluate(`document.querySelectorAll('.katex-error').length`)
    nExTotal += Number(nEx) || 0
    if (kerr > 0) kerrBad.push(`${i}:${titles[i]} katex-error=${kerr}`)
    // 政治的背诵卡片没有例题（例题精讲整块不渲染），表格里装的是条款而不是公式；
    // 408 的部分考点也没有公式表 —— 所以「有没有表」不写死，只在有表时校验行数
    const isClause = t.includes('必背条款')
    const hasFormula = isClause || t.includes('必背公式')
    const ok =
      clicked === 'OK' &&
      t.includes('核心思路') &&
      t.includes('易错红线') &&
      t.includes('练习题') &&
      nPrac >= 3 &&
      (!hasFormula || nRows >= 4) &&
      errs.length === 0
    if (!ok) {
      bad.push(`${i}:${titles[i]} click=${clicked} ex=${nEx} prac=${nPrac} rows=${nRows} err=${errs.join('|')}`)
    }
  }
  check(
    `${titles.length} 个考点详情页结构完整（核心思路/易错红线/练习 ≥3 道 · 有表则 ≥4 行 · 无报错）`,
    bad.length === 0,
    bad.join(' ; '),
  )
  check(
    `全部考点详情页无 KaTeX 解析错误（共 ${nExTotal} 道例题）`,
    kerrBad.length === 0,
    kerrBad.slice(0, 6).join(' ; '),
  )
}

// [M3] 2027 政治模拟题 + 习思想科目 + 政治背诵卡片
{
  section('M3 · 政治 2027 模拟题 / 习思想 / 背诵卡片')

  await goto('/')
  // 先把年份与科目都复位成「全部」，否则前面段落留下的筛选会污染计数
  const resetAll = async () => {
    await evaluate(`(() => {
      [...document.querySelectorAll('button.chip')].filter(b => (b.innerText||'').trim() === '全部').forEach(b => b.click())
      return 1
    })()`)
    await sleep(400)
  }
  await resetAll()
  await clickButton('408', 'startsWith')
  await sleep(400)
  const chips408 = await evaluate(
    `[...document.querySelectorAll('button.chip')].map(x => (x.innerText||'').trim()).join('|')`,
  )
  check(
    '408 的年份筛选不含 2027（考点练习题的年份不该成为筛选项）',
    !String(chips408).split('|').includes('2027'),
    String(chips408).slice(0, 160),
  )

  await clickButton('政治', 'startsWith')
  await sleep(500)

  const chips = await evaluate(
    `[...document.querySelectorAll('button.chip')].map(x => (x.innerText||'').trim()).join('|')`,
  )
  const chipList = String(chips).split('|')
  check('年份筛选出现 2027（新增的 57 道模拟题）', chipList.includes('2027'), String(chips).slice(0, 200))
  check('科目筛选出现「习思想」（2027 大纲单列 22%）', chipList.includes('习思想'), '')

  // 只留 2027：把其余 15 个年份逐个排除（chip 语义：全选态下点某年 = 排除该年）
  for (const y of [2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]) {
    await evaluate(`(() => {
      const b = [...document.querySelectorAll('button.chip')].find(x => (x.innerText||'').trim() === ${JSON.stringify(String(y))})
      if (b) b.click(); return 1
    })()`)
    await sleep(60)
  }
  await sleep(300)

  const startTxt = await evaluate(
    `([...document.querySelectorAll('.start-btn')].map(x => x.innerText.replace(/\\s+/g, ' ')).find(t => t.includes('开始练习')) || '')`,
  )
  check('只选 2027 时练习池 = 94 题（42 单选 + 34 多选 + 18 分析题自评）', String(startTxt).includes('共 94 题'), String(startTxt))

  // 科目筛选：全选态下点「马原」= 排除马原，其余五科仍选中
  const subState = await evaluate(`(() => {
    const b = [...document.querySelectorAll('button.chip')].find(x => (x.innerText||'').trim() === '马原')
    if (!b) return 'NOT_FOUND'
    b.click()
    return 'OK'
  })()`)
  await sleep(400)
  const afterSub = await evaluate(`(() => {
    const chips = [...document.querySelectorAll('button.chip')]
    const mar = chips.find(x => (x.innerText||'').trim() === '马原')
    const xs = chips.find(x => (x.innerText||'').trim() === '习思想')
    return { mar: mar ? mar.className.includes('on') : null, xs: xs ? xs.className.includes('on') : null }
  })()`)
  check('点击科目 chip 生效（马原被排除、习思想仍选中）', subState === 'OK' && afterSub.mar === false && afterSub.xs === true, JSON.stringify(afterSub))

  const started = await clickButton('开始练习', 'startsWith')
  await sleep(900)
  const pracTxt = await bodyText()
  check('练习页渲染出 2027 年题目', started === 'OK' && /2027 年/.test(pracTxt), excerpt(pracTxt, 120))
  check('题目带政治分科标记', ['马原', '毛中特', '习思想', '史纲', '思修法纪', '时政'].some((s) => pracTxt.includes(s)), '')
  check('练习页无运行时报错', runtimeErrors().length === 0, runtimeErrors().join(' | '))

  // 背诵卡片：政治的公式表应显示成「必背条款」
  await goto('/learn')
  const groupTxt = await evaluate(
    `[...document.querySelectorAll('.learn-group')].map(x => (x.innerText||'').trim().replace(/\\s+/g,' ')).join(' | ')`,
  )
  check(
    '政治分组带出练习数（时政 1 个考点 · 6 题 = 4 单选 + 2 分析题）',
    String(groupTxt).includes('时政 1 个考点 · 6 题'),
    String(groupTxt).slice(-160),
  )
  const openClause = await evaluate(`(() => {
    const c = [...document.querySelectorAll('.lesson-card')].find(x => x.innerText.includes('唯物论与辩证法'))
    if (!c) return 'NOT_FOUND'
    c.click(); return 'OK'
  })()`)
  await sleep(900)
  const det = await bodyText()
  const rows = await evaluate(`document.querySelectorAll('.q-table tbody tr').length`)
  check('政治背诵卡片可打开', openClause === 'OK' && (await evaluate('location.hash')).includes('/learn/lsn-zz-my-1'), openClause)
  check('标签按学科切换：显示「必背条款」而不是「必背公式」', det.includes('必背条款') && !det.includes('必背公式'), '')
  check('条款表 ≥ 12 行（马原唯物论＋辩证法 12 条）', rows >= 12, `rows=${rows}`)
  check('背诵卡片无运行时报错', runtimeErrors().length === 0, runtimeErrors().join(' | '))
}

{
  section('M4 · 按考点组题 /learn/compose（选考点 → 抽题 → 开局）')
  await goto('/learn/compose')
  const cTxt = await bodyText()
  check('组题页打开（标题 + 说明）', cTxt.includes('按考点组题') && cTxt.includes('勾选考点自由组卷'))
  const rows = await evaluate(`document.querySelectorAll('.compose-row').length`)
  check('考点行渲染齐全（≥ 20）', rows >= 20, `rows=${rows}`)

  // 切到「全部题」范围，保证计数与作答历史无关：全选高等数学组 = 14 考点 × 5 题 = 70
  //（高数部分考点带了额外练习题，实际为 73；M 段作答过 1 道泰勒题，答对会归档 → 72~73）
  const scopeAll = await evaluate(`(() => {
    const b = [...document.querySelectorAll('.compose-opts .pf-chip')].find(x => (x.innerText || '').trim() === '全部题')
    if (!b) return 'NOT_FOUND'
    b.click(); return 'OK'
  })()`)
  const pickGroup = await evaluate(`(() => {
    const b = [...document.querySelectorAll('.compose-mini')].find(x => (x.innerText || '').includes('全选本组'))
    if (!b) return 'NOT_FOUND'
    b.click(); return 'OK'
  })()`)
  await sleep(150)
  const bar1 = await evaluate(`document.querySelector('.compose-bar')?.innerText || ''`)
  // M 段作答过 1 道泰勒题：答对会被归档（70→69），答错保留（70）
  check(
    '全选高等数学组（全部题范围）后底栏 = 已选 14 考点 · 72~73 题',
    scopeAll === 'OK' && pickGroup === 'OK' && /已选 14 个考点 · 组出 (72|73) 道题/.test(bar1.replace(/\s+/g, ' ')),
    bar1.replace(/\s+/g, ' ').slice(0, 120),
  )

  // 每考点限 3 题 → 42
  const per3 = await evaluate(`(() => {
    const b = [...document.querySelectorAll('.compose-opts .pf-chip')].find(x => (x.innerText || '').trim() === '每考点 3 题')
    if (!b) return 'NOT_FOUND'
    b.click(); return 'OK'
  })()`)
  await sleep(150)
  const bar2 = await evaluate(`document.querySelector('.compose-bar')?.innerText || ''`)
  check('每考点限 3 题后底栏 = 42 题', per3 === 'OK' && bar2.includes('组出 42 道题'), bar2.replace(/\s+/g, ' ').slice(0, 120))

  // 范围切换生效（全新小节只验证 UI 联动，不断言具体数字 —— 作答历史因人而异）
  const scopeWrong = await evaluate(`(() => {
    const b = [...document.querySelectorAll('.compose-opts .pf-chip')].find(x => (x.innerText || '').includes('只做错题'))
    if (!b) return 'NOT_FOUND'
    b.click(); return 'OK'
  })()`)
  await sleep(150)
  const bar3 = await evaluate(`document.querySelector('.compose-bar')?.innerText || ''`)
  check('切到「只做错题」范围生效', scopeWrong === 'OK' && bar3.includes('只做错题'), bar3.replace(/\s+/g, ' ').slice(0, 120))

  // 恢复范围并开局 → 真实练习页
  await evaluate(`(() => { const b = [...document.querySelectorAll('.compose-opts .pf-chip')].find(x => (x.innerText || '').trim() === '全部题'); if (b) b.click(); return 'OK' })()`)
  await sleep(150)
  const go = await clickButton('开始练习', 'startsWith')
  await sleep(900)
  const prac = await bodyText()
  check('组题开局进入练习页', go === 'OK' && prac.includes('42'), excerpt(prac, 120))
  check('组题练习页无运行时报错', runtimeErrors().length === 0, runtimeErrors().join(' | '))
}

lines.push('', `RESULT: ${pass} pass / ${fail} fail`)
writeFileSync(REPORT, lines.join('\n'), 'utf8')
// 只在控制台打一行 ASCII 摘要：中文经 PowerShell 管道会变乱码，明细一律看报告文件
console.log(`SMOKE: ${pass} pass / ${fail} fail -> ${REPORT}`)
ws.close()
process.exit(fail === 0 ? 0 : 1)
