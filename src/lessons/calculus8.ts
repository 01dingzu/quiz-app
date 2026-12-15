import type { Lesson } from './shared'
import { q } from './shared'

// ============================================================
// 高等数学 · 曲线曲面积分深化系列（数一专有）
//
// 既有 lsn-mint（calculus4.ts）是一张速查总卡：格林 / 高斯 / 斯托克斯
// 三个公式 + 5 道例题（含奇点的 2π、不含原点的 0、常数差值=面积、
// 补线顺时针、斯托克斯换平面片），练习题 8 道。它把「公式与方向」讲清了，
// 但下面四块仍然空着：
//   ① 第一类曲线积分的参数化与对称性、两类曲线积分的相互转化、
//      路径无关的四条等价刻画与原函数（全微分求积）
//   ② 两类曲面积分的投影法与对称性、高斯公式的补面技巧、散度为常数
//   ③ 复连通区域的格林公式与「挖去奇点」的一般方法、旋度与换面、
//      梯度场无旋 → 空间路径无关
//   ④ 场论三量（梯度 / 散度 / 旋度）与两个恒等式
//
// 本文件按「曲线 → 曲面 → 公式深水区」补三张，与 lsn-mint 互补：
// 那张当速查中枢，这三张负责讲透方法。练习题全部原创变式。
// ============================================================

const LSN_CI = 'lsn-ci-two'
const LSN_SI = 'lsn-si-gauss'
const LSN_FIELD = 'lsn-field-adv'

