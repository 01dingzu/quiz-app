import type { Lesson } from './shared'
import { q } from './shared'

// ============================================================
// 概率统计 · 数理统计深化系列
//
// 既有八张卡的分工（都偏速查 + 概念辨析，每卡 3 段讲解 / 2 例题）：
//   prob.ts   lsn-bayes 全概率与贝叶斯、lsn-mle 矩估计与最大似然
//   prob2.ts  lsn-rv1 一维分布、lsn-rv2 二维分布、lsn-numfeat 数字特征
//   prob3.ts  lsn-lln 大数定律与中心极限、lsn-sample 抽样分布、
//             lsn-esttest 区间估计与假设检验（标注「低频了解」）
//
// 数一在数理统计上真正拉开差距、而上述卡没展开的四块：
//   ① 估计量的评选标准：无偏 / 有效 / 一致，S² 为什么除以 n−1，MLE 有偏但一致
//   ② 抽样分布深化：三大分布性质与上侧分位数、单个正态方差的 χ² 推断、
//      两正态总体均值差（合并方差 t）与方差比（F），经验分布函数
//   ③ 假设检验完整流程：枢轴量与拒绝域方向、功效函数与 β 的定量计算、
//      α 与 β 此消彼长、检验与置信区间的对偶
//   ④ 条件分布、条件期望与全期望 / 全方差公式（把二维分布与数字特征接起来）
//
// 本文件按「估得准不准 → 用什么分布推 → 怎么判对错 → 条件化工具」补四张。
// 练习题全部原创变式。与 lsn-mle 的分工是「怎么把估计量求出来」归它，
// 「求出来之后这个估计量好不好」归本文件。
// ============================================================

const LSN_ESTPROP = 'lsn-est-prop'
const LSN_SAMPADV = 'lsn-sample-adv'
const LSN_TESTADV = 'lsn-test-adv'
const LSN_CONDEXP = 'lsn-condexp'

