import type { Lesson } from './shared'
import { q } from './shared'

// ============================================================
// 高等数学 · 级数深化系列
//
// 既有三张卡的分工：
//   lsn-stest（calculus4.ts）  判别法速查总卡，2 道例题、5 道练习
//   lsn-series（calculus1.ts） 幂级数求和函数，先导后积 / 先积后导，2 道例题
//   lsn-fourier（calculus4.ts）傅里叶级数，低频了解
// 数一在级数上真正拉开差距、而上述卡没展开的三块：
//   ① 收敛半径与收敛域：阿贝尔定理、缺项级数、换元型、端点单独判
//   ② 正项级数判别进阶：比较法极限形式、积分判别法、拉阿比、绝对收敛性质
//   ③ 函数间接展开成幂级数 + 反过来用和函数求数项级数的和
//
// 本文件按「先定收敛域 → 再判敛散 → 最后求和」补三张。练习题全部原创变式。
// 注意：与 lsn-series 的分工是「怎么把系数里的 n 消掉」归它，
//       「怎么把 f 展开成幂级数 / 怎么求数项级数的和」归本文件。
// ============================================================

const LSN_RADIUS = 'lsn-series-radius'
const LSN_ADV = 'lsn-series-adv'
const LSN_EXPAND = 'lsn-series-expand'