export const CALCULUS8_LESSONS: Lesson[] = [
  // ----------------------------------------------------------
  // 一、两类曲线积分与路径无关
  // ----------------------------------------------------------
  {
    id: LSN_CI,
    title: '两类曲线积分与路径无关',
    paper: '数学一',
    subject: '高等数学',
    level: '高频选择填空',
    goal: '两类积分会用参数化与对称性算，能互相转化，会凑全微分求原函数',
    intro: [
      '<b>第一类</b>（对弧长）$\\int_L f\\,\\mathrm{d}s$ 是标量积分，与 $L$ 的方向无关。计算一律靠参数化：$x=x(t),y=y(t)$，$\\mathrm{d}s=\\sqrt{x\'^2+y\'^2}\\,\\mathrm{d}t$，且因 $\\mathrm{d}s>0$，<b>积分下限必须小于上限</b>。奇偶对称性与轮换对称性能砍掉一半计算量。',
      '<b>第二类</b>（对坐标）$\\int_L P\\mathrm{d}x+Q\\mathrm{d}y$ 与方向有关，反向整体变号。参数化时把 $x(t),y(t)$ 与 $\\mathrm{d}x=x\'\\mathrm{d}t,\\mathrm{d}y=y\'\\mathrm{d}t$ 直接代入，上下限按<b>起点到终点</b>写。',
      '两类之间的桥：$\\int_L P\\mathrm{d}x+Q\\mathrm{d}y=\\int_L(P\\cos\\alpha+Q\\cos\\beta)\\,\\mathrm{d}s$，其中 $(\\cos\\alpha,\\cos\\beta)$ 是<b>与 L 指定方向一致</b>的单位切向量；空间情形再加 $R\\cos\\gamma$。由此能解释「第一类反向不变、第二类反向变号」这个不对称。',
      '路径无关的四条等价刻画（$D$ 单连通、$P,Q$ 有连续偏导）：$\\oint_L P\\mathrm{d}x+Q\\mathrm{d}y=0$；积分只与起终点有关；$P\\mathrm{d}x+Q\\mathrm{d}y$ 是某函数 $u$ 的全微分；<b>$Q_x=P_y$ 在 $D$ 内处处成立</b>。此时 $\\int_A^B=u(B)-u(A)$，即广义牛顿–莱布尼茨公式。',
      '求原函数两法：沿折线积分 $u(x,y)=\\int_{x_0}^{x}P(t,y_0)\\mathrm{d}t+\\int_{y_0}^{y}Q(x,s)\\mathrm{d}s$（也可先竖后横），或<b>凑全微分</b> —— 对 $u_x=P$ 偏积分得 $u=\\int P\\,\\mathrm{d}x+\\varphi(y)$，再由 $u_y=Q$ 定出 $\\varphi(y)$。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>项目</th><th>公式 / 结论</th></tr>',
      '<tr><td>第一类参数化</td><td>$\\int_L f\\,\\mathrm{d}s=\\int_a^b f(x(t),y(t))\\sqrt{x\'^2+y\'^2}\\,\\mathrm{d}t$，$a<b$</td></tr>',
      '<tr><td>第二类参数化</td><td>$\\int_L P\\mathrm{d}x+Q\\mathrm{d}y=\\int_{t_A}^{t_B}(Px\'+Qy\')\\,\\mathrm{d}t$</td></tr>',
      '<tr><td>两类转化</td><td>$P\\mathrm{d}x+Q\\mathrm{d}y=(P\\cos\\alpha+Q\\cos\\beta)\\mathrm{d}s$</td></tr>',
      '<tr><td>路径无关判据</td><td>单连通域内 $Q_x=P_y$</td></tr>',
      '<tr><td>原函数（折线）</td><td>$u=\\int_{x_0}^{x}P(t,y_0)\\mathrm{d}t+\\int_{y_0}^{y}Q(x,s)\\mathrm{d}s$</td></tr>',
      '<tr><td>广义牛–莱</td><td>$\\int_A^B P\\mathrm{d}x+Q\\mathrm{d}y=u(B)-u(A)$</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '<b>第一类把上限写得小于下限</b>（$\\mathrm{d}s>0$ 强制上限大于下限，这是它和第二类最容易混的地方）；两类转化时取了与 $L$ 方向相反的单位切向量，导致符号错；把「反向变号」套到第一类；<b>忽略单连通条件</b> —— $\\frac{x\\mathrm{d}y-y\\mathrm{d}x}{x^2+y^2}$ 在去心平面上处处有 $Q_x=P_y$，但绕原点一圈仍得 $2\\pi$，并不路径无关；凑全微分时把「常数」写成常数而不是 $y$ 的函数 $\\varphi(y)$。',
    examples: [
      {
        title: '例 1（基础：同一条曲线，两类对比）',
        stem: '设 $L$ 为 $x^2+y^2=1$ 上从 $(1,0)$ 到 $(0,1)$ 的第一象限圆弧，求 $\\int_L xy\\,\\mathrm{d}s$ 与 $\\int_L y\\,\\mathrm{d}x-x\\,\\mathrm{d}y$。',
        steps: [
          '参数化 $x=\\cos t,\\ y=\\sin t$，$t:0\\to\\dfrac\\pi2$，此时 $\\mathrm{d}s=\\sqrt{\\sin^2t+\\cos^2t}\\,\\mathrm{d}t=\\mathrm{d}t$。',
          '第一类：$\\displaystyle\\int_0^{\\pi/2}\\cos t\\sin t\\,\\mathrm{d}t=\\frac12\\sin^2t\\Big|_0^{\\pi/2}=\\frac12$。',
          '第二类：$\\mathrm{d}x=-\\sin t\\,\\mathrm{d}t$，$\\mathrm{d}y=\\cos t\\,\\mathrm{d}t$，被积式 $=\\sin t(-\\sin t)-\\cos t(\\cos t)=-1$，故积分 $=-\\dfrac\\pi2$。',
          '若把 $L$ 反向（从 $(0,1)$ 到 $(1,0)$）：第一类仍是 $\\frac12$，第二类变 $+\\frac\\pi2$。',
        ],
        result: '$\\int_L xy\\,\\mathrm{d}s=\\dfrac12$；$\\int_L y\\,\\mathrm{d}x-x\\,\\mathrm{d}y=-\\dfrac\\pi2$。',
        note: '两类积分的方向敏感性不同，根源是 $\\mathrm{d}s$ 恒正而 $\\mathrm{d}x,\\mathrm{d}y$ 带方向。',
      },
      {
        title: '例 2（提速：被积函数在曲线上为常数 + 奇对称）',
        stem: '设 $L$ 为圆周 $x^2+y^2=1$，计算 $\\displaystyle\\oint_L (x^2+y^2+x)\\,\\mathrm{d}s$。',
        steps: [
          '在 $L$ 上恒有 $x^2+y^2=1$，故第一部分 $\\oint_L 1\\,\\mathrm{d}s=$ 圆周长 $=2\\pi$。',
          '第二部分 $\\oint_L x\\,\\mathrm{d}s$：被积函数关于 $x$ 为奇函数、曲线关于 $y$ 轴对称，故为 $0$。',
          '相加得 $2\\pi$。',
        ],
        result: '$2\\pi$。',
        note: '第一类曲线积分的对称性可以放心用（$\\mathrm{d}s$ 不带方向）；轮换对称还给出 $\\oint_L x^2\\mathrm{d}s=\\frac12\\oint_L(x^2+y^2)\\mathrm{d}s=\\pi$。',
      },
      {
        title: '例 3（全微分求积：凑原函数）',
        stem: '验证 $\\int_L (2xy+y^2)\\mathrm{d}x+(x^2+2xy)\\mathrm{d}y$ 与路径无关，并求从 $(0,0)$ 到 $(1,1)$ 的值。',
        wrong:
          '不加验证就直接沿直线 $y=x$ 硬算（本题侥幸对，但换成抽象 $P,Q$ 或换路径就失效）；或凑全微分时把 $\\varphi(y)$ 写成常数 $C$，导致 $u_y$ 对不上。',
        steps: [
          '$Q_x=2x+2y$，$P_y=2x+2y$，相等且在全平面（单连通）成立，故路径无关。',
          '凑全微分：由 $u_x=2xy+y^2$ 得 $u=x^2y+xy^2+\\varphi(y)$；再令 $u_y=x^2+2xy+\\varphi\'(y)=x^2+2xy$，得 $\\varphi\'(y)=0$，即 $\\varphi$ 为常数，取 $0$。',
          '故 $u=x^2y+xy^2$，积分 $=u(1,1)-u(0,0)=1+1=2$。',
          '折线法核对：$u=\\int_0^x P(t,0)\\mathrm{d}t+\\int_0^y Q(x,s)\\mathrm{d}s=0+\\int_0^y(x^2+2xs)\\mathrm{d}s=x^2y+xy^2$。',
        ],
        result: '路径无关，积分值为 $2$。',
        note: '空间版见「格林与斯托克斯的深水区」：把 $Q_x=P_y$ 换成 $\\operatorname{rot}\\vec F=\\vec0$，加上单连通同样路径无关。',
      },
    ],
    practice: [
      {
        id: `${LSN_CI}-p1`,
        ...q(LSN_CI, 1),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '把第一类曲线积分的积分路径方向反转，其值（　）',
        options: { A: '不变', B: '变号', C: '变为 2 倍', D: '无法确定' },
        answer: 'A',
        explanation:
          '$\\mathrm{d}s>0$ 与方向无关，第一类曲线积分是标量积分。变号的是第二类（对坐标）曲线积分。',
        score: 5,
      },
      {
        id: `${LSN_CI}-p2`,
        ...q(LSN_CI, 2),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '设 $L$ 为圆周 $x^2+y^2=1$，则 $\\displaystyle\\oint_L x\\,\\mathrm{d}s=$（　）',
        options: { A: '$0$', B: '$2\\pi$', C: '$\\pi$', D: '$1$' },
        answer: 'A',
        explanation: '被积函数关于 $x$ 为奇函数，曲线关于 $y$ 轴对称，第一类曲线积分由对称性得 $0$。',
        score: 5,
      },
      {
        id: `${LSN_CI}-p3`,
        ...q(LSN_CI, 3),
        paper: '数学一',
        subject: '高等数学',
        type: 'blank',
        stem: '设 $L$ 为圆周 $x^2+y^2=1$，则 $\\displaystyle\\oint_L (x^2+y^2)\\,\\mathrm{d}s=\\underline{\\quad}\\pi$',
        blanks: [{ answer: '2', accept: ['2.0'] }],
        explanation:
          '在 $L$ 上 $x^2+y^2\\equiv1$，故积分 $=1\\times$ 周长 $=2\\pi$，填 $2$。',
        score: 5,
      },
      {
        id: `${LSN_CI}-p4`,
        ...q(LSN_CI, 4),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '在单连通区域 $D$ 内，$P,Q$ 有连续偏导数，则 $\\int_L P\\mathrm{d}x+Q\\mathrm{d}y$ 与路径无关的充要条件是（　）',
        options: { A: '$Q_x=P_y$', B: '$P_x=Q_y$', C: '$P_x+Q_y=0$', D: '$P=Q$' },
        answer: 'A',
        explanation:
          '单连通 + $Q_x=P_y$ 等价于 $\\oint_L=0$、等价于存在原函数 $u$ 使 $\\mathrm{d}u=P\\mathrm{d}x+Q\\mathrm{d}y$。',
        score: 5,
      },
      {
        id: `${LSN_CI}-p5`,
        ...q(LSN_CI, 5),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '$\\displaystyle\\int_{(0,0)}^{(1,1)}(2xy+y^2)\\mathrm{d}x+(x^2+2xy)\\mathrm{d}y=$（　）',
        options: { A: '$2$', B: '$1$', C: '$3$', D: '$0$' },
        answer: 'A',
        explanation:
          '$Q_x=P_y=2x+2y$，原函数 $u=x^2y+xy^2$，积分 $=u(1,1)-u(0,0)=2$。',
        score: 5,
      },
    ],
  },

  // ----------------------------------------------------------
  // 二、两类曲面积分与高斯公式补面
  // ----------------------------------------------------------
  {
    id: LSN_SI,
    title: '两类曲面积分与高斯公式补面',
    paper: '数学一',
    subject: '高等数学',
    level: '高频大题',
    goal: '两类曲面积分会投影、会用对称性，高斯公式会补面并判奇点',
    intro: [
      '<b>第一类曲面积分</b> $\\iint_\\Sigma f\\,\\mathrm{d}S$ 与侧无关。投影法：若 $\\Sigma:z=z(x,y)$，则 $\\mathrm{d}S=\\sqrt{1+z_x^2+z_y^2}\\,\\mathrm{d}x\\,\\mathrm{d}y$，并把 $z=z(x,y)$ 代进被积函数，化为 $xy$ 平面上的二重积分。奇偶对称、轮换对称同样能砍计算量。',
      '<b>第二类曲面积分</b> $\\iint_\\Sigma P\\,\\mathrm{d}y\\,\\mathrm{d}z+Q\\,\\mathrm{d}z\\,\\mathrm{d}x+R\\,\\mathrm{d}x\\,\\mathrm{d}y$ 与侧有关，换侧全体变号。两条算法：按分量分别投影到对应坐标面并带侧符号，或统一写成向量式 $\\iint_\\Sigma\\vec F\\cdot\\vec n\\,\\mathrm{d}S$。',
      '两类之间的桥：$\\iint_\\Sigma P\\,\\mathrm{d}y\\,\\mathrm{d}z+Q\\,\\mathrm{d}z\\,\\mathrm{d}x+R\\,\\mathrm{d}x\\,\\mathrm{d}y=\\iint_\\Sigma(P\\cos\\alpha+Q\\cos\\beta+R\\cos\\gamma)\\mathrm{d}S$，方向余弦取<b>指定侧</b>的单位法向。对 $z=z(x,y)$ 取上侧时 $\\vec n\\,\\mathrm{d}S=(-z_x,-z_y,1)\\mathrm{d}x\\mathrm{d}y$。',
      '<b>高斯公式</b> $\\oiint_\\Sigma\\vec F\\cdot\\mathrm{d}\\vec S=\\iiint_\\Omega\\operatorname{div}\\vec F\\,\\mathrm{d}v$，$\\operatorname{div}\\vec F=P_x+Q_y+R_z$；条件是 $\\Sigma$ 为闭曲面且取<b>外侧</b>、$\\Omega$ 内偏导连续。曲面不闭就<b>补面</b>：加上 $\\Sigma_1$ 凑成闭曲面，写成 $\\oiint=\\iint_\\Sigma+\\iint_{\\Sigma_1}$ 再移项；补面片的侧必须与闭曲面外侧一致。',
      '三条提速结论：$\\operatorname{div}\\vec F$ 恒为常数 $k$ 时结果 $=k\\cdot V_\\Omega$；被积函数在 $\\Sigma$ 上恒为常数 $c$ 时第一类积分 $=c\\cdot S_\\Sigma$；封闭曲面上的轮换对称给出 $\\oiint_\\Sigma x^2\\mathrm{d}S=\\frac13\\oiint_\\Sigma(x^2+y^2+z^2)\\mathrm{d}S$。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>项目</th><th>公式 / 结论</th></tr>',
      '<tr><td>第一类投影</td><td>$\\mathrm{d}S=\\sqrt{1+z_x^2+z_y^2}\\,\\mathrm{d}x\\,\\mathrm{d}y$</td></tr>',
      '<tr><td>第二类向量式</td><td>$\\iint_\\Sigma\\vec F\\cdot\\vec n\\,\\mathrm{d}S=\\iint_\\Sigma(P\\cos\\alpha+Q\\cos\\beta+R\\cos\\gamma)\\mathrm{d}S$</td></tr>',
      '<tr><td>上侧的法向面积元</td><td>$\\vec n\\,\\mathrm{d}S=(-z_x,-z_y,1)\\mathrm{d}x\\mathrm{d}y$</td></tr>',
      '<tr><td>高斯公式</td><td>$\\oiint_\\Sigma=\\iiint_\\Omega(P_x+Q_y+R_z)\\mathrm{d}v$（外侧）</td></tr>',
      '<tr><td>补面移项</td><td>$\\iint_\\Sigma=\\iiint_\\Omega\\operatorname{div}\\vec F\\,\\mathrm{d}v-\\iint_{\\Sigma_1}$</td></tr>',
      '<tr><td>常数散度</td><td>$\\operatorname{div}\\vec F\\equiv k\\Rightarrow \\oiint_\\Sigma=k\\,V_\\Omega$</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '<b>补面后忘记减补面片上的积分，或补面片侧取反</b>，是高斯公式丢分第一名；曲面取内侧时全体变号；被积函数在 $\\Omega$ 内有奇点（典型 $\\frac{\\vec r}{r^3}$）时不能直接用高斯，需挖去小球，此时散度为 $0$ 但通量不为 $0$；误以为第一类曲面积分也按侧变号；投影 $R\\,\\mathrm{d}x\\mathrm{d}y$ 项时只按 $z$ 的正负定符号，而忽略题目给的「上侧 / 下侧」。',
    examples: [
      {
        title: '例 1（基础：补面 + 常数散度 = 体积）',
        stem: '计算 $\\displaystyle\\iint_\\Sigma x\\,\\mathrm{d}y\\,\\mathrm{d}z+y\\,\\mathrm{d}z\\,\\mathrm{d}x+z\\,\\mathrm{d}x\\,\\mathrm{d}y$，$\\Sigma$ 为锥面 $z=\\sqrt{x^2+y^2}\\ (0\\le z\\le1)$ 的<b>下侧</b>。',
        steps: [
          '$\\Sigma$ 不闭。补平面片 $\\Sigma_1:z=1,\\ x^2+y^2\\le1$，取<b>上侧</b>，与锥面下侧共同构成锥体的边界外侧。',
          '$\\operatorname{div}\\vec F=1+1+1=3$，锥体体积 $V=\\frac13\\pi\\cdot1^2\\cdot1=\\frac\\pi3$，故 $\\oiint=3V=\\pi$。',
          '算补面片：$\\Sigma_1$ 上法向 $(0,0,1)$，只有 $R\\,\\mathrm{d}x\\mathrm{d}y$ 项非零，且上侧取正，故 $\\iint_{\\Sigma_1}1\\,\\mathrm{d}x\\mathrm{d}y=\\pi$。',
          '移项得原积分 $=\\pi-\\pi=0$。',
        ],
        result: '$0$。',
        note: '核对：锥面下侧法向为 $(x/r,\\ y/r,\\ -1)$，$\\vec F\\cdot\\vec n=\\frac{x^2+y^2}{r}-z=r-r=0$，直接算也是 $0$。补面片侧取错会得 $2\\pi$。',
      },
      {
        title: '例 2（第一类曲面积分：常数 + 轮换对称）',
        stem: '设 $\\Sigma$ 为球面 $x^2+y^2+z^2=a^2$，计算 $\\displaystyle\\oiint_\\Sigma (x^2+y^2+z^2+x)\\,\\mathrm{d}S$，并求 $\\displaystyle\\oiint_\\Sigma x^2\\,\\mathrm{d}S$。',
        steps: [
          '在 $\\Sigma$ 上 $x^2+y^2+z^2\\equiv a^2$，故第一部分 $=a^2\\cdot S_\\Sigma=a^2\\cdot4\\pi a^2=4\\pi a^4$。',
          '$\\oiint_\\Sigma x\\,\\mathrm{d}S=0$（关于 $x$ 奇对称）。',
          '由轮换对称 $\\oiint_\\Sigma x^2\\mathrm{d}S=\\oiint_\\Sigma y^2\\mathrm{d}S=\\oiint_\\Sigma z^2\\mathrm{d}S$，三者之和为 $4\\pi a^4$，故每一项 $=\\frac{4\\pi a^4}{3}$。',
        ],
        result: '原式 $=4\\pi a^4$；$\\oiint_\\Sigma x^2\\,\\mathrm{d}S=\\dfrac{4\\pi a^4}{3}$。',
        note: '轮换对称只在曲面本身关于 $x,y,z$ 对称时成立；被积函数在曲面上恒为常数时，第一类积分直接等于常数乘面积。',
      },
      {
        title: '例 3（陷阱：奇点在内部，散度为 0 但通量不为 0）',
        stem: '计算 $\\displaystyle\\oiint_\\Sigma\\frac{x\\,\\mathrm{d}y\\,\\mathrm{d}z+y\\,\\mathrm{d}z\\,\\mathrm{d}x+z\\,\\mathrm{d}x\\,\\mathrm{d}y}{(x^2+y^2+z^2)^{3/2}}$，$\\Sigma$ 为球面 $x^2+y^2+z^2=1$ 取外侧。',
        wrong:
          '算出 $\\operatorname{div}\\left(\\frac{\\vec r}{r^3}\\right)=0$ 后直接套高斯公式得 $0$。原点是奇点且位于 $\\Omega$ 内部，不满足「$\\Omega$ 内偏导连续」，不能直接套。',
        steps: [
          '在 $\\Sigma$ 上 $r=1$，外法向 $\\vec n=\\frac{\\vec r}{r}=\\vec r$，故 $\\vec F\\cdot\\vec n=\\frac{\\vec r}{r^3}\\cdot\\frac{\\vec r}{r}=\\frac{1}{r^2}=1$。',
          '于是积分 $=\\oiint_\\Sigma 1\\,\\mathrm{d}S=S_\\Sigma=4\\pi$。',
          '一般结论：包围原点的任一闭曲面外侧通量恒为 $4\\pi$；不包围原点则为 $0$（此时可用高斯，或被积场在内部无奇点且散度为 $0$）。',
        ],
        result: '$4\\pi$。',
        note: '与平面情形 $\\oint\\frac{x\\mathrm{d}y-y\\mathrm{d}x}{x^2+y^2}=2\\pi$ 是同一族结论，标准处理是「挖去小球 / 小圆」，见「格林与斯托克斯的深水区」。',
      },
    ],
    practice: [
      {
        id: `${LSN_SI}-p1`,
        ...q(LSN_SI, 1),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '把第一类曲面积分的曲面侧反转，其值（　）',
        options: { A: '不变', B: '变号', C: '变为 2 倍', D: '无法确定' },
        answer: 'A',
        explanation: '$\\mathrm{d}S>0$ 与侧无关；变号的是第二类（对坐标）曲面积分。',
        score: 5,
      },
      {
        id: `${LSN_SI}-p2`,
        ...q(LSN_SI, 2),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '设 $\\Sigma$ 为球面 $x^2+y^2+z^2=1$，则 $\\displaystyle\\oiint_\\Sigma x\\,\\mathrm{d}S=$（　）',
        options: { A: '$0$', B: '$4\\pi$', C: '$2\\pi$', D: '$\\frac{4\\pi}{3}$' },
        answer: 'A',
        explanation: '被积函数关于 $x$ 为奇函数、球面关于 $yoz$ 面对称，第一类曲面积分由对称性得 $0$。',
        score: 5,
      },
      {
        id: `${LSN_SI}-p3`,
        ...q(LSN_SI, 3),
        paper: '数学一',
        subject: '高等数学',
        type: 'blank',
        stem: '设 $\\Sigma$ 为球面 $x^2+y^2+z^2=1$，则 $\\displaystyle\\oiint_\\Sigma (x^2+y^2+z^2)\\,\\mathrm{d}S=\\underline{\\quad}\\pi$',
        blanks: [{ answer: '4', accept: ['4.0'] }],
        explanation: '在 $\\Sigma$ 上 $x^2+y^2+z^2\\equiv1$，球面积 $=4\\pi$，故积分 $=4\\pi$，填 $4$。',
        score: 5,
      },
      {
        id: `${LSN_SI}-p4`,
        ...q(LSN_SI, 4),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '高斯公式中的 $\\operatorname{div}\\vec F$ 等于（　）',
        options: { A: '$P_x+Q_y+R_z$', B: '$P_x-Q_y+R_z$', C: '$R_y-Q_z$', D: '$Q_x-P_y$' },
        answer: 'A',
        explanation: '散度 $\\operatorname{div}\\vec F=\\nabla\\cdot\\vec F=P_x+Q_y+R_z$；D 是平面格林公式的 $Q_x-P_y$。',
        score: 5,
      },
      {
        id: `${LSN_SI}-p5`,
        ...q(LSN_SI, 5),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '$\\displaystyle\\oiint_{x^2+y^2+z^2=1}\\frac{x\\,\\mathrm{d}y\\,\\mathrm{d}z+y\\,\\mathrm{d}z\\,\\mathrm{d}x+z\\,\\mathrm{d}x\\,\\mathrm{d}y}{(x^2+y^2+z^2)^{3/2}}=$（　）',
        options: { A: '$4\\pi$', B: '$0$', C: '$2\\pi$', D: '$1$' },
        answer: 'A',
        explanation:
          '原点为奇点在内部，不能直接用高斯公式（散度为 0 会误导）。在球面上 $\\vec F\\cdot\\vec n=\\frac{1}{r^2}=1$，故积分 $=S_\\Sigma=4\\pi$。',
        score: 5,
      },
    ],
  },

  // ----------------------------------------------------------
  // 三、格林与斯托克斯的深水区
  // ----------------------------------------------------------
  {
    id: LSN_FIELD,
    title: '格林与斯托克斯的深水区',
    paper: '数学一',
    subject: '高等数学',
    level: '高频大题',
    goal: '复连通区域会定内边界方向、会挖奇点，会用旋度换面并判梯度场',
    intro: [
      '<b>复连通区域</b>（有洞）的格林公式：外边界 $L$ 取逆时针、内边界 $\\ell$ 取<b>顺时针</b>，使区域始终在行进方向左侧，此时 $\\oint_L+\\oint_\\ell=\\iint_D(Q_x-P_y)\\mathrm{d}\\sigma$。若差值处处为 $0$，则 $\\oint_L=-\\oint_\\ell=\\oint_{\\ell^{逆}}$ —— <b>绕同一个洞的所有闭曲线积分相等</b>。',
      '这就是<b>挖奇点法</b>的依据：当 $Q_x-P_y=0$ 但区域内有奇点（无定义或偏导不连续），取包围奇点的小圆 $\\ell_\\varepsilon$ 与 $L$ 同向，由复连通格林得 $\\oint_L=\\oint_{\\ell_\\varepsilon}$，再在小圆上参数化。典型结论 $\\oint\\frac{x\\mathrm{d}y-y\\mathrm{d}x}{x^2+y^2}=2\\pi$ 与半径无关。',
      '<b>斯托克斯与旋度</b>：$\\operatorname{rot}\\vec F=\\nabla\\times\\vec F=(R_y-Q_z,\\;P_z-R_x,\\;Q_x-P_y)$，且 $\\oint_\\Gamma\\vec F\\cdot\\mathrm{d}\\vec r=\\iint_\\Sigma\\operatorname{rot}\\vec F\\cdot\\vec n\\,\\mathrm{d}S$。因为 $\\operatorname{div}(\\operatorname{rot}\\vec F)=0$，$\\Sigma$ <b>可任意换</b>成以 $\\Gamma$ 为边界的曲面 —— 优先取平面片让法向为常向量；定向用右手法则（四指沿 $\\Gamma$、拇指即 $\\vec n$）。',
      '空间曲线积分的降维：若 $\\Gamma$ 落在平面 $z=z(x,y)$ 上，把 $z$ 与 $\\mathrm{d}z$ 用 $x,y$ 表示，可把空间第二类曲线积分化成平面上的格林公式；也可直接参数化 $\\Gamma$。',
      '<b>场论三量与两个恒等式</b>（数一专有）：$\\operatorname{grad}u=\\nabla u$（标量→向量）、$\\operatorname{div}\\vec F=\\nabla\\cdot\\vec F$（向量→标量）、$\\operatorname{rot}\\vec F=\\nabla\\times\\vec F$（向量→向量）。恒有 $\\operatorname{rot}(\\operatorname{grad}u)=\\vec0$（梯度场无旋，单连通时即路径无关）与 $\\operatorname{div}(\\operatorname{rot}\\vec F)=0$（旋度场无源，故斯托克斯可任意换面）。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>项目</th><th>公式 / 结论</th></tr>',
      '<tr><td>复连通格林</td><td>$\\oint_{L\\ 逆}+\\oint_{\\ell\\ 顺}=\\iint_D(Q_x-P_y)\\mathrm{d}\\sigma$</td></tr>',
      '<tr><td>挖奇点</td><td>$Q_x-P_y\\equiv0$ 时 $\\oint_L=\\oint_{\\ell_\\varepsilon}$（同向）</td></tr>',
      '<tr><td>旋度</td><td>$\\operatorname{rot}\\vec F=(R_y-Q_z,\\;P_z-R_x,\\;Q_x-P_y)$</td></tr>',
      '<tr><td>斯托克斯</td><td>$\\oint_\\Gamma=\\iint_\\Sigma\\operatorname{rot}\\vec F\\cdot\\vec n\\,\\mathrm{d}S$，右手法则定向</td></tr>',
      '<tr><td>上侧法向面积元</td><td>$\\vec n\\,\\mathrm{d}S=(-z_x,-z_y,1)\\mathrm{d}x\\mathrm{d}y$</td></tr>',
      '<tr><td>两个恒等式</td><td>$\\operatorname{rot}(\\operatorname{grad}u)=\\vec0$；$\\operatorname{div}(\\operatorname{rot}\\vec F)=0$</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '<b>内边界方向取成逆时针</b>（应为顺时针）；挖奇点时小圆方向取反导致 $-2\\pi$；换面后法向与 $\\Gamma$ 定向不匹配（右手法则错则全体差一个负号）；把旋度分量次序记错（第一个分量是 $R_y-Q_z$，不是 $Q_z-R_y$）；以为 $\\operatorname{rot}\\vec F=\\vec0$ 在去心区域就路径无关 —— 还缺<b>单连通</b>这个前提。',
    examples: [
      {
        title: '例 1（挖奇点法的一般证明）',
        stem: '设 $L$ 为任一包围原点的分段光滑闭曲线，取逆时针，求 $\\displaystyle\\oint_L\\frac{x\\,\\mathrm{d}y-y\\,\\mathrm{d}x}{x^2+y^2}$。',
        steps: [
          '记 $P=\\dfrac{-y}{x^2+y^2},\\ Q=\\dfrac{x}{x^2+y^2}$，在去心平面上 $Q_x-P_y=0$，但原点处无定义，不能直接对 $L$ 内部用格林公式。',
          '取小圆 $\\ell_\\varepsilon:x^2+y^2=\\varepsilon^2$（$\\varepsilon$ 足够小使其完全在 $L$ 内）取<b>顺时针</b>作内边界。复连通格林给 $\\oint_{L\\ 逆}+\\oint_{\\ell\\ 顺}=0$，故 $\\oint_L=\\oint_{\\ell\\ 逆}$。',
          '在 $\\ell_\\varepsilon$ 上取 $x=\\varepsilon\\cos t,\\ y=\\varepsilon\\sin t,\\ t:0\\to2\\pi$：分子 $=\\varepsilon^2\\mathrm{d}t$，分母 $=\\varepsilon^2$，故 $\\int_0^{2\\pi}\\mathrm{d}t=2\\pi$。',
        ],
        result: '$2\\pi$。',
        note: '与 $\\varepsilon$ 和 $L$ 的形状无关，只取决于绕原点逆时针一圈；若 $L$ 不包围原点则结果为 $0$。这是「挖去奇点」的标准模板。',
      },
      {
        title: '例 2（斯托克斯换平面片：旋度与法向点积恒为 0）',
        stem: '计算 $\\displaystyle\\oint_\\Gamma (y^2+z^2)\\mathrm{d}x+(z^2+x^2)\\mathrm{d}y+(x^2+y^2)\\mathrm{d}z$，$\\Gamma$ 为平面 $x+y+z=1$ 与球面 $x^2+y^2+z^2=1$ 的交线，从 $z$ 轴正向看为逆时针。',
        steps: [
          '取 $\\Sigma$ 为平面 $x+y+z=1$ 上以 $\\Gamma$ 为边界的圆盘（不要取球面片，法向逐点变化）。由从 $z$ 轴正向看逆时针 + 右手法则，取上侧。',
          '$\\operatorname{rot}\\vec F=(R_y-Q_z,\\;P_z-R_x,\\;Q_x-P_y)=(2y-2z,\\;2z-2x,\\;2x-2y)$。',
          '由 $z=1-x-y$ 得上侧 $\\vec n\\,\\mathrm{d}S=(-z_x,-z_y,1)\\mathrm{d}x\\mathrm{d}y=(1,1,1)\\mathrm{d}x\\mathrm{d}y$。',
          '点积 $=2(y-z)+2(z-x)+2(x-y)=0$，故积分 $=0$，投影域面积都不必算。',
        ],
        result: '$0$。',
        note: '若 $\\operatorname{rot}\\vec F\\cdot\\vec n$ 是常数 $k$，答案就是 $k\\times$ 投影域面积（与格林公式里 $Q_x-P_y$ 为常数完全对应）。',
      },
      {
        title: '例 3（梯度场无旋 → 空间路径无关）',
        stem: '设 $\\vec F=(2xy+z,\\;x^2+2y,\\;x)$，求 $\\operatorname{rot}\\vec F$，并求 $\\displaystyle\\int_\\Gamma\\vec F\\cdot\\mathrm{d}\\vec r$（$\\Gamma$ 从 $(0,0,0)$ 到 $(1,1,1)$）。',
        steps: [
          '$\\operatorname{rot}\\vec F=(R_y-Q_z,\\;P_z-R_x,\\;Q_x-P_y)=(0-0,\\;1-1,\\;2x-2x)=\\vec0$，且 $\\mathbb R^3$ 单连通，故路径无关、$\\vec F=\\nabla u$。',
          '凑势函数：$u_x=2xy+z\\Rightarrow u=x^2y+xz+\\varphi(y,z)$；由 $u_y=x^2+\\varphi_y=x^2+2y$ 得 $\\varphi=y^2+\\psi(z)$；再由 $u_z=x+\\psi\'(z)=x$ 得 $\\psi\'=0$。',
          '故 $u=x^2y+xz+y^2$，积分 $=u(1,1,1)-u(0,0,0)=1+1+1=3$。',
        ],
        result: '$\\operatorname{rot}\\vec F=\\vec0$，积分值为 $3$。',
        note: '这正是平面「$Q_x=P_y$ ⇒ 全微分求积」的空间版；单连通前提不能少，去心区域里无旋不一定路径无关。',
      },
    ],
    practice: [
      {
        id: `${LSN_FIELD}-p1`,
        ...q(LSN_FIELD, 1),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '用格林公式处理带洞的复连通区域时，内边界应取（　）',
        options: { A: '顺时针', B: '逆时针', C: '任意方向', D: '与外边界同向' },
        answer: 'A',
        explanation:
          '外边界逆时针、内边界顺时针，保证区域始终在行进方向左侧；此时 $\\oint_L+\\oint_\\ell=\\iint_D(Q_x-P_y)d\\sigma$。',
        score: 5,
      },
      {
        id: `${LSN_FIELD}-p2`,
        ...q(LSN_FIELD, 2),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '$\\operatorname{rot}\\vec F$ 的第一个分量是（　）',
        options: { A: '$R_y-Q_z$', B: '$Q_z-R_y$', C: '$P_z-R_x$', D: '$Q_x-P_y$' },
        answer: 'A',
        explanation:
          '$\\operatorname{rot}\\vec F=\\nabla\\times\\vec F=(R_y-Q_z,\\;P_z-R_x,\\;Q_x-P_y)$；第三分量才是平面格林公式里的 $Q_x-P_y$。',
        score: 5,
      },
      {
        id: `${LSN_FIELD}-p3`,
        ...q(LSN_FIELD, 3),
        paper: '数学一',
        subject: '高等数学',
        type: 'blank',
        stem: '设 $\\ell_\\varepsilon$ 为 $x^2+y^2=\\varepsilon^2$ 取逆时针方向，则 $\\displaystyle\\oint_{\\ell_\\varepsilon}\\frac{x\\,\\mathrm{d}y-y\\,\\mathrm{d}x}{x^2+y^2}=\\underline{\\quad}\\pi$',
        blanks: [{ answer: '2', accept: ['2.0'] }],
        explanation:
          '参数化 $x=\\varepsilon\\cos t,y=\\varepsilon\\sin t$，分子 $=\\varepsilon^2dt$、分母 $=\\varepsilon^2$，积分 $=\\int_0^{2\\pi}dt=2\\pi$，填 $2$。',
        score: 5,
      },
      {
        id: `${LSN_FIELD}-p4`,
        ...q(LSN_FIELD, 4),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '$\\operatorname{rot}(\\operatorname{grad}u)$ 等于（　）',
        options: { A: '$\\vec0$', B: '$0$（标量）', C: '$\\Delta u$', D: '$\\nabla u$' },
        answer: 'A',
        explanation:
          '梯度场无旋，结果是零<b>向量</b>；加上单连通条件即得空间曲线积分路径无关。$\\operatorname{div}(\\operatorname{grad}u)=\\Delta u$ 才是拉普拉斯算子。',
        score: 5,
      },
      {
        id: `${LSN_FIELD}-p5`,
        ...q(LSN_FIELD, 5),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '$\\operatorname{div}(\\operatorname{rot}\\vec F)$ 等于（　）',
        options: { A: '$0$', B: '$1$', C: '$\\operatorname{rot}\\vec F$', D: '$\\nabla\\cdot\\nabla\\vec F$' },
        answer: 'A',
        explanation:
          '旋度场无源，$\\nabla\\cdot(\\nabla\\times\\vec F)=0$；这也是斯托克斯公式中 $\\Sigma$ 可任意换面（只要边界同为 $\\Gamma$）的原因。',
        score: 5,
      },
    ],
  },
]