export const PROB4_LESSONS: Lesson[] = [
  // ----------------------------------------------------------
  // 一、估计量的评选标准与样本方差的无偏性
  // ----------------------------------------------------------
  {
    id: LSN_ESTPROP,
    title: '估计量的评选标准与样本方差的无偏性',
    paper: '数学一',
    subject: '概率统计',
    level: '高频选择填空',
    goal: '会验无偏性、会比较有效性、说清 S² 为什么除以 n−1、知道 MLE 可以「有偏但一致」',
    intro: [
      '估计量 $\\hat\\theta=\\hat\\theta(X_1,\\dots,X_n)$ 是<b>样本的函数，因而是随机变量</b>，有自己的期望与方差。三条评选标准互不蕴含：<b>无偏性</b> $E(\\hat\\theta)=\\theta$；<b>有效性</b> 在同为无偏的前提下 $D(\\hat\\theta)$ 越小越好；<b>一致性（相合性）</b> $\\hat\\theta_n\\xrightarrow{P}\\theta$。无偏不一定有效，有效不一定无偏，无偏也不一定一致。',
      '验无偏性的主力恒等式：把离差平方和拆成<b>平方和减去均值平方的 n 倍</b> $$\\sum_{i=1}^{n}(X_i-\\bar X)^2=\\sum_{i=1}^{n}X_i^2-n\\bar X^2$$ 再用 $E(X_i^2)=\\sigma^2+\\mu^2$ 与 $E(\\bar X^2)=D(\\bar X)+[E(\\bar X)]^2=\\dfrac{\\sigma^2}{n}+\\mu^2$，得 $E\\left[\\sum(X_i-\\bar X)^2\\right]=(n-1)\\sigma^2$。所以除以 $n-1$ 才无偏 —— 这就是 $S^2$ 的定义里那个 $-1$ 的全部理由。',
      '顺带得到两个常考结论：$E(\\bar X^2)=\\mu^2+\\dfrac{\\sigma^2}{n}$，故 $\\bar X^2$ <b>不是</b> $\\mu^2$ 的无偏估计，减去 $\\dfrac{S^2}{n}$ 才是；而 MLE 给出的 $\\hat\\sigma^2_{\\text{MLE}}=\\dfrac1n\\sum(X_i-\\bar X)^2=\\dfrac{n-1}{n}S^2$ 有偏，偏量恒为 $-\\dfrac{\\sigma^2}{n}$。',
      '有效性比的是<b>方差</b>：估计 $\\mu$ 时 $\\bar X$ 与 $\\dfrac{X_1+X_2}{2}$ 都无偏，但 $D(\\bar X)=\\dfrac{\\sigma^2}{n}\\lt\\dfrac{\\sigma^2}{2}$（$n\\gt2$），故 $\\bar X$ 更有效。把偏差也算进来的统一尺度是<b>均方误差</b> $$\\operatorname{MSE}(\\hat\\theta)=D(\\hat\\theta)+\\big[E(\\hat\\theta)-\\theta\\big]^2$$ 无偏时 $\\operatorname{MSE}=D(\\hat\\theta)$，所以「有效性」就是无偏类里的 MSE 最小。',
      '一致性靠大数定律：辛钦给 $\\bar X\\xrightarrow{P}\\mu$；而 $\\dfrac1n\\sum(X_i-\\bar X)^2=\\dfrac1n\\sum X_i^2-\\bar X^2\\xrightarrow{P}(\\sigma^2+\\mu^2)-\\mu^2=\\sigma^2$，故 $\\hat\\sigma^2_{\\text{MLE}}$ <b>有偏却一致</b>（偏差随 $n$ 趋零）。注意<b>无偏性没有函数不变性</b>：$S^2$ 无偏不代表 $S$ 无偏，而 MLE 有函数不变性 $\\widehat{g(\\theta)}=g(\\hat\\theta_{\\text{MLE}})$。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>标准 / 工具</th><th>结论</th></tr>',
      '<tr><td>无偏性</td><td>$E(\\hat\\theta)=\\theta$</td></tr>',
      '<tr><td>有效性</td><td>同为无偏时 $D(\\hat\\theta_1)\\lt D(\\hat\\theta_2)$ 则 $\\hat\\theta_1$ 更有效</td></tr>',
      '<tr><td>一致性</td><td>$\\hat\\theta_n\\xrightarrow{P}\\theta$（$n\\to\\infty$）</td></tr>',
      '<tr><td>核心恒等式</td><td>$\\sum(X_i-\\bar X)^2=\\sum X_i^2-n\\bar X^2$，期望 $(n-1)\\sigma^2$</td></tr>',
      '<tr><td>样本方差</td><td>$S^2=\\dfrac{1}{n-1}\\sum(X_i-\\bar X)^2$，$E(S^2)=\\sigma^2$</td></tr>',
      '<tr><td>均方误差</td><td>$\\operatorname{MSE}=D(\\hat\\theta)+\\operatorname{Bias}^2$，无偏时等于方差</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '四个高频坑：①把 $\\dfrac1n\\sum(X_i-\\bar X)^2$ 当无偏估计（它是 MLE，有偏）；②由 $E(\\bar X)=\\mu$ 误推 $E(\\bar X^2)=\\mu^2$（实际多 $\\dfrac{\\sigma^2}{n}$）；③认为「无偏」自动「有效」或「一致」，三者互不蕴含；④以为无偏性可以像 MLE 那样传递（$S^2$ 无偏但 $S$ 有偏）。另记一条：$U(0,\\theta)$ 的 MLE 是 $X_{(n)}=\\max X_i$，$E(X_{(n)})=\\dfrac{n}{n+1}\\theta$，乘 $\\dfrac{n+1}{n}$ 才无偏 —— 这是「有偏但一致」最经典的例子。',
    examples: [
      {
        title: '例 1（基础：证明 S² 无偏）',
        stem:
          '设 $X_1,\\dots,X_n$ 是来自总体（期望 $\\mu$、方差 $\\sigma^2$）的简单随机样本，$S^2=\\dfrac{1}{n-1}\\sum(X_i-\\bar X)^2$。证明 $E(S^2)=\\sigma^2$。',
        steps: [
          '展开离差平方和：$\\sum(X_i-\\bar X)^2=\\sum X_i^2-2\\bar X\\sum X_i+n\\bar X^2=\\sum X_i^2-n\\bar X^2$。',
          '分别取期望：$E(\\sum X_i^2)=n(\\sigma^2+\\mu^2)$；由 $D(\\bar X)=\\dfrac{\\sigma^2}{n}$、$E(\\bar X)=\\mu$ 得 $E(\\bar X^2)=\\dfrac{\\sigma^2}{n}+\\mu^2$。',
          '相减：$n(\\sigma^2+\\mu^2)-n\\left(\\dfrac{\\sigma^2}{n}+\\mu^2\\right)=(n-1)\\sigma^2$。',
          '除以 $n-1$ 即得 $E(S^2)=\\sigma^2$；若除以 $n$ 则期望为 $\\dfrac{n-1}{n}\\sigma^2$，恒偏小。',
        ],
        result: '$E(S^2)=\\sigma^2$；分母 $n-1$ 正是为了补偿用 $\\bar X$ 代替 $\\mu$ 损失的 1 个自由度。',
        note: '自由度说法与「约束 $\\sum(X_i-\\bar X)=0$」等价：n 个离差只有 n−1 个独立。',
      },
      {
        title: '例 2（陷阱：无偏 ≠ 有效，以及 μ² 的修偏）',
        stem:
          '设总体方差 $\\sigma^2\\gt0$，$n\\gt2$。比较 $\\hat\\mu_1=\\bar X$ 与 $\\hat\\mu_2=\\dfrac{X_1+X_2}{2}$ 的有效性；并判断 $\\bar X^2$ 是否为 $\\mu^2$ 的无偏估计，若不是给出修偏后的估计量。',
        wrong:
          '常见错答：两个估计量都无偏所以「一样好」；以及由 $E(\\bar X)=\\mu$ 直接写 $E(\\bar X^2)=\\mu^2$。前者把无偏当成了充分条件，后者忘了方差项。',
        steps: [
          '$E(\\hat\\mu_1)=\\mu$，$E(\\hat\\mu_2)=\\mu$，两者都无偏，进入有效性比较。',
          '$D(\\hat\\mu_1)=\\dfrac{\\sigma^2}{n}$，$D(\\hat\\mu_2)=\\dfrac{\\sigma^2}{2}$；$n\\gt2$ 时 $\\dfrac{\\sigma^2}{n}\\lt\\dfrac{\\sigma^2}{2}$，故 $\\bar X$ 更有效（用到了全部样本）。',
          '$E(\\bar X^2)=D(\\bar X)+[E(\\bar X)]^2=\\mu^2+\\dfrac{\\sigma^2}{n}$，有偏，偏差 $+\\dfrac{\\sigma^2}{n}$。',
          '用 $S^2$ 的无偏性修偏：$\\bar X^2-\\dfrac{S^2}{n}$ 满足 $E=\\mu^2+\\dfrac{\\sigma^2}{n}-\\dfrac{\\sigma^2}{n}=\\mu^2$。',
        ],
        result: '$\\bar X$ 更有效；$\\bar X^2$ 有偏，$\\bar X^2-\\dfrac{S^2}{n}$ 才是 $\\mu^2$ 的无偏估计。',
        note: '看到 $E(g(\\bar X))$ 就先写成 $D(\\cdot)+[E(\\cdot)]^2$，永远比硬算积分快。',
      },
      {
        title: '例 3（经典：MLE 有偏但一致）',
        stem:
          '设 $X_1,\\dots,X_n$ 来自 $U(0,\\theta)$，$\\theta\\gt0$ 未知。已知 MLE 为 $\\hat\\theta=X_{(n)}=\\max\\limits_{1\\le i\\le n}X_i$，讨论它的无偏性与一致性，并给出一个无偏估计。',
        steps: [
          '求 $X_{(n)}$ 的分布：$P(X_{(n)}\\le x)=\\left(\\dfrac{x}{\\theta}\\right)^n$（$0\\le x\\le\\theta$），故密度 $f(x)=\\dfrac{nx^{n-1}}{\\theta^n}$。',
          '$E(X_{(n)})=\\displaystyle\\int_0^\\theta x\\cdot\\dfrac{nx^{n-1}}{\\theta^n}\\,\\mathrm{d}x=\\dfrac{n}{n+1}\\theta$，<b>有偏</b>，偏量 $-\\dfrac{\\theta}{n+1}$。',
          '乘上修偏系数得 $\\tilde\\theta=\\dfrac{n+1}{n}X_{(n)}$，满足 $E(\\tilde\\theta)=\\theta$，无偏。',
          '一致性：对任意 $\\varepsilon\\gt0$，$P(|X_{(n)}-\\theta|\\gt\\varepsilon)=\\left(1-\\dfrac{\\varepsilon}{\\theta}\\right)^n\\to0$（$n\\to\\infty$），故 $\\hat\\theta\\xrightarrow{P}\\theta$。偏差 $\\dfrac{\\theta}{n+1}\\to0$ 与之一致。',
        ],
        result: '$X_{(n)}$ 有偏但一致；$\\dfrac{n+1}{n}X_{(n)}$ 无偏且一致。',
        note: '「支撑集依赖参数 ⇒ MLE 不能求导」在 lsn-mle 讲求法；这里接着讲它的性质，两张卡串成一条链。',
      },
    ],
    practice: [
      {
        id: `${LSN_ESTPROP}-p1`,
        ...q(LSN_ESTPROP, 1),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '设 $X_1,\\dots,X_n$ 来自方差为 $\\sigma^2$ 的总体，下列哪个是 $\\sigma^2$ 的无偏估计（　）',
        options: {
          A: '$\\dfrac{1}{n-1}\\sum(X_i-\\bar X)^2$',
          B: '$\\dfrac{1}{n}\\sum(X_i-\\bar X)^2$',
          C: '$\\dfrac{1}{n}\\sum X_i^2$',
          D: '$(\\bar X)^2$',
        },
        answer: 'A',
        explanation:
          '由 $E\\left[\\sum(X_i-\\bar X)^2\\right]=(n-1)\\sigma^2$，只有除以 $n-1$ 才得 $\\sigma^2$。B 的期望是 $\\dfrac{n-1}{n}\\sigma^2$；C、D 都含 $\\mu^2$ 项。',
        score: 5,
      },
      {
        id: `${LSN_ESTPROP}-p2`,
        ...q(LSN_ESTPROP, 2),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '设 $n\\gt2$，$\\bar X$ 与 $\\dfrac{X_1+X_2}{2}$ 都是 $\\mu$ 的无偏估计，则（　）',
        options: {
          A: '$\\bar X$ 更有效',
          B: '$\\dfrac{X_1+X_2}{2}$ 更有效',
          C: '两者有效性相同',
          D: '两者都不一致，无法比较',
        },
        answer: 'A',
        explanation:
          '$D(\\bar X)=\\dfrac{\\sigma^2}{n}\\lt\\dfrac{\\sigma^2}{2}=D\\left(\\dfrac{X_1+X_2}{2}\\right)$，同为无偏时方差小者更有效。两者其实都一致，D 也错。',
        score: 5,
      },
      {
        id: `${LSN_ESTPROP}-p3`,
        ...q(LSN_ESTPROP, 3),
        paper: '数学一',
        subject: '概率统计',
        type: 'blank',
        stem: '设 $E(X)=\\mu$、$D(X)=\\sigma^2$，则 $E(\\bar X^2)=\\mu^2+\\underline{\\quad}$',
        blanks: [{ answer: 'σ²/n', accept: ['sigma^2/n', 'σ^2/n', 'D(X)/n', '$\\dfrac{\\sigma^2}{n}$'] }],
        explanation: '$E(\\bar X^2)=D(\\bar X)+[E(\\bar X)]^2=\\dfrac{\\sigma^2}{n}+\\mu^2$。',
        score: 5,
      },
      {
        id: `${LSN_ESTPROP}-p4`,
        ...q(LSN_ESTPROP, 4),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '$X_1,\\dots,X_n$ 来自 $U(0,\\theta)$，$\\hat\\theta=\\max\\limits_{i}X_i$ 是 $\\theta$ 的 MLE，则 $\\hat\\theta$（　）',
        options: { A: '无偏且一致', B: '有偏但一致', C: '无偏但不一致', D: '有偏且不一致' },
        answer: 'B',
        explanation:
          '$E(\\hat\\theta)=\\dfrac{n}{n+1}\\theta\\ne\\theta$，有偏；但 $P(|\\hat\\theta-\\theta|\\gt\\varepsilon)=(1-\\varepsilon/\\theta)^n\\to0$，依概率收敛到 $\\theta$，一致。',
        score: 5,
      },
      {
        id: `${LSN_ESTPROP}-p5`,
        ...q(LSN_ESTPROP, 5),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '关于估计量的评选标准，下列说法正确的是（　）',
        options: {
          A: '无偏估计一定比有偏估计的均方误差小',
          B: '无偏性具有函数不变性：若 $\\hat\\theta$ 无偏则 $g(\\hat\\theta)$ 也无偏',
          C: '无偏估计类中方差最小者称为有效估计',
          D: '一致性要求估计量对每个样本都等于参数',
        },
        answer: 'C',
        explanation:
          'A 错，$\\operatorname{MSE}=D+\\operatorname{Bias}^2$，有偏估计可能因方差极小而 MSE 更小；B 错，$S^2$ 无偏但 $S$ 有偏（函数不变性是 MLE 的性质）；D 错，一致性是依概率收敛（大数定律意义），不是逐点相等。',
        score: 5,
      },
    ],
  },

  // ----------------------------------------------------------
  // 二、抽样分布深化与两总体推断
  // ----------------------------------------------------------
  {
    id: LSN_SAMPADV,
    title: '抽样分布深化与两总体推断',
    paper: '数学一',
    subject: '概率统计',
    level: '高频选择填空',
    goal: '三大分布性质与上侧分位数用得对、会做单个正态方差的 χ² 推断、两总体会选 t 与 F',
    intro: [
      '三大分布都由独立标准正态 $Z_i$ 构造：$\\chi^2(n)=\\sum\\limits_{i=1}^{n}Z_i^2$，$t(n)=\\dfrac{Z}{\\sqrt{\\chi^2(n)/n}}$，$F(m,n)=\\dfrac{\\chi^2(m)/m}{\\chi^2(n)/n}$。性质记三条：$\\chi^2$ <b>可加</b>且 $E=n$、$D=2n$；$t$ 密度<b>对称</b>且 $n\\to\\infty$ 时趋于 $N(0,1)$；$F$ 有倒数关系 $$F_{1-\\alpha}(m,n)=\\dfrac{1}{F_\\alpha(n,m)}$$ 其中 $F_\\alpha(m,n)$ 记<b>上侧</b> $\\alpha$ 分位数（右侧面积为 $\\alpha$），$z_\\alpha$、$t_\\alpha$、$\\chi^2_\\alpha$ 同此约定。',
      '正态总体的四条结论（比 lsn-sample 多一条独立性）：$$\\bar X\\sim N\\left(\\mu,\\frac{\\sigma^2}{n}\\right),\\qquad \\frac{(n-1)S^2}{\\sigma^2}\\sim\\chi^2(n-1),\\qquad \\bar X\\perp S^2,\\qquad \\frac{\\sqrt n(\\bar X-\\mu)}{S}\\sim t(n-1)$$ <b>$\\bar X$ 与 $S^2$ 独立</b>只是正态总体的特权，也正是 $t$ 统计量能把「含 $\\bar X$ 的分子」与「含 $S^2$ 的分母」拼起来的前提。',
      '单个正态总体<b>方差</b> $\\sigma^2$ 的推断（速查卡没讲）：取枢轴量 $\\dfrac{(n-1)S^2}{\\sigma^2}\\sim\\chi^2(n-1)$，由 $P\\left(\\chi^2_{1-\\alpha/2}\\lt\\dfrac{(n-1)S^2}{\\sigma^2}\\lt\\chi^2_{\\alpha/2}\\right)=1-\\alpha$ 反解得 $$\\left(\\frac{(n-1)S^2}{\\chi^2_{\\alpha/2}(n-1)},\\ \\frac{(n-1)S^2}{\\chi^2_{1-\\alpha/2}(n-1)}\\right)$$ $\\chi^2$ 不对称，分位数下标要<b>交叉配</b>：大的分位数落在分母给出左端点。',
      '两个独立正态总体的推断：设 $X\\sim N(\\mu_1,\\sigma_1^2)$、$Y\\sim N(\\mu_2,\\sigma_2^2)$，样本量 $n_1,n_2$。若 $\\sigma_1^2=\\sigma_2^2$ 未知但相等，用<b>合并方差</b> $$S_p^2=\\frac{(n_1-1)S_1^2+(n_2-1)S_2^2}{n_1+n_2-2},\\qquad \\frac{(\\bar X-\\bar Y)-(\\mu_1-\\mu_2)}{S_p\\sqrt{\\frac1{n_1}+\\frac1{n_2}}}\\sim t(n_1+n_2-2)$$ 若两方差已知，则改用 $Z$：$\\dfrac{(\\bar X-\\bar Y)-(\\mu_1-\\mu_2)}{\\sqrt{\\sigma_1^2/n_1+\\sigma_2^2/n_2}}\\sim N(0,1)$。',
      '方差比用 $F$：由 $\\dfrac{(n_i-1)S_i^2}{\\sigma_i^2}\\sim\\chi^2(n_i-1)$ 及两样本独立，$$\\frac{S_1^2/\\sigma_1^2}{S_2^2/\\sigma_2^2}=\\frac{\\chi^2(n_1-1)/(n_1-1)}{\\chi^2(n_2-1)/(n_2-1)}\\sim F(n_1-1,\\ n_2-1)$$ 取 $\\sigma_1^2=\\sigma_2^2$（即检验 $H_0:\\sigma_1^2=\\sigma_2^2$）时统计量简化为 $S_1^2/S_2^2$。另外<b>经验分布函数</b> $F_n(x)=\\dfrac{1}{n}\\#\\{X_i\\le x\\}$ 满足 $E(F_n(x))=F(x)$、$D(F_n(x))=\\dfrac{F(x)(1-F(x))}{n}$，是 $F(x)$ 的无偏一致估计，也是矩估计「用样本矩替换总体矩」的理论依据。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>分布 / 场景</th><th>结论</th></tr>',
      '<tr><td>$\\chi^2(n)$</td><td>$E=n$，$D=2n$，独立可加；上侧分位数 $\\chi^2_\\alpha(n)$</td></tr>',
      '<tr><td>$t(n)$</td><td>对称、$t_{1-\\alpha}=-t_\\alpha$，$t_\\alpha(n)\\to z_\\alpha$</td></tr>',
      '<tr><td>$F(m,n)$</td><td>$F_{1-\\alpha}(m,n)=1/F_\\alpha(n,m)$</td></tr>',
      '<tr><td>正态样本</td><td>$\\bar X\\perp S^2$，$\\dfrac{(n-1)S^2}{\\sigma^2}\\sim\\chi^2(n-1)$</td></tr>',
      '<tr><td>$\\sigma^2$ 置信区间</td><td>$\\left(\\dfrac{(n-1)S^2}{\\chi^2_{\\alpha/2}},\\dfrac{(n-1)S^2}{\\chi^2_{1-\\alpha/2}}\\right)$</td></tr>',
      '<tr><td>两总体</td><td>均值差用 $S_p^2$ 的 $t$；方差比 $\\dfrac{S_1^2/\\sigma_1^2}{S_2^2/\\sigma_2^2}\\sim F(n_1-1,n_2-1)$</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '①分位数按<b>上侧</b>定义，$\\chi^2_{1-\\alpha/2}\\lt\\chi^2_{\\alpha/2}$，方差区间端点必须交叉配，配反会得到左端点大于右端点；②合并方差 $t$ 要求<b>两总体方差相等且正态</b>，否则不在大纲范围（Welch 近似）；③$F$ 的两个自由度是 $n_1-1$、$n_2-1$，别写成 $n_1,n_2$；④$\\bar X\\perp S^2$ 只对正态总形成立，别拿去套任意总体；⑤经验分布函数是阶梯函数，$F_n(x)$ 固定 $x$ 时是随机变量，别与 $F(x)$ 混写。',
    examples: [
      {
        title: '例 1（基础：σ² 的 χ² 置信区间）',
        stem:
          '设总体 $X\\sim N(\\mu,\\sigma^2)$，$\\mu$ 未知，$n=16$，$s^2=4$。已知 $\\chi^2_{0.025}(15)=27.5$、$\\chi^2_{0.975}(15)=6.26$，求 $\\sigma^2$ 的置信度为 $0.95$ 的置信区间。',
        steps: [
          '枢轴量 $\\dfrac{(n-1)S^2}{\\sigma^2}=\\dfrac{15\\times4}{\\sigma^2}=\\dfrac{60}{\\sigma^2}\\sim\\chi^2(15)$。',
          '由 $P\\left(\\chi^2_{0.975}(15)\\lt\\dfrac{60}{\\sigma^2}\\lt\\chi^2_{0.025}(15)\\right)=0.95$，即 $6.26\\lt\\dfrac{60}{\\sigma^2}\\lt27.5$。',
          '反解（注意不等号方向翻转）：$\\dfrac{60}{27.5}\\lt\\sigma^2\\lt\\dfrac{60}{6.26}$。',
        ],
        result: '$\\sigma^2\\in(2.18,\\ 9.58)$。',
        note: '$\\chi^2$ 不对称，没有「$\\pm$」写法，只能两个分位数分别算两个端点。',
      },
      {
        title: '例 2（陷阱：分位数交叉配反）',
        stem:
          '接上例，某同学写成 $\\left(\\dfrac{(n-1)S^2}{\\chi^2_{0.975}(15)},\\ \\dfrac{(n-1)S^2}{\\chi^2_{0.025}(15)}\\right)=(9.58,\\ 2.18)$。指出错在哪，并说明为什么 $\\alpha$ 减小时方差区间不是对称变宽。',
        wrong:
          '直接把「大的分位数给左端点、小的给右端点」，得到左端点大于右端点的空区间；另一类错是把区间写成 $(n-1)S^2\\pm c$，照搬正态均值的 $\\pm$ 写法。',
        steps: [
          '由 $\\dfrac{(n-1)S^2}{\\sigma^2}\\lt\\chi^2_{\\alpha/2}$ 反解得 $\\sigma^2\\gt\\dfrac{(n-1)S^2}{\\chi^2_{\\alpha/2}}$，故<b>大分位数在分母给出小端点</b>。',
          '同理 $\\dfrac{(n-1)S^2}{\\sigma^2}\\gt\\chi^2_{1-\\alpha/2}$ 给出 $\\sigma^2\\lt\\dfrac{(n-1)S^2}{\\chi^2_{1-\\alpha/2}}$，小分位数给大端点。',
          '$\\alpha$ 减小时 $\\chi^2_{\\alpha/2}$ 增大、$\\chi^2_{1-\\alpha/2}$ 减小，两端同时外扩，但扩幅由 $\\chi^2$ 的偏态决定，一般<b>不对称</b>。',
        ],
        result: '正确区间 $(2.18,\\ 9.58)$；方差区间只能逐端点算，且变宽不对称。',
        note: '记一句：置信区间永远「大分位数进左端点、小分位数进右端点」，因为 $\\sigma^2$ 在分母上。',
      },
      {
        title: '例 3（两总体均值差：合并方差）',
        stem:
          '两独立正态总体方差相等但未知。$n_1=8$、$\\bar x=10$、$s_1^2=4$；$n_2=10$、$\\bar y=8$、$s_2^2=6$。写出 $\\mu_1-\\mu_2$ 的置信度为 $0.95$ 的区间形式，并指出所用分布与自由度。',
        steps: [
          '合并方差 $S_p^2=\\dfrac{7\\times4+9\\times6}{8+10-2}=\\dfrac{28+54}{16}=\\dfrac{82}{16}=5.125$，$S_p=\\sqrt{5.125}\\approx2.26$。',
          '标准误 $S_p\\sqrt{\\dfrac1{n_1}+\\dfrac1{n_2}}=2.26\\sqrt{\\dfrac18+\\dfrac1{10}}=2.26\\times0.474\\approx1.07$。',
          '统计量 $\\dfrac{(\\bar X-\\bar Y)-(\\mu_1-\\mu_2)}{S_p\\sqrt{1/n_1+1/n_2}}\\sim t(16)$，自由度 $n_1+n_2-2=16$。',
          '区间为 $(\\bar x-\\bar y)\\pm t_{0.025}(16)\\,S_p\\sqrt{1/n_1+1/n_2}=2\\pm t_{0.025}(16)\\times1.07$。',
        ],
        result: '用 $t(16)$，形如 $2\\pm t_{0.025}(16)\\times1.07$；点估计 $\\bar x-\\bar y=2$。',
        note: '若两方差已知，改用 $Z$ 且标准误为 $\\sqrt{\\sigma_1^2/n_1+\\sigma_2^2/n_2}$，自由度概念消失。',
      },
    ],
    practice: [
      {
        id: `${LSN_SAMPADV}-p1`,
        ...q(LSN_SAMPADV, 1),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '设总体 $X\\sim N(\\mu,\\sigma^2)$，则 $\\dfrac{(n-1)S^2}{\\sigma^2}$ 服从（　）',
        options: { A: '$\\chi^2(n-1)$', B: '$\\chi^2(n)$', C: '$t(n-1)$', D: '$F(n-1,n-1)$' },
        answer: 'A',
        explanation: '正态样本离差平方和除以 $\\sigma^2$ 是 $n-1$ 个独立标准正态平方和，自由度 $n-1$。',
        score: 5,
      },
      {
        id: `${LSN_SAMPADV}-p2`,
        ...q(LSN_SAMPADV, 2),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '关于上侧 $\\alpha$ 分位数，下列正确的是（　）',
        options: {
          A: '$F_{1-\\alpha}(m,n)=F_\\alpha(n,m)$',
          B: '$F_{1-\\alpha}(m,n)=1/F_\\alpha(n,m)$',
          C: '$t_{1-\\alpha}(n)=t_\\alpha(n)$',
          D: '$\\chi^2_{1-\\alpha/2}(n)\\gt\\chi^2_{\\alpha/2}(n)$',
        },
        answer: 'B',
        explanation:
          '$F$ 取倒数时两个自由度互换且分位数互补；$t$ 对称故 $t_{1-\\alpha}=-t_\\alpha$（C 错在漏负号）；$\\chi^2$ 上侧分位数随面积减小而增大，故 D 的不等号方向反了。',
        score: 5,
      },
      {
        id: `${LSN_SAMPADV}-p3`,
        ...q(LSN_SAMPADV, 3),
        paper: '数学一',
        subject: '概率统计',
        type: 'blank',
        stem: '两独立正态总体方差未知但相等，$n_1=5$、$n_2=7$，则合并方差 $t$ 统计量的自由度为 $\\underline{\\quad}$',
        blanks: [{ answer: '10', accept: ['10', 'n1+n2-2'] }],
        explanation: '自由度 $n_1+n_2-2=5+7-2=10$。',
        score: 5,
      },
      {
        id: `${LSN_SAMPADV}-p4`,
        ...q(LSN_SAMPADV, 4),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '检验两正态总体方差是否相等（$H_0:\\sigma_1^2=\\sigma_2^2$），应使用的统计量与分布是（　）',
        options: {
          A: '$S_1^2/S_2^2\\sim F(n_1-1,n_2-1)$',
          B: '$S_1^2/S_2^2\\sim F(n_1,n_2)$',
          C: '$\\bar X-\\bar Y\\sim t(n_1+n_2-2)$',
          D: '$\\dfrac{(n-1)S^2}{\\sigma^2}\\sim\\chi^2(n-1)$',
        },
        answer: 'A',
        explanation:
          '在 $H_0$ 下 $\\dfrac{S_1^2/\\sigma_1^2}{S_2^2/\\sigma_2^2}=\\dfrac{S_1^2}{S_2^2}\\sim F(n_1-1,n_2-1)$；自由度为各自样本量减 1。',
        score: 5,
      },
      {
        id: `${LSN_SAMPADV}-p5`,
        ...q(LSN_SAMPADV, 5),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '经验分布函数 $F_n(x)=\\dfrac{1}{n}\\#\\{X_i\\le x\\}$，固定 $x$ 时（　）',
        options: {
          A: '$E(F_n(x))=F(x)$，且是 $F(x)$ 的无偏一致估计',
          B: '$E(F_n(x))=F(x)^2$',
          C: '$F_n(x)$ 是连续可导函数',
          D: '$D(F_n(x))=F(x)(1-F(x))$',
        },
        answer: 'A',
        explanation:
          '$nF_n(x)\\sim B(n,F(x))$，故 $E=F(x)$、$D=\\dfrac{F(x)(1-F(x))}{n}$，依大数定律一致；$F_n$ 是阶梯函数（C 错），D 漏了分母 $n$。',
        score: 5,
      },
    ],
  },

  // ----------------------------------------------------------
  // 三、假设检验的完整流程与两类错误
  // ----------------------------------------------------------
  {
    id: LSN_TESTADV,
    title: '假设检验的完整流程与两类错误',
    paper: '数学一',
    subject: '概率统计',
    level: '高频选择填空',
    goal: '会定单/双侧拒绝域方向、会算 β 与功效、说清 α 与 β 此消彼长、懂检验与区间的对偶',
    intro: [
      '显著性检验的构造逻辑：<b>先假设 $H_0$ 成立</b>（$H_0$ 是「现状 / 无效应」，等号始终放在 $H_0$），选一个在 $H_0$ 下分布已知的统计量 $T$，再按 $$P(\\text{$T$ 落入 }W\\mid H_0\\text{ 真})=\\alpha$$ 定出拒绝域 $W$。$\\alpha$（显著性水平）是<b>事先给定</b>的小概率，不是从样本算出来的；观测值落入 $W$ 就拒绝 $H_0$。这个「小概率事件在一次试验中不该发生」就是小概率原理。',
      '<b>拒绝域方向由 $H_1$ 决定</b>：$H_1:\\mu\\ne\\mu_0$ 双侧 → $|T|\\gt c$，$c=z_{\\alpha/2}$ 或 $t_{\\alpha/2}(n-1)$；$H_1:\\mu\\gt\\mu_0$ 右侧 → $T\\gt z_\\alpha$；$H_1:\\mu\\lt\\mu_0$ 左侧 → $T\\lt-z_\\alpha$。口诀「$H_1$ 指向哪边，拒绝域就在哪边」，且<b>单侧用 $z_\\alpha$ 而非 $z_{\\alpha/2}$</b>。',
      '<b>功效函数</b>把两类错误统一成一个函数： $$\\pi(\\theta)=P_\\theta(T\\in W)=P_\\theta(\\text{拒绝 }H_0)$$ 在 $H_0$ 上 $\\pi(\\theta_0)=\\alpha$，在 $H_1$ 上 $\\pi(\\theta)=1-\\beta(\\theta)$。第二类错误 $$\\beta(\\theta)=P_\\theta(T\\notin W\\mid H_1\\text{ 真})=1-\\pi(\\theta)$$ 所以 $\\beta$ <b>依赖真实参数 $\\theta$</b>，不是常数，更不与 $\\alpha$ 互补（$\\alpha+\\beta\\ne1$）。',
      'β 的定量计算（数一爱考）：设 $X\\sim N(\\mu,\\sigma_0^2)$，$\\sigma_0$ 已知，$H_0:\\mu=\\mu_0$ vs $H_1:\\mu\\gt\\mu_0$，拒绝域 $\\bar X\\gt\\mu_0+z_\\alpha\\dfrac{\\sigma_0}{\\sqrt n}$。若真实 $\\mu=\\mu_1\\gt\\mu_0$，则 $$\\beta=P_{\\mu_1}\\left(\\frac{\\bar X-\\mu_1}{\\sigma_0/\\sqrt n}\\lt z_\\alpha-\\frac{\\mu_1-\\mu_0}{\\sigma_0/\\sqrt n}\\right)=\\Phi\\left(z_\\alpha-\\frac{\\mu_1-\\mu_0}{\\sigma_0/\\sqrt n}\\right)$$ 可见 $|\mu_1-\\mu_0|$ 越大、$n$ 越大，$\\beta$ 越小（功效越高）。',
      '$\\alpha$ 与 $\\beta$ <b>此消彼长</b>：$\\alpha\\downarrow$ 使临界值外移、$W$ 变小，$\\beta\\uparrow$；要同时减小二者只能<b>增大样本量 $n$</b>（把 $\\bar X$ 的分布收窄）。最后是<b>对偶性</b>：水平 $\\alpha$ 的双侧检验不拒绝 $H_0:\\mu=\\mu_0$ ⟺ $\\mu_0$ 落在置信度 $1-\\alpha$ 的双侧置信区间内；单侧检验对应单侧置信限。这也说明「不拒绝 $H_0$」只能说<b>证据不足</b>，不能说「$H_0$ 被证明为真」。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>概念</th><th>结论</th></tr>',
      '<tr><td>显著性水平</td><td>$P(\\text{拒绝}H_0\\mid H_0\\text{真})=\\alpha$，事先给定</td></tr>',
      '<tr><td>双侧拒绝域</td><td>$H_1:\\mu\\ne\\mu_0$ ⇒ $|T|\\gt z_{\\alpha/2}$（或 $t_{\\alpha/2}$）</td></tr>',
      '<tr><td>单侧拒绝域</td><td>$H_1:\\mu\\gt\\mu_0$ ⇒ $T\\gt z_\\alpha$；$H_1:\\mu\\lt\\mu_0$ ⇒ $T\\lt-z_\\alpha$</td></tr>',
      '<tr><td>第一类错误</td><td>弃真，概率 $\\alpha$</td></tr>',
      '<tr><td>第二类错误</td><td>取伪，$\\beta(\\theta)=P_\\theta(T\\notin W)$，依赖真实 $\\theta$</td></tr>',
      '<tr><td>功效 / 权衡</td><td>$\\pi=1-\\beta$，在 $H_0$ 上 $=\\alpha$；$\\alpha\\downarrow$ 则 $\\beta\\uparrow$，只有增大 $n$ 双赢</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '五个高频坑：①「不拒绝 $H_0$」≠「接受 $H_0$ 为真」，只表示证据不足；②$\\alpha+\\beta\\ne1$，$\\beta$ 随真实参数变化，$\\alpha$ 是常数；③单侧检验用 $z_\\alpha$（不是 $z_{\\alpha/2}$），方向由 $H_1$ 定而非由样本均值定；④等号必须放在 $H_0$，因为要能在 $H_0$ 下算出统计量的确切分布；⑤把「$\\alpha$ 减小、$\\beta$ 也减小」当结论 —— 恰恰相反，同时减小只能靠增大 $n$。',
    examples: [
      {
        title: '例 1（基础：单侧拒绝域）',
        stem:
          '设 $X\\sim N(\\mu,4)$，$\\sigma=2$ 已知，$n=25$，要检验 $H_0:\\mu\\le\\mu_0=10$ vs $H_1:\\mu\\gt10$，取 $\\alpha=0.05$（$z_{0.05}=1.645$）。写出拒绝域；若 $\\bar x=10.8$，给出结论。',
        steps: [
          '$H_1$ 是右侧（$\\mu\\gt\\mu_0$），故拒绝域在右侧，且用 $z_\\alpha=z_{0.05}=1.645$。',
          '统计量 $Z=\\dfrac{\\bar X-\\mu_0}{\\sigma/\\sqrt n}=\\dfrac{\\bar X-10}{2/5}=\\dfrac{\\bar X-10}{0.4}$，在 $H_0$ 边界 $\\mu=10$ 下服从 $N(0,1)$。',
          '拒绝域 $Z\\gt1.645$，等价写成 $\\bar X\\gt10+1.645\\times0.4=10.658$。',
          '$\\bar x=10.8$ 对应 $Z=2\\gt1.645$，落入拒绝域。',
        ],
        result: '拒绝域 $\\bar X\\gt10.658$（或 $Z\\gt1.645$）；$\\bar x=10.8$ 时拒绝 $H_0$。',
        note: '单侧检验的临界值只切一侧尾部，故用 $z_\\alpha$；若误用 $z_{\\alpha/2}=1.96$ 会把拒绝域收紧到 $10.784$，差点漏判。',
      },
      {
        title: '例 2（陷阱：β 的定量计算与 α+β≠1）',
        stem:
          '接上例（$\\sigma_0=2$，$n=25$，$H_0:\\mu=10$ vs $H_1:\\mu\\gt10$，$\\alpha=0.05$），若真实 $\\mu_1=10.8$，求第二类错误概率 $\\beta$ 与功效 $1-\\beta$（已知 $\\Phi(-0.355)\\approx0.361$）。',
        wrong:
          '直接写 $\\beta=1-\\alpha=0.95$；或按 $H_0$ 下的分布算「接受 $H_0$」的概率 $0.95$。两者都错：$\\beta$ 必须在<b>真实参数 $\\mu_1$</b> 下计算。',
        steps: [
          '拒绝域 $\\bar X\\gt10.658$，接受域为 $\\bar X\\le10.658$。',
          '在真实 $\\mu_1=10.8$ 下 $\\bar X\\sim N(10.8,\\ 0.4^2)$，标准化：$\\dfrac{10.658-10.8}{0.4}=-0.355$。',
          '$\\beta=P_{\\mu_1}(\\bar X\\le10.658)=\\Phi(-0.355)\\approx0.361$；与通式 $\\Phi\\left(z_\\alpha-\\dfrac{\\mu_1-\\mu_0}{\\sigma_0/\\sqrt n}\\right)=\\Phi(1.645-2)=\\Phi(-0.355)$ 一致。',
          '功效 $1-\\beta\\approx0.639$；显然 $\\alpha+\\beta=0.05+0.361\\ne1$。',
        ],
        result: '$\\beta\\approx0.361$，功效 $\\approx0.639$；$\\alpha$ 与 $\\beta$ 不互补。',
        note: '算 β 的三步：写出拒绝域 → 换到真实参数下标准化 → 查 $\\Phi$。临界值不变，变的只是分布中心。',
      },
      {
        title: '例 3（对偶性：区间与检验是同一件事）',
        stem:
          '$\\sigma$ 已知，$H_0:\\mu=\\mu_0$ vs $H_1:\\mu\\ne\\mu_0$，水平 $\\alpha$。说明为什么「$\\mu_0$ 落在置信度 $1-\\alpha$ 的置信区间内」等价于「不拒绝 $H_0$」，并解释由此得到的表述规范。',
        steps: [
          '双侧拒绝域 $|Z|=\\left|\\dfrac{\\bar X-\\mu_0}{\\sigma/\\sqrt n}\\right|\\gt z_{\\alpha/2}$，不拒绝即 $\\left|\\bar X-\\mu_0\\right|\\le z_{\\alpha/2}\\dfrac{\\sigma}{\\sqrt n}$。',
          '把不等式对 $\\mu_0$ 反解：$\\mu_0\\in\\left[\\bar X-z_{\\alpha/2}\\dfrac{\\sigma}{\\sqrt n},\\ \\bar X+z_{\\alpha/2}\\dfrac{\\sigma}{\\sqrt n}\\right]$，正是 $\\mu$ 的 $1-\\alpha$ 置信区间。',
          '故置信区间就是「所有不会被拒绝的 $\\mu_0$ 的集合」，二者是同一枚硬币的两面（单侧检验对应单侧置信限）。',
          '由于区间只是「未被拒绝」的参数集合，不拒绝 $H_0$ 时规范表述是<b>没有充分证据拒绝 $H_0$</b>，而不是「$H_0$ 成立的概率为 $1-\\alpha$」。',
        ],
        result: '不拒绝 ⟺ $\\mu_0$ 在 $1-\\alpha$ 置信区间内；结论只能写「证据不足」，不能写「证明 $H_0$ 为真」。',
        note: '把这条与 lsn-esttest 的「置信度不是参数落在区间内的概率」并读，两条是同一个频率学派立场。',
      },
    ],
    practice: [
      {
        id: `${LSN_TESTADV}-p1`,
        ...q(LSN_TESTADV, 1),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '在显著性检验中，若 $H_1:\\mu\\gt\\mu_0$，$\\sigma$ 已知，$\\alpha=0.05$，则拒绝域为（　）',
        options: { A: '$Z\\gt z_{0.05}$', B: '$Z\\gt z_{0.025}$', C: '$|Z|\\gt z_{0.025}$', D: '$Z\\lt-z_{0.05}$' },
        answer: 'A',
        explanation: '右侧检验拒绝域在右尾，用上侧 $\\alpha$ 分位数 $z_{0.05}$；双侧才用 $z_{\\alpha/2}$。',
        score: 5,
      },
      {
        id: `${LSN_TESTADV}-p2`,
        ...q(LSN_TESTADV, 2),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '关于两类错误，下列说法正确的是（　）',
        options: {
          A: '$\\alpha+\\beta=1$',
          B: '$\\beta$ 是与真实参数无关的常数',
          C: '样本量固定时，减小 $\\alpha$ 会使 $\\beta$ 增大',
          D: '不拒绝 $H_0$ 说明 $H_0$ 一定为真',
        },
        answer: 'C',
        explanation:
          '$\\alpha\\downarrow$ ⇒ 拒绝域缩小 ⇒ 在 $H_1$ 下「接受」的概率 $\\beta\\uparrow$；$\\beta$ 依赖真实 $\\theta$，$\\alpha+\\beta\\ne1$；不拒绝只表示证据不足。',
        score: 5,
      },
      {
        id: `${LSN_TESTADV}-p3`,
        ...q(LSN_TESTADV, 3),
        paper: '数学一',
        subject: '概率统计',
        type: 'blank',
        stem: '某检验的功效函数 $\\pi(\\theta)=P_\\theta(\\text{拒绝}H_0)$，在 $H_0$ 上 $\\pi(\\theta_0)=\\alpha$；在 $H_1$ 上 $\\pi(\\theta)=\\underline{\\quad}$',
        blanks: [{ answer: '1-β(θ)', accept: ['1-β', '1-beta', '1-β(θ)', '1-\\beta'] }],
        explanation: '$\\beta(\\theta)=P_\\theta(\\text{接受}H_0\\mid H_1\\text{真})$，故 $\\pi=1-\\beta(\\theta)$。',
        score: 5,
      },
      {
        id: `${LSN_TESTADV}-p4`,
        ...q(LSN_TESTADV, 4),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '其他条件不变，要同时减小第一类错误概率 $\\alpha$ 与第二类错误概率 $\\beta$，应当（　）',
        options: { A: '增大样本量 $n$', B: '减小显著性水平 $\\alpha$', C: '增大显著性水平 $\\alpha$', D: '把双侧检验改成单侧检验' },
        answer: 'A',
        explanation: '只有增大 $n$ 使 $\\bar X$ 的方差 $\\sigma^2/n$ 变小，才能同时收窄两类错误；B、C 都是此消彼长，D 只改变检验方向。',
        score: 5,
      },
      {
        id: `${LSN_TESTADV}-p5`,
        ...q(LSN_TESTADV, 5),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '水平 $\\alpha$ 的双侧检验 $H_0:\\mu=\\mu_0$ 未被拒绝，则一定有（　）',
        options: {
          A: '$\\mu_0$ 落在置信度 $1-\\alpha$ 的双侧置信区间内',
          B: '$\\mu$ 落在该区间内的概率为 $1-\\alpha$',
          C: '$H_0$ 为真的概率不小于 $1-\\alpha$',
          D: '$\\mu=\\mu_0$',
        },
        answer: 'A',
        explanation: '检验与置信区间的对偶性；B 把参数当随机变量，C 把频率学派水平当后验概率，D 把「证据不足」当成「相等」，都是概念错。',
        score: 5,
      },
    ],
  },

  // ----------------------------------------------------------
  // 四、条件分布、条件期望与全期望公式
  // ----------------------------------------------------------
  {
    id: LSN_CONDEXP,
    title: '条件分布、条件期望与全期望公式',
    paper: '数学一',
    subject: '概率统计',
    level: '高频大题',
    goal: '会写条件密度、分清 E(Y|X=x) 与 E(Y|X)、会用全期望与全方差拆复合分布',
    intro: [
      '条件分布由联合与边缘「除」出来：二维连续型在 $X=x$ 下 $$f_{Y\\mid X}(y\\mid x)=\\frac{f(x,y)}{f_X(x)}\\quad(f_X(x)\\gt0)$$ 离散型换成分布律 $P(Y=y_j\\mid X=x_i)=\\dfrac{p_{ij}}{p_{i\\cdot}}$。注意 <b>$x$ 是已给定的值</b>，分母是<b>条件变量</b> $X$ 的边缘密度；$f_{Y|X}(\\cdot\\mid x)$ 作为 $y$ 的函数满足密度的一切性质（非负、积分为 1）。',
      '条件期望 $$E(Y\\mid X=x)=\\int_{-\\infty}^{+\\infty}y\\,f_{Y\\mid X}(y\\mid x)\\,\\mathrm{d}y$$ 是 $x$ 的<b>确定性函数</b>。把 $x$ 换回随机变量 $X$，得到 $E(Y\\mid X)$ —— 它是 $X$ 的函数，因而<b>是随机变量</b>，可以对它再取期望、求方差。这个「数是函数、函数再变随机变量」的两级跳是全场最关键的区分，也是绝大多数错误的来源。',
      '<b>全期望公式（迭代期望）</b> $$E\\big[E(Y\\mid X)\\big]=E(Y)$$ 证明只需交换积分次序： $\\int\\!\\left[\\int y f_{Y|X}(y|x)\\,\\mathrm{d}y\\right]f_X(x)\\,\\mathrm{d}x=\\iint y f(x,y)\\,\\mathrm{d}x\\mathrm{d}y=E(Y)$。它就是全概率公式在期望上的版本；离散型写成 $E(Y)=\\sum\\limits_i P(X=x_i)\\,E(Y\\mid X=x_i)$，做题时就是「先按 $X$ 分组、组内求平均、再按组概率加权」。',
      '<b>全方差公式</b>把波动拆成两层： $$D(Y)=E\\big[D(Y\\mid X)\\big]+D\\big[E(Y\\mid X)\\big]$$ 其中 $D(Y\\mid X)=E(Y^2\\mid X)-[E(Y\\mid X)]^2$。第一项是「组内平均波动」，第二项是「组间均值波动」（由 $X$ 的随机性带来）。证法是把 $E(Y^2)=E[E(Y^2|X)]$ 代入 $D(Y)=E(Y^2)-[E(Y)]^2$，再把 $E[E(Y^2|X)]$ 拆成 $E[D(Y|X)]+E\\{[E(Y|X)]^2\\}$。',
      '与既有卡的衔接：条件期望把 lsn-rv2 的「联合 → 边缘 → 独立」和 lsn-numfeat 的「期望线性」接成一条链。若 $X,Y$ <b>独立</b>，则 $f_{Y|X}=f_Y$、$E(Y\\mid X)=E(Y)$ 退化为常数，全方差公式第二项为 0 —— 所以条件期望真正有用的场合恰恰是<b>不独立</b>；它也是求「随机个数之和」「随机参数下的分布」这类复合随机变量题的标准工具。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>工具</th><th>结论</th></tr>',
      '<tr><td>条件密度</td><td>$f_{Y\\mid X}(y\\mid x)=\\dfrac{f(x,y)}{f_X(x)}$，$f_X(x)\\gt0$</td></tr>',
      '<tr><td>条件分布律</td><td>$P(Y=y_j\\mid X=x_i)=\\dfrac{p_{ij}}{p_{i\\cdot}}$</td></tr>',
      '<tr><td>条件期望</td><td>$E(Y\\mid X=x)=\\int y f_{Y\\mid X}(y\\mid x)\\,\\mathrm{d}y$，是 $x$ 的函数</td></tr>',
      '<tr><td>全期望</td><td>$E\\big[E(Y\\mid X)\\big]=E(Y)$</td></tr>',
      '<tr><td>全方差</td><td>$D(Y)=E\\big[D(Y\\mid X)\\big]+D\\big[E(Y\\mid X)\\big]$</td></tr>',
      '<tr><td>独立退化</td><td>独立时 $f_{Y\\mid X}=f_Y$，$E(Y\\mid X)=E(Y)$ 为常数</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '①把 $E(Y\\mid X)$ 当常数（它是随机变量，只有 $E(Y\\mid X=x)$ 才是数）；②条件密度分母写成 $f_Y(y)$ —— 必须除以<b>条件变量</b>的边缘；③全期望写成 $E[E(X\\mid Y)]=E(Y)$（外层期望永远等于被求期望的那个变量）；④在 $f_X(x)=0$ 处谈条件密度（零测集不影响积分，但表达式无定义）；⑤漏掉全方差的第二项，只写 $E[D(Y|X)]$ —— 组间波动常被忽略。',
    examples: [
      {
        title: '例 1（基础：由联合密度求条件密度与条件期望）',
        stem:
          '设 $(X,Y)$ 的联合密度 $f(x,y)=2$（$0\\lt y\\lt x\\lt1$），其他处为 0。求 $f_{Y|X}(y\\mid x)$ 与 $E(Y\\mid X=x)$，并用全期望公式求 $E(Y)$。',
        steps: [
          '先求边缘：$f_X(x)=\\displaystyle\\int_0^{x}2\\,\\mathrm{d}y=2x$（$0\\lt x\\lt1$）。',
          '条件密度 $f_{Y|X}(y\\mid x)=\\dfrac{2}{2x}=\\dfrac1x$（$0\\lt y\\lt x$），即给定 $X=x$ 时 $Y\\sim U(0,x)$。',
          '$E(Y\\mid X=x)=\\displaystyle\\int_0^{x}y\\cdot\\frac1x\\,\\mathrm{d}y=\\frac{x}{2}$。',
          '全期望：$E(Y)=E\\left(\\dfrac{X}{2}\\right)=\\dfrac12\\displaystyle\\int_0^1 x\\cdot2x\\,\\mathrm{d}x=\\dfrac12\\cdot\\dfrac23=\\dfrac13$。',
        ],
        result: '$f_{Y|X}(y\\mid x)=\\dfrac1x\\ (0\\lt y\\lt x)$，$E(Y\\mid X=x)=\\dfrac{x}{2}$，$E(Y)=\\dfrac13$。',
        note: '支撑集非矩形 ⇒ 必不独立（lsn-rv2 的结论），也正说明为什么条件期望在这里有用。',
      },
      {
        title: '例 2（陷阱：E(Y|X) 是随机变量）',
        stem:
          '接上例，判断下列说法：①$E(Y\\mid X)$ 是常数 $\\dfrac13$；②$D[E(Y\\mid X)]=0$；③$E[E(Y\\mid X)]=E(Y\\mid X)$。逐一辨析。',
        wrong:
          '把 $E(Y\\mid X)$ 与 $E(Y)$ 混为一谈，于是三条全判对。实际上 $E(Y\\mid X)=\\dfrac{X}{2}$ 随样本点变化，是 $X$ 的函数。',
        steps: [
          '$E(Y\\mid X)=\\dfrac{X}{2}$，是随机变量而非数；$E(Y)=\\dfrac13$ 才是常数。故①错。',
          '$D[E(Y\\mid X)]=D\\left(\\dfrac{X}{2}\\right)=\\dfrac{D(X)}{4}$。由 $E(X)=\\dfrac23$、$E(X^2)=\\dfrac12$ 得 $D(X)=\\dfrac1{18}$，故 $D[E(Y\\mid X)]=\\dfrac1{72}\\gt0$。②错。',
          '$E[E(Y\\mid X)]=E(Y)=\\dfrac13$，是把随机变量取期望后得到的数，不等于 $E(Y\\mid X)$ 本身。③错。',
          '正确关系只有全期望公式 $E[E(Y\\mid X)]=E(Y)$ 与全方差公式 $D(Y)=E[D(Y\\mid X)]+D[E(Y\\mid X)]$。',
        ],
        result: '三条全错；$E(Y\\mid X)=X/2$ 是随机变量，$E[E(Y\\mid X)]=1/3$ 是常数。',
        note: '写法上带具体值 $X=x$ 的是数，带回 $X$ 的是随机变量 —— 一眼区分。',
      },
      {
        title: '例 3（全期望 + 全方差：随机参数下的均匀分布）',
        stem:
          '设 $X\\sim U(0,1)$，给定 $X=x$ 时 $Y\\sim U(0,x)$。用全期望与全方差公式求 $E(Y)$ 与 $D(Y)$，并用 $E(Y^2)$ 独立验算。',
        steps: [
          '组内：$E(Y\\mid X)=\\dfrac{X}{2}$，$D(Y\\mid X)=\\dfrac{X^2}{12}$，$E(Y^2\\mid X)=\\dfrac{X^2}{3}$。',
          '全期望：$E(Y)=E\\left(\\dfrac{X}{2}\\right)=\\dfrac12\\cdot\\dfrac12=\\dfrac14$。',
          '全方差第一项 $E[D(Y\\mid X)]=E\\left(\\dfrac{X^2}{12}\\right)=\\dfrac{1}{12}\\cdot\\dfrac13=\\dfrac1{36}$；第二项 $D[E(Y\\mid X)]=D\\left(\\dfrac X2\\right)=\\dfrac{1}{4}\\cdot\\dfrac1{12}=\\dfrac1{48}$。',
          '$D(Y)=\\dfrac1{36}+\\dfrac1{48}=\\dfrac{7}{144}$。验算：$E(Y^2)=E\\left(\\dfrac{X^2}{3}\\right)=\\dfrac19$，$D(Y)=\\dfrac19-\\left(\\dfrac14\\right)^2=\\dfrac{16-9}{144}=\\dfrac7{144}$，吻合。',
        ],
        result: '$E(Y)=\\dfrac14$，$D(Y)=\\dfrac7{144}$；两种算法一致。',
        note: '若漏掉第二项 $1/48$，会误答 $1/36$ —— 组间波动正是条件化方法最容易丢的一块。',
      },
    ],
    practice: [
      {
        id: `${LSN_CONDEXP}-p1`,
        ...q(LSN_CONDEXP, 1),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '条件密度的正确写法是（　）',
        options: {
          A: '$f_{Y\\mid X}(y\\mid x)=\\dfrac{f(x,y)}{f_X(x)}$',
          B: '$f_{Y\\mid X}(y\\mid x)=\\dfrac{f(x,y)}{f_Y(y)}$',
          C: '$f_{Y\\mid X}(y\\mid x)=f(x,y)$',
          D: '$f_{Y\\mid X}(y\\mid x)=f_X(x)f_Y(y)$',
        },
        answer: 'A',
        explanation: '必须除以条件变量的边缘密度 $f_X(x)$（要求 $f_X(x)\\gt0$），D 是独立时的联合密度。',
        score: 5,
      },
      {
        id: `${LSN_CONDEXP}-p2`,
        ...q(LSN_CONDEXP, 2),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '关于 $E(Y\\mid X)$，下列正确的是（　）',
        options: {
          A: '它是一个常数',
          B: '它是 $X$ 的函数，因而是随机变量',
          C: '$E[E(Y\\mid X)]=E(Y\\mid X)$',
          D: '$E[E(X\\mid Y)]=E(Y)$',
        },
        answer: 'B',
        explanation: '$E(Y\\mid X=x)$ 是 $x$ 的函数（数），把 $x$ 换回 $X$ 得到随机变量；$E[E(Y\\mid X)]=E(Y)$ 是常数，全期望外层永远等于被求期望的变量。',
        score: 5,
      },
      {
        id: `${LSN_CONDEXP}-p3`,
        ...q(LSN_CONDEXP, 3),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '全方差公式的正确形式是（　）',
        options: {
          A: '$D(Y)=E[D(Y\\mid X)]$',
          B: '$D(Y)=D[E(Y\\mid X)]$',
          C: '$D(Y)=E[D(Y\\mid X)]+D[E(Y\\mid X)]$',
          D: '$D(Y)=E[D(Y\\mid X)]-D[E(Y\\mid X)]$',
        },
        answer: 'C',
        explanation: '组内平均波动加组间均值波动；独立时 $E(Y\\mid X)$ 为常数，第二项才为 0。',
        score: 5,
      },
      {
        id: `${LSN_CONDEXP}-p4`,
        ...q(LSN_CONDEXP, 4),
        paper: '数学一',
        subject: '概率统计',
        type: 'blank',
        stem: '设 $X\\sim U(0,1)$，给定 $X=x$ 时 $Y\\sim U(0,x)$，则 $E(Y)=\\underline{\\quad}$',
        blanks: [{ answer: '1/4', accept: ['0.25', '0.250', '1/4'] }],
        explanation: '$E(Y\\mid X)=X/2$，全期望给 $E(Y)=E(X)/2=1/4$。',
        score: 5,
      },
      {
        id: `${LSN_CONDEXP}-p5`,
        ...q(LSN_CONDEXP, 5),
        paper: '数学一',
        subject: '概率统计',
        type: 'single',
        stem: '若 $X$ 与 $Y$ 独立，则（　）',
        options: {
          A: '$E(Y\\mid X)$ 仍随 $X$ 变化',
          B: '$f_{Y\\mid X}(y\\mid x)=f_Y(y)$，$E(Y\\mid X)=E(Y)$ 为常数',
          C: '$D[E(Y\\mid X)]=D(Y)$',
          D: '$E[E(Y\\mid X)]$ 无定义',
        },
        answer: 'B',
        explanation: '独立时条件分布等于边缘分布，条件期望退化为常数 $E(Y)$，故 $D[E(Y\\mid X)]=0$；全期望仍成立。',
        score: 5,
      },
    ],
  },
]