export const CALCULUS7_LESSONS: Lesson[] = [
  // ----------------------------------------------------------
  // 一、收敛半径与收敛域
  // ----------------------------------------------------------
  {
    id: LSN_RADIUS,
    title: '收敛半径与收敛域',
    paper: '数学一',
    subject: '高等数学',
    level: '高频选择填空',
    goal: '标准型、缺项型、换元型三类都能定出 R，端点单独判不靠猜',
    intro: [
      '幂级数标准型是 $\\sum\\limits_{n=0}^{\\infty}a_n(x-x_0)^n$。先有<b>阿贝尔定理</b>：若在 $x_1\\ne x_0$ 处收敛，则在 $|x-x_0|<|x_1-x_0|$ 内绝对收敛；若在 $x_2$ 处发散，则在 $|x-x_0|>|x_2-x_0|$ 内发散。由此存在唯一的收敛半径 $R$。',
      '标准型求 $R$ 只对<b>系数</b>动手：比值法 $\\lim\\left|\\dfrac{a_{n+1}}{a_n}\\right|=\\rho$ 或根值法 $\\lim\\sqrt[n]{|a_n|}=\\rho$，则 $R=\\dfrac1\\rho$。约定 $\\rho=0$ 时 $R=+\\infty$，$\\rho=+\\infty$ 时 $R=0$（只在中心点收敛）。',
      '<b>缺项级数</b>（只含偶次幂 $\\sum a_nx^{2n}$、或 $\\sum a_nx^{2n+1}$）不能对 $a_n$ 用比值/根值法求 $R$ —— 那样算出的是 $x^2$ 的半径。正确做法是对<b>整个通项</b> $u_n(x)$ 用根值或比值，解出关于 $|x|$ 的不等式。',
      '<b>换元型</b>如 $\\sum a_n(2x-1)^n$：令 $t=2x-1$ 先求 $t$ 的半径 $R_t$，再由 $|2x-1|<R_t$ 解出 $x$ 的区间，中心是使 $2x-1=0$ 的点，半径是 $R_t/2$。',
      '最后一步永远不能省：<b>把 $x=x_0\\pm R$ 代回原级数，单独判端点</b>（$p$ 级数、莱布尼茨、通项是否趋于 0）。收敛域 = 收敛区间 $(x_0-R,x_0+R)$ 加上收敛的端点，和函数在端点的值不能代替这个判断。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>工具</th><th>结论</th></tr>',
      '<tr><td>阿贝尔定理</td><td>$x_1$ 收敛 $\\Rightarrow$ $|x-x_0|<|x_1-x_0|$ 内绝对收敛</td></tr>',
      '<tr><td>比值 / 根值</td><td>$\\lim\\left|\\frac{a_{n+1}}{a_n}\\right|=\\rho$ 或 $\\lim\\sqrt[n]{|a_n|}=\\rho$，$R=1/\\rho$</td></tr>',
      '<tr><td>缺项型</td><td>对 $u_n(x)$ 用 $\\lim\\sqrt[n]{|u_n(x)|}<1$，解 $|x|$</td></tr>',
      '<tr><td>换元型</td><td>$t=g(x)$，$|t|<R_t$ 反解 $x$；$R_x=R_t/|g\'|$</td></tr>',
      '<tr><td>端点</td><td>代入原级数，按 $p$ 级数 / 莱布尼茨 / 通项判</td></tr>',
      '<tr><td>收敛域</td><td>$(x_0-R,\\ x_0+R)$ 并上收敛的端点</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '<b>缺项级数最常错</b>：如 $\\sum\\dfrac{x^{2n}}{3^n}$，对系数 $a_n=3^{-n}$ 得 $\\rho=\\dfrac13$、误答 $R=3$；实际对通项取根值得 $\\dfrac{x^2}{3}<1$，故 $R=\\sqrt3$。其次是把收敛域直接写成收敛区间（漏判端点），以及拿和函数在端点的值去判原级数敛散（和函数只在收敛域内有意义）。$R=0$ 表示只在 $x=x_0$ 收敛，$R=+\\infty$ 表示收敛域为全体实数。',
    examples: [
      {
        title: '例 1（基础：标准型 + 端点分层）',
        stem: '求 $\\displaystyle\\sum_{n=1}^{\\infty}\\frac{(x-1)^n}{n\\,2^n}$ 的收敛半径与收敛域。',
        steps: [
          '系数 $a_n=\\dfrac{1}{n2^n}$，$\\rho=\\lim\\left|\\dfrac{a_{n+1}}{a_n}\\right|=\\lim\\dfrac{n2^n}{(n+1)2^{n+1}}=\\dfrac12$，故 $R=2$，中心 $x_0=1$，收敛区间 $(-1,3)$。',
          '右端点 $x=3$：级数成为 $\\sum\\dfrac{1}{n}$，调和级数，发散。',
          '左端点 $x=-1$：级数成为 $\\sum\\dfrac{(-1)^n}{n}$，由莱布尼茨判别法收敛。',
          '合并得收敛域 $[-1,3)$。',
        ],
        result: '$R=2$，收敛域 $[-1,3)$。',
        note: '端点判据只看把端点代进去后得到的<b>数项级数</b>，与本卡之外的求和函数无关。',
      },
      {
        title: '例 2（陷阱：缺项级数不能对系数用比值法）',
        stem: '求 $\\displaystyle\\sum_{n=0}^{\\infty}\\frac{x^{2n}}{3^n}$ 的收敛半径与收敛域。',
        wrong:
          '把 $a_n=\\dfrac{1}{3^n}$ 当系数算 $\\rho=\\dfrac13$，答 $R=3$。这是把 $x^2$ 的收敛半径当成了 $x$ 的。',
        steps: [
          '对<b>整个通项</b>用根值法：$\\lim\\sqrt[n]{\\left|\\frac{x^{2n}}{3^n}\\right|}=\\dfrac{x^2}{3}$，要求 $\\dfrac{x^2}{3}<1$，即 $|x|<\\sqrt3$，故 $R=\\sqrt3$。',
          '等价看法：令 $t=\\dfrac{x^2}{3}$，级数是 $\\sum t^n$，几何级数收敛当且仅当 $|t|<1$。',
          '端点 $x=\\pm\\sqrt3$ 时通项恒为 $1$，不趋于 $0$，发散，两端点都不取。',
        ],
        result: '$R=\\sqrt3$，收敛域 $(-\\sqrt3,\\sqrt3)$。',
        note: '缺项级数用「换元成几何级数」或「对通项取根值」最稳妥；系数比值法只适用于标准型 $\\sum a_n(x-x_0)^n$。',
      },
      {
        title: '例 3（换元型：半径要除以系数）',
        stem: '求 $\\displaystyle\\sum_{n=1}^{\\infty}\\frac{(2x+1)^n}{n^2}$ 的收敛域。',
        steps: [
          '令 $t=2x+1$，对 $\\sum\\dfrac{t^n}{n^2}$ 有 $\\rho=\\lim\\dfrac{n^2}{(n+1)^2}=1$，故 $R_t=1$。',
          '由 $|2x+1|<1$ 解得 $-1<x<0$；中心为 $2x+1=0$ 即 $x_0=-\\dfrac12$，半径 $R_x=\\dfrac{R_t}{2}=\\dfrac12$。',
          '$2x+1=1$（$x=0$）时 $\\sum\\dfrac{1}{n^2}$ 收敛；$2x+1=-1$（$x=-1$）时 $\\sum\\dfrac{(-1)^n}{n^2}$ 绝对收敛。',
        ],
        result: '收敛域 $[-1,0]$，中心 $-\\dfrac12$，半径 $\\dfrac12$。',
        note: '换元型两个端点由 $g(x)=\\pm R_t$ 两个方程给出，别只解 $g(x)=R_t$ 就收工。',
      },
    ],
    practice: [
      {
        id: `${LSN_RADIUS}-p1`,
        ...q(LSN_RADIUS, 1),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '幂级数 $\\displaystyle\\sum_{n=1}^{\\infty}\\frac{(x-2)^n}{n}$ 的收敛域是（　）',
        options: { A: '$[1,3)$', B: '$(1,3)$', C: '$(1,3]$', D: '$[1,3]$' },
        answer: 'A',
        explanation:
          '$R=1$，区间 $(1,3)$。$x=3$ 得调和级数发散；$x=1$ 得 $\\sum\\frac{(-1)^n}{n}$，莱布尼茨判别法收敛。故 $[1,3)$。',
        score: 5,
      },
      {
        id: `${LSN_RADIUS}-p2`,
        ...q(LSN_RADIUS, 2),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '幂级数 $\\displaystyle\\sum_{n=0}^{\\infty}\\frac{x^{2n}}{4^n}$ 的收敛半径为（　）',
        options: { A: '$1$', B: '$2$', C: '$4$', D: '$\\dfrac12$' },
        answer: 'B',
        explanation:
          '缺项型对通项取根值：$\\lim\\sqrt[n]{\\frac{x^{2n}}{4^n}}=\\frac{x^2}{4}<1\\Rightarrow |x|<2$，故 $R=2$。若对系数取根值会误得 $4$。',
        score: 5,
      },
      {
        id: `${LSN_RADIUS}-p3`,
        ...q(LSN_RADIUS, 3),
        paper: '数学一',
        subject: '高等数学',
        type: 'blank',
        stem: '幂级数 $\\displaystyle\\sum_{n=1}^{\\infty}\\frac{(2x-1)^n}{n}$ 关于 $x$ 的收敛半径 $R=\\underline{\\quad}$',
        blanks: [{ answer: '1/2', accept: ['0.5', '0.50'] }],
        explanation:
          '令 $t=2x-1$，$R_t=1$；由 $|2x-1|<1$ 得 $0<x<1$，中心 $x=\\frac12$，半径 $\\frac12$。',
        score: 5,
      },
      {
        id: `${LSN_RADIUS}-p4`,
        ...q(LSN_RADIUS, 4),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '由阿贝尔定理，若幂级数 $\\sum a_n(x-x_0)^n$ 在 $x_1\\ne x_0$ 处收敛，则（　）',
        options: {
          A: '在 $|x-x_0|<|x_1-x_0|$ 内绝对收敛',
          B: '在 $|x-x_0|>|x_1-x_0|$ 内绝对收敛',
          C: '在 $x_0$ 处一定发散',
          D: '收敛半径恰为 $|x_1-x_0|$',
        },
        answer: 'A',
        explanation:
          '阿贝尔定理给出的是「向中心方向绝对收敛」；$R$ 可以大于 $|x_1-x_0|$，故 D 错。',
        score: 5,
      },
      {
        id: `${LSN_RADIUS}-p5`,
        ...q(LSN_RADIUS, 5),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '幂级数 $\\displaystyle\\sum_{n=0}^{\\infty}\\frac{x^n}{n!}$ 的收敛域是（　）',
        options: { A: '$(-\\infty,+\\infty)$', B: '$(-1,1)$', C: '$\\{0\\}$', D: '$[0,+\\infty)$' },
        answer: 'A',
        explanation:
          '$\\rho=\\lim\\frac{1/(n+1)!}{1/n!}=\\lim\\frac{1}{n+1}=0$，故 $R=+\\infty$，处处收敛（和函数为 $e^x$）。',
        score: 5,
      },
    ],
  },

  // ----------------------------------------------------------
  // 二、正项级数判别进阶与绝对收敛性质
  // ----------------------------------------------------------
  {
    id: LSN_ADV,
    title: '正项级数判别进阶与绝对收敛性质',
    paper: '数学一',
    subject: '高等数学',
    level: '高频选择填空',
    goal: '会用极限形式比较、积分判别法补 ρ=1 的位，能辨析绝对收敛的重排性质',
    intro: [
      '<b>比较法的极限形式</b>是实战主力：取 $v_n=\\dfrac{1}{n^p}$（或几何级数），算 $l=\\lim\\dfrac{u_n}{v_n}$。$0<l<+\\infty$ 时两级数同敛散；$l=0$ 且 $\\sum v_n$ 收敛 $\\Rightarrow\\sum u_n$ 收敛；$l=+\\infty$ 且 $\\sum v_n$ 发散 $\\Rightarrow\\sum u_n$ 发散。选 $p$ 靠等价无穷小与阶估计。',
      '阶的直觉要能脱口而出：$\\ln n\\ll n^{\\varepsilon}\\ll a^n\\ll n!\\ll n^n$（$\\varepsilon>0$，$a>1$）。所以 $\\dfrac{\\ln n}{n^2}$ 与 $\\dfrac{1}{n^{3/2}}$ 比是收敛的，而 $\\dfrac{1}{n\\ln n}$ 虽然比 $\\dfrac1n$ 小，仍然发散。',
      '比值/根值法在 $\\rho=1$ 时<b>完全失效</b>，此时补位的两件工具：<b>积分判别法</b>（$u_n=f(n)$，$f$ 正连续递减，$\\sum u_n$ 与 $\\int_1^{+\\infty}f(x)\\mathrm{d}x$ 同敛散）与<b>拉阿比判别法</b>（$\\lim n\\left(\\frac{u_n}{u_{n+1}}-1\\right)=p$，$p>1$ 收敛、$p\\lt1$ 发散）。',
      '绝对收敛的分量比"收敛"重得多：<b>绝对收敛级数可任意重排而和不变</b>（条件收敛由黎曼定理可重排成任意指定值甚至发散）；两个绝对收敛级数的柯西乘积收敛到和的乘积；绝对收敛必然收敛，反之不成立。',
      '必背反例四则：$\\sum\\dfrac{(-1)^n}{\\sqrt n}$ 条件收敛；$\\sum\\dfrac{1}{n\\ln n}$ 发散（$\\rho=1$）；$\\sum\\dfrac{\\ln n}{n^2}$ 收敛；$\\sum\\dfrac{1}{n^{1+1/n}}$ 发散（与 $\\dfrac1n$ 等价）。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>工具</th><th>结论</th></tr>',
      '<tr><td>比较法极限形式</td><td>$0<l<+\\infty$ 同敛散；$l=0$ 且 $\\sum v_n$ 收敛 $\\Rightarrow$ 收敛</td></tr>',
      '<tr><td>积分判别法</td><td>$\\sum f(n)$ 与 $\\int_1^{+\\infty}f(x)\\mathrm{d}x$ 同敛散（$f$ 正连续递减）</td></tr>',
      '<tr><td>拉阿比</td><td>$\\lim n\\left(\\frac{u_n}{u_{n+1}}-1\\right)>1$ 收敛，$\\lt1$ 发散</td></tr>',
      '<tr><td>阶的比较链</td><td>$\\ln n\\ll n^{\\varepsilon}\\ll a^n\\ll n!\\ll n^n$</td></tr>',
      '<tr><td>绝对收敛性质</td><td>可任意重排且和不变；$\\Rightarrow$ 收敛</td></tr>',
      '<tr><td>必要条件</td><td>$u_n\\to0$ 只是收敛的必要条件，不能用来判收敛</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '<b>拿 $u_n\\to0$ 当收敛判据</b>是第一名错误（调和级数就是反例）。其次是极限形式比较把 $l=0$ 与 $l=+\\infty$ 的方向记反：$l=0$ 说明 $u_n$ 更小，「大级数收敛 ⇒ 小级数收敛」；$l=+\\infty$ 说明 $u_n$ 更大，「小级数发散 ⇒ 大级数发散」。再就是莱布尼茨只给收敛、不给绝对收敛，条件收敛的级数不能随便重排或加括号。',
    examples: [
      {
        title: '例 1（基础：选 p 靠阶估计）',
        stem: '判断 $\\displaystyle\\sum_{n=1}^{\\infty}\\frac{n+1}{n^3+2n+1}$ 的敛散性。',
        steps: [
          '通项 $\\sim\\dfrac{n}{n^3}=\\dfrac{1}{n^2}$，取 $v_n=\\dfrac{1}{n^2}$。',
          '$l=\\lim\\frac{u_n}{v_n}=\\lim\\frac{(n+1)n^2}{n^3+2n+1}=1$，属于 $0<l<+\\infty$。',
          '$\\sum\\dfrac{1}{n^2}$ 是 $p=2>1$ 的 $p$ 级数，收敛，故原级数收敛。',
        ],
        result: '收敛。',
        note: '选 $p$ 的口诀：分子分母只留最高阶，比值算出来的 $p$ 就是比较级数的阶。',
      },
      {
        title: '例 2（ρ=1 失效时用积分判别法）',
        stem: '判断 $\\displaystyle\\sum_{n=2}^{\\infty}\\frac{1}{n\\ln n}$ 的敛散性。',
        wrong:
          '用比值法得 $\\rho=1$，于是写「无法判断」就停；或看它比 $\\frac1n$ 小就断定收敛。比 $\\frac1n$ 小不能保证收敛。',
        steps: [
          '取 $f(x)=\\dfrac{1}{x\\ln x}$，在 $[2,+\\infty)$ 上正、连续、递减，满足积分判别法条件。',
          '$\\displaystyle\\int_2^{+\\infty}\\frac{\\mathrm{d}x}{x\\ln x}=\\ln\\ln x\\Big|_2^{+\\infty}=+\\infty$，广义积分发散。',
          '由积分判别法，原级数发散。',
        ],
        result: '发散。',
        note: '同一族结论：$\\sum\\dfrac{1}{n(\\ln n)^p}$ 在 $p>1$ 时收敛、$p\\le1$ 时发散，与 $p$ 级数平行。',
      },
      {
        title: '例 3（含参分层：绝对收敛 / 条件收敛 / 发散）',
        stem: '讨论 $\\displaystyle\\sum_{n=1}^{\\infty}\\frac{(-1)^{n-1}}{n^{p}}\\ (p>0)$ 的敛散性。',
        wrong:
          '一见交错符号就用莱布尼茨，答「总是收敛」；或把 $p>1$ 的情形也答成条件收敛。莱布尼茨只判 $\\sum u_n$ 本身，绝对收敛要看 $\\sum|u_n|$。',
        steps: [
          '先看绝对值级数 $\\sum\\dfrac{1}{n^p}$：$p>1$ 时收敛，故原级数<b>绝对收敛</b>。',
          '$0<p\\le1$ 时绝对值级数发散；而 $u_n=\\dfrac{1}{n^p}$ 单调递减且趋于 $0$，莱布尼茨判别法给原级数收敛，故为<b>条件收敛</b>。',
          '若把参数放宽到 $p\\le0$，通项不趋于 $0$，级数发散。',
          '补充性质：$p>1$ 时和可以任意重排不变；$0<p\\le1$ 时重排可改变和（黎曼定理），且 $\\sum u_n^2=\\sum\\frac{1}{n^{2p}}$ 在 $p\\le\\frac12$ 时发散。',
        ],
        result: '$p>1$ 绝对收敛；$0<p\\le1$ 条件收敛；$p\\le0$ 发散。',
        note: '分层顺序固定：先 $\\sum|u_n|$（正项判别法），再 $\\sum u_n$（莱布尼茨 / 必要条件），两步结论组合出三种结果。',
      },
    ],
    practice: [
      {
        id: `${LSN_ADV}-p1`,
        ...q(LSN_ADV, 1),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '级数 $\\displaystyle\\sum_{n=2}^{\\infty}\\frac{1}{n\\ln n}$ 的敛散性为（　）',
        options: { A: '发散', B: '收敛', C: '条件收敛', D: '无法判定' },
        answer: 'A',
        explanation:
          '比值法 $\\rho=1$ 失效。用积分判别法：$\\int_2^{+\\infty}\\frac{dx}{x\\ln x}=\\ln\\ln x\\big|_2^{+\\infty}=+\\infty$，故发散。',
        score: 5,
      },
      {
        id: `${LSN_ADV}-p2`,
        ...q(LSN_ADV, 2),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '下列级数中收敛的是（　）',
        options: {
          A: '$\\displaystyle\\sum_{n=2}^{\\infty}\\frac{\\ln n}{n^2}$',
          B: '$\\displaystyle\\sum_{n=2}^{\\infty}\\frac{1}{n\\ln n}$',
          C: '$\\displaystyle\\sum_{n=1}^{\\infty}\\frac{1}{n^{1+1/n}}$',
          D: '$\\displaystyle\\sum_{n=1}^{\\infty}\\frac{1}{\\sqrt n}$',
        },
        answer: 'A',
        explanation:
          'A 与 $\\frac{1}{n^{3/2}}$ 比较，$\\lim\\frac{\\ln n/n^2}{1/n^{3/2}}=\\lim\\frac{\\ln n}{\\sqrt n}=0$，由 $p=\\frac32>1$ 收敛。B 由积分判别法发散；C 与 $\\frac1n$ 等价发散；D 为 $p=\\frac12$ 发散。',
        score: 5,
      },
      {
        id: `${LSN_ADV}-p3`,
        ...q(LSN_ADV, 3),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '设正项级数 $\\sum u_n,\\sum v_n$ 满足 $\\lim\\limits_{n\\to\\infty}\\dfrac{u_n}{v_n}=0$，且 $\\sum v_n$ 收敛，则（　）',
        options: {
          A: '$\\sum u_n$ 收敛',
          B: '$\\sum u_n$ 发散',
          C: '$\\sum u_n$ 与 $\\sum v_n$ 同敛散',
          D: '$\\sum u_n$ 条件收敛',
        },
        answer: 'A',
        explanation:
          '$l=0$ 表示从某项起 $u_n<v_n$，由比较判别法，大的收敛则小的收敛。正项级数无「条件收敛」一说，D 错。',
        score: 5,
      },
      {
        id: `${LSN_ADV}-p4`,
        ...q(LSN_ADV, 4),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '关于绝对收敛与条件收敛，正确的是（　）',
        options: {
          A: '绝对收敛级数任意重排后和不变',
          B: '条件收敛级数任意重排后和不变',
          C: '收敛级数一定绝对收敛',
          D: '若 $\\sum u_n$ 收敛则 $\\sum u_n^2$ 必收敛',
        },
        answer: 'A',
        explanation:
          'B 错（黎曼定理：条件收敛可重排成任意值）；C 错（交错调和级数）；D 错（取 $u_n=\\frac{(-1)^n}{\\sqrt n}$，$\\sum u_n^2=\\sum\\frac1n$ 发散）。',
        score: 5,
      },
      {
        id: `${LSN_ADV}-p5`,
        ...q(LSN_ADV, 5),
        paper: '数学一',
        subject: '高等数学',
        type: 'blank',
        stem: '用比较法极限形式判 $\\displaystyle\\sum_{n=1}^{\\infty}\\frac{n}{n^3+1}$，取 $v_n=\\dfrac{1}{n^2}$，则 $\\lim\\limits_{n\\to\\infty}\\dfrac{u_n}{v_n}=\\underline{\\quad}$',
        blanks: [{ answer: '1', accept: ['1.0'] }],
        explanation:
          '$\\lim\\frac{n}{n^3+1}\\cdot n^2=\\lim\\frac{n^3}{n^3+1}=1$，属 $0<l<+\\infty$，与 $p=2$ 的 $p$ 级数同敛散，故收敛。',
        score: 5,
      },
    ],
  },

  // ----------------------------------------------------------
  // 三、函数展开成幂级数与数项级数求和
  // ----------------------------------------------------------
  {
    id: LSN_EXPAND,
    title: '函数展开成幂级数与数项级数求和',
    paper: '数学一',
    subject: '高等数学',
    level: '高频大题',
    goal: '用间接法把函数展开并写对成立区间，会构造幂级数求数项级数的和',
    intro: [
      '<b>间接展开法</b>是唯一要练的路子：记住五个基本展开式，靠<b>换元、四则、部分分式、逐项求导、逐项积分</b>把目标凑出来，不必去算麦克劳林系数（除非题目明确要求）。',
      '五个基本式：$e^x=\\sum\\dfrac{x^n}{n!}$（$\\mathbb R$）、$\\sin x=\\sum\\dfrac{(-1)^nx^{2n+1}}{(2n+1)!}$、$\\cos x=\\sum\\dfrac{(-1)^nx^{2n}}{(2n)!}$、$\\dfrac{1}{1-x}=\\sum x^n$（$|x|<1$）、$\\ln(1+x)=\\sum\\dfrac{(-1)^{n-1}x^n}{n}$（$-1<x\\le1$）。',
      '展开必须写<b>成立区间</b>：逐项求导/积分不改变收敛半径，但端点收敛性会变 —— 积分常让端点多收一个（$\\frac{1}{1+x}=\\sum(-1)^nx^n$ 在 $x=1$ 发散，积分得 $\\ln(1+x)$ 在 $x=1$ 收敛），端点由阿贝尔第二定理（和函数在收敛端点连续）保证。',
      '常用手法：有理分式先<b>部分分式分解</b>再各凑 $\\frac{1}{1-t}$；$\\ln$ 与 $\\arctan$ 先展开导函数再逐项积分；$\\frac{1}{a+bx}$ 提常数化为 $\\frac{1}{1-t}$；乘积展开用柯西乘积取前几项。',
      '反过来，<b>数项级数求和</b>两条路：构造幂级数求和函数再代特殊点（$\\sum\\frac{n}{2^n}$ → 取 $S(x)=\\sum nx^n$ 在 $x=\\frac12$ 的值），或用已知展开式代值（$\\arctan$ 展开取 $x=1$ 得 $\\frac\\pi4$）、裂项与错位相减。代值点必须落在收敛域内。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>函数</th><th>幂级数展开</th><th>成立区间</th></tr>',
      '<tr><td>$e^x$</td><td>$\\sum\\limits_{n=0}^{\\infty}\\frac{x^n}{n!}$</td><td>$(-\\infty,+\\infty)$</td></tr>',
      '<tr><td>$\\sin x$</td><td>$\\sum\\limits_{n=0}^{\\infty}\\frac{(-1)^nx^{2n+1}}{(2n+1)!}$</td><td>$(-\\infty,+\\infty)$</td></tr>',
      '<tr><td>$\\cos x$</td><td>$\\sum\\limits_{n=0}^{\\infty}\\frac{(-1)^nx^{2n}}{(2n)!}$</td><td>$(-\\infty,+\\infty)$</td></tr>',
      '<tr><td>$\\frac{1}{1-x}$</td><td>$\\sum\\limits_{n=0}^{\\infty}x^n$</td><td>$(-1,1)$</td></tr>',
      '<tr><td>$\\ln(1+x)$</td><td>$\\sum\\limits_{n=1}^{\\infty}\\frac{(-1)^{n-1}x^n}{n}$</td><td>$(-1,1]$</td></tr>',
      '<tr><td>$(1+x)^{\\alpha}$</td><td>$1+\\sum\\limits_{n=1}^{\\infty}\\frac{\\alpha(\\alpha-1)\\cdots(\\alpha-n+1)}{n!}x^n$</td><td>$|x|<1$（端点依 $\\alpha$）</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '<b>展开不写成立区间</b>是白丢分；把 $\\ln(1+x)$ 的区间写成 $(-1,1)$ 漏掉 $x=1$；逐项求导后照抄原端点（求导常让端点丢掉）；代值点落在收敛域外（如把 $x=1$ 代进 $\\sum nx^{n-1}$）；$\\frac{1}{1+x^2}$ 展开时把幂次写成 $n$ 而不是 $2n$；部分分式后两项收敛区间不取交集。',
    examples: [
      {
        title: '例 1（基础：部分分式 + 取交集）',
        stem: '把 $f(x)=\\dfrac{1}{x^2-3x+2}$ 展开成 $x$ 的幂级数，并写出收敛域。',
        steps: [
          '部分分式：$\\dfrac{1}{(x-1)(x-2)}=\\dfrac{1}{1-x}-\\dfrac{1}{2-x}$。',
          '$\\dfrac{1}{1-x}=\\sum\\limits_{n=0}^{\\infty}x^n$，成立 $|x|<1$。',
          '$\\dfrac{1}{2-x}=\\dfrac12\\cdot\\dfrac{1}{1-x/2}=\\sum\\limits_{n=0}^{\\infty}\\dfrac{x^n}{2^{n+1}}$，成立 $|x|<2$。',
          '相减并取交集：$f(x)=\\sum\\limits_{n=0}^{\\infty}\\left(1-\\dfrac{1}{2^{n+1}}\\right)x^n$，收敛域 $|x|<1$。',
        ],
        result: '$f(x)=\\sum\\limits_{n=0}^{\\infty}\\left(1-\\dfrac{1}{2^{n+1}}\\right)x^n$，$|x|<1$。',
        note: '验算常数项：$f(0)=\\frac12$，展开式 $n=0$ 项为 $1-\\frac12=\\frac12$，一致。收敛域取各分项收敛域的<b>交集</b>。',
      },
      {
        title: '例 2（逐项积分 + 端点由阿贝尔定理补上）',
        stem: '把 $\\arctan x$ 展开成 $x$ 的幂级数，并求 $\\displaystyle\\sum_{n=0}^{\\infty}\\frac{(-1)^n}{2n+1}$。',
        wrong:
          '只写 $|x|<1$ 就停，于是 $x=1$ 代值被认为是「收敛域外不能用」；或把导函数展开写成 $\\sum(-1)^nx^n$（漏了幂次 $2n$）。',
        steps: [
          '$(\\arctan x)\'=\\dfrac{1}{1+x^2}=\\sum\\limits_{n=0}^{\\infty}(-1)^nx^{2n}$，$|x|<1$。',
          '从 $0$ 到 $x$ 逐项积分：$\\arctan x=\\sum\\limits_{n=0}^{\\infty}\\dfrac{(-1)^nx^{2n+1}}{2n+1}$，$|x|<1$。',
          '端点：$x=\\pm1$ 时级数为交错级数且 $\\frac{1}{2n+1}\\to0$，由莱布尼茨收敛；和函数在收敛端点连续（阿贝尔第二定理），故展开在 $[-1,1]$ 上成立。',
          '取 $x=1$：$\\arctan 1=\\dfrac\\pi4=\\sum\\limits_{n=0}^{\\infty}\\dfrac{(-1)^n}{2n+1}$。',
        ],
        result: '$\\arctan x=\\sum\\limits_{n=0}^{\\infty}\\dfrac{(-1)^nx^{2n+1}}{2n+1}\\ (|x|\\le1)$，且 $1-\\dfrac13+\\dfrac15-\\cdots=\\dfrac\\pi4$。',
        note: '「先展开导函数 → 逐项积分 → 端点单独验」是 $\\ln$ 与 $\\arctan$ 类函数的固定套路。',
      },
      {
        title: '例 3（数项级数求和：构造和函数）',
        stem: '求 $\\displaystyle\\sum_{n=1}^{\\infty}\\frac{n}{2^n}$。',
        wrong:
          '用比值法判出收敛就交卷（题目要的是和）；或把 $S(x)=\\sum nx^n$ 写成 $\\frac{1}{(1-x)^2}$，漏乘最前面的 $x$，代 $x=\\frac12$ 得 $4$。',
        steps: [
          '构造 $S(x)=\\sum\\limits_{n=1}^{\\infty}nx^n=x\\sum\\limits_{n=1}^{\\infty}nx^{n-1}=\\dfrac{x}{(1-x)^2}$，$|x|<1$。',
          '$x=\\dfrac12$ 在收敛域内，故 $\\sum\\dfrac{n}{2^n}=S\\left(\\dfrac12\\right)=\\dfrac{1/2}{(1/2)^2}=2$。',
          '另一种写法（错位相减）：记 $T=\\frac12+\\frac24+\\frac38+\\cdots$，则 $\\frac{T}{2}=\\frac14+\\frac28+\\cdots$，相减得 $\\frac{T}{2}=\\frac12+\\frac14+\\frac18+\\cdots=1$，故 $T=2$。',
        ],
        result: '$2$。',
        note: '凡是 $\\sum\\frac{\\text{多项式}(n)}{a^n}$，几乎都能化成 $\\sum n^kx^n$ 在 $x=\\frac1a$ 处的值；代值前先确认 $|x|<R$。',
      },
    ],
    practice: [
      {
        id: `${LSN_EXPAND}-p1`,
        ...q(LSN_EXPAND, 1),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '在 $|x|<1$ 内，$\\dfrac{1}{1+x^2}$ 的幂级数展开为（　）',
        options: {
          A: '$\\displaystyle\\sum_{n=0}^{\\infty}(-1)^nx^{2n}$',
          B: '$\\displaystyle\\sum_{n=0}^{\\infty}(-1)^nx^{n}$',
          C: '$\\displaystyle\\sum_{n=0}^{\\infty}x^{2n}$',
          D: '$\\displaystyle\\sum_{n=0}^{\\infty}(-1)^nx^{2n+1}$',
        },
        answer: 'A',
        explanation:
          '在 $\\frac{1}{1-t}=\\sum t^n$ 中取 $t=-x^2$，得 $\\sum(-1)^nx^{2n}$，幂次是 $2n$ 而非 $n$。',
        score: 5,
      },
      {
        id: `${LSN_EXPAND}-p2`,
        ...q(LSN_EXPAND, 2),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '$\\ln(1+x)$ 的麦克劳林展开式的收敛域是（　）',
        options: { A: '$(-1,1]$', B: '$(-1,1)$', C: '$[-1,1]$', D: '$[-1,1)$' },
        answer: 'A',
        explanation:
          '由 $\\frac{1}{1+x}=\\sum(-1)^nx^n$ 逐项积分得 $\\sum\\frac{(-1)^{n-1}x^n}{n}$，$R=1$；$x=1$ 为交错调和级数收敛，$x=-1$ 为调和级数发散，故 $(-1,1]$。',
        score: 5,
      },
      {
        id: `${LSN_EXPAND}-p3`,
        ...q(LSN_EXPAND, 3),
        paper: '数学一',
        subject: '高等数学',
        type: 'blank',
        stem: '$\\displaystyle\\sum_{n=1}^{\\infty}\\frac{n}{2^n}=\\underline{\\quad}$',
        blanks: [{ answer: '2', accept: ['2.0'] }],
        explanation:
          '取 $S(x)=\\sum nx^n=\\frac{x}{(1-x)^2}$，代 $x=\\frac12$ 得 $\\frac{1/2}{1/4}=2$；错位相减亦得 $2$。',
        score: 5,
      },
      {
        id: `${LSN_EXPAND}-p4`,
        ...q(LSN_EXPAND, 4),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '$\\displaystyle\\sum_{n=0}^{\\infty}\\frac{(-1)^n}{2n+1}=$（　）',
        options: { A: '$\\dfrac\\pi4$', B: '$\\dfrac\\pi2$', C: '$\\ln2$', D: '$1$' },
        answer: 'A',
        explanation:
          '在 $\\arctan x=\\sum\\frac{(-1)^nx^{2n+1}}{2n+1}$（$|x|\\le1$）中取 $x=1$，得 $\\arctan1=\\frac\\pi4$。$\\ln2$ 来自 $\\ln(1+x)$ 取 $x=1$，别混。',
        score: 5,
      },
      {
        id: `${LSN_EXPAND}-p5`,
        ...q(LSN_EXPAND, 5),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '$e^x$ 的麦克劳林展开中 $x^3$ 项的系数为（　）',
        options: { A: '$\\dfrac16$', B: '$\\dfrac13$', C: '$1$', D: '$\\dfrac12$' },
        answer: 'A',
        explanation: '$e^x=\\sum\\frac{x^n}{n!}$，$x^3$ 项系数为 $\\frac{1}{3!}=\\frac16$。',
        score: 5,
      },
    ],
  },
]
