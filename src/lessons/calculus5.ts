import type { Lesson } from './shared'
import { q } from './shared'

// ============================================================
// 高等数学 · 一元微分学系列
//
// 既有卡片覆盖了「极限（泰勒）」「性态与不等式」「中值定理」，
// 但一元微分学的入口 —— 可导性判定、求导与微分计算 —— 一直是空的。
// 这三张卡按「概念 → 计算 → 应用」排成一条线，与既有卡片互补：
//   lsn-deriv-def   可导性判定（定义凑极限 / 分段接缝 / 绝对值）
//   lsn-deriv-calc  求导与微分计算（复合 / 隐函数 / 参数方程 / 高阶）
//   lsn-deriv-app   闭区间最值与应用题建模
//
// 与既有卡片的分工写在每张卡的 intro 里，避免内容重叠。
// 练习题全部原创，只写同类型变式，不复制真题。
// ============================================================

const LSN_DDEF = 'lsn-deriv-def'
const LSN_DCALC = 'lsn-deriv-calc'
const LSN_DAPP = 'lsn-deriv-app'

export const CALCULUS5_LESSONS: Lesson[] = [
  // ----------------------------------------------------------
  // 一、导数定义与可导性判定
  // ----------------------------------------------------------
  {
    id: LSN_DDEF,
    title: '导数定义与可导性判定',
    paper: '数学一',
    subject: '高等数学',
    level: '高频选择填空',
    goal: '看到分段点、绝对值、抽象函数能立刻判断可导性，会用定义凑极限而不真求导',
    intro: [
      '一元函数在 $x_0$ 可导，定义只有一条：极限 $\\displaystyle\\lim_{\\Delta x\\to0}\\dfrac{f(x_0+\\Delta x)-f(x_0)}{\\Delta x}$ 存在。等价说法是<b>左导数与右导数都存在且相等</b> —— 判断分段函数接缝处能不能导，用的就是这个等价条件。',
      '选择题把它拆成三种问法：①给 $f\'(x_0)$，让你凑一个“长得不像导数定义”的极限；②分段函数在接缝处可导，反求参数；③绝对值、$|x|^\\alpha$、$x^k\\sin\\frac1x$ 这类“看着光滑其实有尖点”的函数。',
      '还有一条只考辨析的蕴含链：<b>可导 $\\Rightarrow$ 连续 $\\Rightarrow$ 有极限</b>，反过来都不成立。凡是看到“连续是否可导”“可导是否连续”的选项，答案就锁在这一条上。',
      '本卡只讲“能不能导”和“导数定义怎么用”；求导的具体技术见下一张「求导与微分计算」，导数用来做单调性、极值的内容见「函数性态与不等式证明」。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>对象</th><th>结论</th></tr>',
      '<tr><td>导数定义</td><td>$f\'(x_0)=\\lim\\limits_{\\Delta x\\to0}\\dfrac{f(x_0+\\Delta x)-f(x_0)}{\\Delta x}$</td></tr>',
      '<tr><td>可导的等价条件</td><td>$f\'_-(x_0)=f\'_+(x_0)$（两个单侧导数都存在）</td></tr>',
      '<tr><td>凑定义的通式</td><td>$\\lim\\limits_{h\\to0}\\dfrac{f(x_0+ah)-f(x_0+bh)}{h}=(a-b)f\'(x_0)$</td></tr>',
      '<tr><td>蕴含链</td><td>可导 $\\Rightarrow$ 连续 $\\Rightarrow$ 有极限（两条都不可逆）</td></tr>',
      '<tr><td>$|g(x)|$ 在 $g(x_0)=0$ 处</td><td>$g\'(x_0)=0$ 时可导且导数为 $0$；$g\'(x_0)\\ne0$ 时不可导</td></tr>',
      '<tr><td>$|x|^\\alpha$ 在 $0$ 处</td><td>$\\alpha>1$ 可导（导数为 $0$）；$0<\\alpha\\le1$ 不可导</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '<b>分段点不能“先求导、再代入”。</b>先求导再代值，等于默认了导函数在该点连续 —— 而这恰恰是要证明的结论。正确顺序永远是：先验连续（不连续处必不可导，直接结束），再用定义算左右导数。两个必须能默写的反例：$f(x)=x\\sin\\dfrac1x$（补充 $f(0)=0$）连续但不可导；$f(x)=x^2\\sin\\dfrac1x$ 可导，但<b>导函数在 $0$ 处不连续</b>。',
    examples: [
      {
        title: '例 1（基础：用定义凑极限）',
        stem: '设 $f\'(x_0)=2$，求 $\\displaystyle\\lim_{h\\to0}\\dfrac{f(x_0+3h)-f(x_0-h)}{h}$。',
        steps: [
          '把分子拆成两段，各自凑出标准导数定义：$\\dfrac{f(x_0+3h)-f(x_0-h)}{h}=\\dfrac{f(x_0+3h)-f(x_0)}{h}+\\dfrac{f(x_0)-f(x_0-h)}{h}$。',
          '第一项 $=3\\cdot\\dfrac{f(x_0+3h)-f(x_0)}{3h}\\to3f\'(x_0)=6$；第二项 $=\\dfrac{f(x_0-h)-f(x_0)}{-h}\\to f\'(x_0)=2$。',
        ],
        result: '原式 $=6+2=8$，也就是 $(3-(-1))f\'(x_0)=8$。',
        note: '通式 $(a-b)f\'(x_0)$ 可以直接背，但考场上把两项拆开写一遍更稳，过程分也拿得到。',
      },
      {
        title: '例 2（陷阱：接缝处可导，先连续后导数）',
        stem:
          '设 $f(x)=x^2+a$（当 $x\\le1$）、$f(x)=bx+1$（当 $x>1$），且 $f$ 在 $x=1$ 处可导，求 $a,b$。',
        wrong:
          '只让左右导数相等：左导 $2$、右导 $b$，于是 $b=2$、$a$ 任取。但可导必连续，$a$ 是被连续性定死的 —— 漏掉这一步就是典型的半对半错。',
        steps: [
          '连续：左极限 $f(1^-)=1+a$，右极限 $f(1^+)=b+1$，令相等得 $1+a=b+1$。',
          '左右导：$(x^2+a)\'$ 在 $1$ 处为 $2$；$(bx+1)\'=b$，故 $b=2$。',
          '回代连续条件：$1+a=3$，得 $a=2$。',
        ],
        result: '$a=2$，$b=2$。',
        note: '参数个数与条件个数要配对：连续性定一个，左右导相等定另一个。只用一个条件就解出两个参数，一定是漏了。',
      },
      {
        title: '例 3（陷阱：$|x|^\\alpha$ 的阶决定可导性）',
        stem: '设 $f(x)=|x|^\\alpha$（$\\alpha>0$），讨论 $f$ 在 $x=0$ 处的可导性。',
        steps: [
          '回到定义：$\\dfrac{f(0+\\Delta x)-f(0)}{\\Delta x}=\\dfrac{|\\Delta x|^\\alpha}{\\Delta x}$。',
          '当 $\\alpha>1$ 时，$\\left|\\dfrac{|\\Delta x|^\\alpha}{\\Delta x}\\right|=|\\Delta x|^{\\alpha-1}\\to0$，故 $f\'(0)=0$。',
          '当 $\\alpha=1$ 时，左右极限分别为 $1$ 与 $-1$，不相等；当 $0<\\alpha<1$ 时，比值的绝对值趋于 $+\\infty$，极限不存在。',
        ],
        result: '$\\alpha>1$ 时 $f\'(0)=0$；$0<\\alpha\\le1$ 时 $f$ 在 $0$ 处不可导。',
        note: '本质是“零点附近的阶”：阶数大于 $1$ 才压得住尖点。所以 $|x|$ 在 $0$ 不可导，而 $|x|^3$、$x|x|$ 都可导。',
      },
    ],
    practice: [
      {
        id: `${LSN_DDEF}-p1`,
        ...q(LSN_DDEF, 1),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '设 $f\'(1)=3$，则 $\\displaystyle\\lim_{h\\to0}\\dfrac{f(1+2h)-f(1-h)}{h}=$（　）',
        options: { A: '$3$', B: '$6$', C: '$9$', D: '$12$' },
        answer: 'C',
        explanation:
          '套通式：系数差 $(2-(-1))=3$，故极限 $=3f\'(1)=9$。也可拆成 $2f\'(1)+f\'(1)$ 两项相加。',
        score: 5,
      },
      {
        id: `${LSN_DDEF}-p2`,
        ...q(LSN_DDEF, 2),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '函数 $f(x)=|x|$ 在 $x=0$ 处（　）',
        options: {
          A: '可导且导数为 $0$',
          B: '连续但不可导',
          C: '不连续',
          D: '可导但导函数不连续',
        },
        answer: 'B',
        explanation:
          '左导数为 $-1$、右导数为 $1$，两个单侧导数不相等，故不可导；但 $|x|$ 在 $0$ 处显然连续。这是“连续不一定可导”的标准例子。',
        score: 5,
      },
      {
        id: `${LSN_DDEF}-p3`,
        ...q(LSN_DDEF, 3),
        paper: '数学一',
        subject: '高等数学',
        type: 'blank',
        stem:
          '若 $f(x)=x^2$（当 $x\\le0$）、$f(x)=ax$（当 $x>0$）在 $x=0$ 处可导，则 $a=$ $\\underline{\\quad}$',
        blanks: [{ answer: '0', accept: ['0.0'] }],
        explanation:
          '连续性两端都为 $0$，自动满足。左导数 $(x^2)\'|_{0}=0$，右导数 $(ax)\'=a$，可导要求两者相等，故 $a=0$。',
        score: 5,
      },
      {
        id: `${LSN_DDEF}-p4`,
        ...q(LSN_DDEF, 4),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem:
          '设 $f(x)=x^2\\sin\\dfrac1x$（$x\\ne0$），$f(0)=0$，则 $f\'(0)=$（　）',
        options: { A: '$0$', B: '$1$', C: '不存在', D: '$\\infty$' },
        answer: 'A',
        explanation:
          '用定义：$\\dfrac{f(0+\\Delta x)-f(0)}{\\Delta x}=\\Delta x\\sin\\dfrac1{\\Delta x}$，被无穷小乘有界量，极限为 $0$。注意 $f\'$ 在 $0$ 处不连续，但 $f\'(0)$ 确实存在。',
        score: 5,
      },
      {
        id: `${LSN_DDEF}-p5`,
        ...q(LSN_DDEF, 5),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '下列函数中，在 $x=0$ 处可导的是（　）',
        options: { A: '$|x|$', B: '$\\sqrt{|x|}$', C: '$x|x|$', D: '$x^{2/3}$' },
        answer: 'C',
        explanation:
          '$x|x|$ 在 $0$ 两侧分别是 $x^2$ 与 $-x^2$，左右导数都是 $0$，可导。$|x|$ 左右导为 $\\pm1$；$\\sqrt{|x|}$ 与 $x^{2/3}$ 的差商分别像 $|\\Delta x|^{-1/2}$、$|\\Delta x|^{-1/3}$，趋于无穷，都不可导。',
        score: 5,
      },
    ],
  },

  // ----------------------------------------------------------
  // 二、求导与微分计算
  // ----------------------------------------------------------
  {
    id: LSN_DCALC,
    title: '求导与微分计算',
    paper: '数学一',
    subject: '高等数学',
    level: '高频选择填空',
    goal: '复合、隐函数、参数方程、幂指函数、高阶导数五类求导全对，参数方程二阶导不写错',
    intro: [
      '求导在数一里很少单独出解答题，但它是所有大题的第一步 —— 这一步错，后面全废。主干只有一条：<b>复合函数链式法则</b>，其余（隐函数、参数方程、对数求导）都是它的变体。',
      '幂指函数 $u(x)^{v(x)}$ 一律先写成 $e^{v\\ln u}$，或者两边取对数再求导。别去套幂函数公式，也别套指数函数公式 —— 那是两类不同的错误。',
      '高阶导数只有两条路：能拆成基本初等函数的，直接用公式写 $n$ 阶导；乘积形式用莱布尼茨公式 $\\sum\\limits_{k=0}^{n}C_n^k u^{(k)}v^{(n-k)}$。',
      '本卡只管“怎么把导数算出来”；导数算出来之后用来判单调、求极值，见「函数性态与不等式证明」；用导数定义判可导性，见上一张卡。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>类型</th><th>公式 / 要点</th></tr>',
      '<tr><td>复合</td><td>$\\{f[g(x)]\\}\'=f\'[g(x)]\\cdot g\'(x)$，由外向内一层层剥</td></tr>',
      '<tr><td>隐函数</td><td>两边对 $x$ 求导，遇 $y$ 当 $x$ 的函数、乘 $y\'$，再解出 $y\'$</td></tr>',
      '<tr><td>参数方程一阶</td><td>$\\dfrac{\\mathrm{d}y}{\\mathrm{d}x}=\\dfrac{y\'(t)}{x\'(t)}$</td></tr>',
      '<tr><td>参数方程二阶</td><td>$\\dfrac{\\mathrm{d}^2y}{\\mathrm{d}x^2}=\\dfrac{\\mathrm{d}}{\\mathrm{d}t}\\left(\\dfrac{\\mathrm{d}y}{\\mathrm{d}x}\\right)\\Big/x\'(t)$</td></tr>',
      '<tr><td>幂指函数</td><td>$u^v=e^{v\\ln u}$，或先取对数 $(\\ln y)\'=\\dfrac{y\'}{y}$</td></tr>',
      '<tr><td>常用 $n$ 阶导</td><td>$(e^x)^{(n)}=e^x$；$(\\sin x)^{(n)}=\\sin\\left(x+\\dfrac{n\\pi}{2}\\right)$；$[\\ln(1+x)]^{(n)}=\\dfrac{(-1)^{n-1}(n-1)!}{(1+x)^n}$</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '<b>参数方程的二阶导数不是 $\\dfrac{y\'\'(t)}{x\'\'(t)}$。</b>这是本节最高频的错。正确做法是先求一阶 $\\dfrac{\\mathrm{d}y}{\\mathrm{d}x}$（它仍是 $t$ 的函数），再对 $t$ 求导、除以 $x\'(t)$ —— 也就是“再走一遍链式”，不是“再除一次”。另外隐函数求二阶导时，先把一阶导的表达式化简，再代点求值，别在含 $y\'$ 的式子里反复展开，那样极易漏项。',
    examples: [
      {
        title: '例 1（隐函数：一阶再求二阶）',
        stem: '由 $e^y+xy=e$ 确定 $y=y(x)$，求 $y\'\'(0)$。',
        steps: [
          '$x=0$ 时 $e^y=e$，故 $y(0)=1$。两边对 $x$ 求导：$e^yy\'+y+xy\'=0$，解得 $y\'=-\\dfrac{y}{e^y+x}$。',
          '代入 $(0,1)$：$y\'(0)=-\\dfrac1e$。',
          '对 $e^yy\'+y+xy\'=0$ 再求一次导：$e^y(y\')^2+e^yy\'\'+2y\'+xy\'\'=0$。代入 $x=0$、$y=1$、$y\'=-\\dfrac1e$，得 $e\\cdot\\dfrac1{e^2}+e\\,y\'\'-\\dfrac2e=0$。',
        ],
        result: '$y\'\'(0)=\\dfrac{1}{e^2}$。',
        note: '隐函数求二阶导的稳妥做法：把一阶导的结果当成 $x$ 的函数直接再求导，比在原始方程上反复对 $x$ 求导更不容易漏项。',
      },
      {
        title: '例 2（经典陷阱：参数方程二阶导）',
        stem: '设 $x=t^2$，$y=t^3$，求 $\\dfrac{\\mathrm{d}^2y}{\\mathrm{d}x^2}$。',
        wrong:
          '先算 $y\'\'(t)=6t$、$x\'\'(t)=2$，直接相除得 $3t$。$t=1$ 时正确答案是 $\\dfrac34$，而 $3t$ 给出 $3$ —— 错在把“对 $t$ 的二阶导”当成了“对 $x$ 的二阶导”，量纲都不对。',
        steps: [
          '一阶：$\\dfrac{\\mathrm{d}y}{\\mathrm{d}x}=\\dfrac{y\'(t)}{x\'(t)}=\\dfrac{3t^2}{2t}=\\dfrac32t$（$t\\ne0$）。',
          '二阶：对 $t$ 求导再除以 $x\'(t)$：$\\dfrac{\\mathrm{d}^2y}{\\mathrm{d}x^2}=\\dfrac{\\mathrm{d}}{\\mathrm{d}t}\\left(\\dfrac32t\\right)\\Big/x\'(t)=\\dfrac32\\Big/2t=\\dfrac{3}{4t}$。',
        ],
        result: '$\\dfrac{\\mathrm{d}^2y}{\\mathrm{d}x^2}=\\dfrac{3}{4t}$（$t\\ne0$）。',
        note: '口诀：一阶是“两个导数相除”，二阶是“一阶再对 $t$ 求导、然后再除一次 $x\'(t)$”。',
      },
      {
        title: '例 3（幂指函数：取对数）',
        stem: '设 $y=x^x$（$x>0$），求 $y\'$。',
        steps: [
          '两边取对数：$\\ln y=x\\ln x$。',
          '两边对 $x$ 求导，注意左边是复合函数：$\\dfrac{y\'}{y}=\\ln x+1$。',
        ],
        result: '$y\'=x^x(\\ln x+1)$。',
        note: '也可以写成 $y=e^{x\\ln x}$ 再做链式，结果相同。两种写法都要会，考场取对数更快；但别写成 $x\\cdot x^{x-1}$，那是把指数当常数了。',
      },
    ],
    practice: [
      {
        id: `${LSN_DCALC}-p1`,
        ...q(LSN_DCALC, 1),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '设 $y=x^x$（$x>0$），则 $y\'(1)=$（　）',
        options: { A: '$0$', B: '$1$', C: '$e$', D: '$2$' },
        answer: 'B',
        explanation:
          '取对数得 $\\ln y=x\\ln x$，故 $y\'=x^x(\\ln x+1)$；代入 $x=1$ 得 $1\\cdot(0+1)=1$。',
        score: 5,
      },
      {
        id: `${LSN_DCALC}-p2`,
        ...q(LSN_DCALC, 2),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem:
          '设 $x=t^2$，$y=t^3$，则 $\\left.\\dfrac{\\mathrm{d}^2y}{\\mathrm{d}x^2}\\right|_{t=1}=$（　）',
        options: { A: '$\\dfrac32$', B: '$\\dfrac34$', C: '$3$', D: '$\\dfrac38$' },
        answer: 'B',
        explanation:
          '$\\dfrac{\\mathrm{d}y}{\\mathrm{d}x}=\\dfrac{3t^2}{2t}=\\dfrac32t$，再对 $t$ 求导除以 $x\'(t)=2t$：$\\dfrac{3}{4t}$，$t=1$ 时为 $\\dfrac34$。选 $3$ 的就是把 $y\'\'/x\'\'$ 当成了二阶导。',
        score: 5,
      },
      {
        id: `${LSN_DCALC}-p3`,
        ...q(LSN_DCALC, 3),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '设 $y=\\ln(1+x)$，则 $y^{(n)}=$（　）',
        options: {
          A: '$\\dfrac{(-1)^n(n-1)!}{(1+x)^n}$',
          B: '$\\dfrac{(-1)^{n-1}(n-1)!}{(1+x)^n}$',
          C: '$\\dfrac{(-1)^{n-1}n!}{(1+x)^n}$',
          D: '$\\dfrac{(n-1)!}{(1+x)^n}$',
        },
        answer: 'B',
        explanation:
          '逐阶验证：$y\'=(1+x)^{-1}$，$y\'\'=-(1+x)^{-2}$，$y\'\'\'=2(1+x)^{-3}$。符号从第二阶起负、正交替，即 $(-1)^{n-1}$；系数是 $(n-1)!$。取 $n=1$ 也应回到 $\\dfrac{1}{1+x}$，只有 B 满足。',
        score: 5,
      },
      {
        id: `${LSN_DCALC}-p4`,
        ...q(LSN_DCALC, 4),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem:
          '由 $x^2+y^2=4$ 确定的函数 $y=y(x)$ 在点 $(1,\\sqrt3)$ 处，$\\dfrac{\\mathrm{d}y}{\\mathrm{d}x}=$（　）',
        options: {
          A: '$-\\dfrac{\\sqrt3}{3}$',
          B: '$\\dfrac{\\sqrt3}{3}$',
          C: '$-\\sqrt3$',
          D: '$\\sqrt3$',
        },
        answer: 'A',
        explanation:
          '两边对 $x$ 求导：$2x+2yy\'=0$，故 $y\'=-\\dfrac{x}{y}$；代入 $(1,\\sqrt3)$ 得 $-\\dfrac{1}{\\sqrt3}=-\\dfrac{\\sqrt3}{3}$。',
        score: 5,
      },
      {
        id: `${LSN_DCALC}-p5`,
        ...q(LSN_DCALC, 5),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '设 $y=\\sin^2x$，则 $y\'\'=$（　）',
        options: {
          A: '$2\\cos2x$',
          B: '$-2\\cos2x$',
          C: '$2\\sin2x$',
          D: '$-\\sin2x$',
        },
        answer: 'A',
        explanation:
          '$y\'=2\\sin x\\cos x=\\sin2x$，再求导得 $y\'\'=2\\cos2x$。先化简再求导比直接对乘积求二阶导更快。',
        score: 5,
      },
    ],
  },

  // ----------------------------------------------------------
  // 三、闭区间最值与应用题
  // ----------------------------------------------------------
  {
    id: LSN_DAPP,
    title: '闭区间最值与应用题建模',
    paper: '数学一',
    subject: '高等数学',
    level: '高频大题',
    goal: '闭区间最值不丢端点，应用建模能写出目标函数与定义域并说清最值理由',
    intro: [
      '闭区间上的最值只有三步：找出区间内所有驻点和不可导点、算这些点的函数值、再与两个端点值比大小。极值是局部概念，最值是全局概念 —— 只算驻点会漏掉端点，这是最常见的丢分点。',
      '应用题按四步建模：设变量 → 写目标函数 → 用约束条件消到一元 → 在<b>由实际意义定出的定义域</b>内求最值。',
      '若目标函数在定义域内只有一个驻点，且实际问题一定存在最值，那么这个驻点就是最值点 —— 不必再判二阶导，但答卷上要写一句“定义域内唯一驻点，由实际意义知即为最大值点”，否则理由不完整。',
      '本卡讲“求最值”这件事本身；抽象函数的单调区间、极值、凹凸、拐点列表，见「函数性态与不等式证明」；证明存在性的中值定理，见「中值定理证明题」。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>场景</th><th>做法</th></tr>',
      '<tr><td>闭区间最值</td><td>驻点 + 不可导点 + 两个端点，四处比大小</td></tr>',
      '<tr><td>开区间 / 唯一驻点</td><td>唯一驻点 + 实际意义存在最值 $\\Rightarrow$ 直接就是最值点</td></tr>',
      '<tr><td>靠墙矩形（篱笆长 $L$）</td><td>宽 $x$，另一边 $L-2x$，$S=x(L-2x)$，$x=\\dfrac L4$ 时 $S_{\\max}=\\dfrac{L^2}{8}$</td></tr>',
      '<tr><td>定体积圆柱（体积 $V$）</td><td>$S=2\\pi r^2+\\dfrac{2V}{r}$，最小时 $h=2r$</td></tr>',
      '<tr><td>切线 / 法线</td><td>$y-f(x_0)=f\'(x_0)(x-x_0)$；法线斜率 $-\\dfrac{1}{f\'(x_0)}$</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '<b>闭区间上忘了比端点。</b>$f(x)=x^3-3x+1$ 在 $[-2,2]$ 上，驻点值 $f(-1)=5$、$f(1)=-1$，但最小值同时出现在端点 $f(-2)=-1$ —— 只报 $x=1$ 一个最小值点就错了。另一个坑：解出驻点后必须检查它<b>是否落在定义域内</b>，应用题的定义域常是 $(0,+\\infty)$ 或者有几何上界，越界的驻点要直接丢掉。',
    examples: [
      {
        title: '例 1（基础：闭区间四点多比较）',
        stem: '求 $f(x)=x^3-3x+1$ 在 $[-2,2]$ 上的最大值与最小值。',
        steps: [
          '$f\'(x)=3x^2-3=3(x-1)(x+1)$，驻点 $x=\\pm1$，都在区间内，且 $f\'$ 处处存在（无不可导点）。',
          '算值：$f(-2)=-8+6+1=-1$，$f(-1)=-1+3+1=5$，$f(1)=1-3+1=-1$，$f(2)=8-6+1=3$。',
          '四处比较：最大 $5$，最小 $-1$。',
        ],
        result: '最大值 $f(-1)=5$；最小值 $-1$，在 $x=-2$ 与 $x=1$ 两处取到。',
        note: '问“最小值点”时要把两处都写出来；只写一个，遇到多选或填空就丢分。',
      },
      {
        title: '例 2（应用：靠墙围矩形）',
        stem: '用长为 $L$ 的篱笆靠墙围一个矩形，求能围出的最大面积。',
        steps: [
          '设垂直墙的两条边各为 $x$（靠墙那条不耗篱笆），则平行墙的边为 $L-2x$，定义域 $0<x<\\dfrac L2$。',
          '$S(x)=x(L-2x)=Lx-2x^2$，$S\'(x)=L-4x=0$，得 $x=\\dfrac L4$，在定义域内。',
          '$S\'\'(x)=-4<0$，且是定义域内唯一驻点，故为最大值点。',
        ],
        result: '$x=\\dfrac L4$，$S_{\\max}=\\dfrac L4\\cdot\\dfrac L2=\\dfrac{L^2}{8}$。',
        note: '“靠墙”两个字的全部价值就在“少一条边”。漏掉它题目就退化成“周长固定求最大面积”，答案是正方形，正好是最常见的错误选项。',
      },
      {
        title: '例 3（应用：定体积圆柱最省料）',
        stem: '体积为 $V$ 的圆柱形罐头（含上下底），求表面积最小时 $h$ 与 $r$ 的关系。',
        steps: [
          '约束：$V=\\pi r^2h$，故 $h=\\dfrac{V}{\\pi r^2}$。目标：$S=2\\pi r^2+2\\pi rh=2\\pi r^2+\\dfrac{2V}{r}$，$r>0$。',
          '$S\'(r)=4\\pi r-\\dfrac{2V}{r^2}=0$，得 $r^3=\\dfrac{V}{2\\pi}$，即 $r=\\sqrt[3]{\\dfrac{V}{2\\pi}}$。',
          '两端极限：$r\\to0^+$ 与 $r\\to+\\infty$ 时都有 $S\\to+\\infty$，故唯一驻点即最小值点。回代得 $h=\\dfrac{V}{\\pi r^2}=2r$。',
        ],
        result: '$r=\\sqrt[3]{\\dfrac{V}{2\\pi}}$，$h=2r$ —— 高等于底面直径时最省料。',
        note: '这类“漂亮比例”的结论常被直接改成选择题，记住 $h=2r$ 能省两分钟。同理可记：定面积矩形以正方形周长最小。',
      },
    ],
    practice: [
      {
        id: `${LSN_DAPP}-p1`,
        ...q(LSN_DAPP, 1),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '函数 $f(x)=x^3-3x+1$ 在 $[-2,2]$ 上的最大值为（　）',
        options: { A: '$-1$', B: '$1$', C: '$3$', D: '$5$' },
        answer: 'D',
        explanation:
          '驻点 $x=\\pm1$。四个值：$f(-2)=-1$、$f(-1)=5$、$f(1)=-1$、$f(2)=3$，最大为 $5$。只比驻点会错选 $5$ 或漏掉端点 $f(2)=3$ 的比较。',
        score: 5,
      },
      {
        id: `${LSN_DAPP}-p2`,
        ...q(LSN_DAPP, 2),
        paper: '数学一',
        subject: '高等数学',
        type: 'blank',
        stem: '用长为 $20$ 的篱笆靠墙围一个矩形，能围出的最大面积为 $\\underline{\\quad}$',
        blanks: [{ answer: '50', accept: ['50.0'] }],
        explanation:
          '设垂直墙的边为 $x$，则 $S=x(20-2x)$，$S\'=20-4x=0$ 得 $x=5$，$S_{\\max}=5\\times10=50$。等价于通式 $\\dfrac{L^2}{8}=\\dfrac{400}{8}=50$。',
        score: 5,
      },
      {
        id: `${LSN_DAPP}-p3`,
        ...q(LSN_DAPP, 3),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '体积为 $V$ 的圆柱形罐头，表面积最小时 $\\dfrac{h}{r}=$（　）',
        options: { A: '$\\dfrac12$', B: '$1$', C: '$2$', D: '$4$' },
        answer: 'C',
        explanation:
          '$S=2\\pi r^2+\\dfrac{2V}{r}$，$S\'=0$ 得 $r^3=\\dfrac{V}{2\\pi}$，回代 $h=\\dfrac{V}{\\pi r^2}=2r$，故 $\\dfrac hr=2$。',
        score: 5,
      },
      {
        id: `${LSN_DAPP}-p4`,
        ...q(LSN_DAPP, 4),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '函数 $f(x)=x+\\dfrac4x$（$x>0$）的最小值为（　）',
        options: { A: '$2$', B: '$4$', C: '$2\\sqrt2$', D: '不存在' },
        answer: 'B',
        explanation:
          '$f\'(x)=1-\\dfrac{4}{x^2}=0$ 得 $x=2$（负根不在定义域内，舍去）。$f(2)=2+2=4$，且 $x\\to0^+$、$x\\to+\\infty$ 时 $f\\to+\\infty$，故最小值为 $4$。',
        score: 5,
      },
      {
        id: `${LSN_DAPP}-p5`,
        ...q(LSN_DAPP, 5),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '曲线 $y=x^2$ 上的点到点 $(0,1)$ 的最短距离为（　）',
        options: {
          A: '$\\dfrac{\\sqrt3}{2}$',
          B: '$\\dfrac12$',
          C: '$1$',
          D: '$\\dfrac{\\sqrt5}{2}$',
        },
        answer: 'A',
        explanation:
          '距离平方 $D=x^2+(x^2-1)^2=x^4-x^2+1$。令 $u=x^2\\ge0$，$D=u^2-u+1$ 在 $u=\\dfrac12$ 取最小值 $\\dfrac34$，故最短距离为 $\\dfrac{\\sqrt3}{2}$。用平方代替距离求最值可以避开根号。',
        score: 5,
      },
    ],
  },
]
