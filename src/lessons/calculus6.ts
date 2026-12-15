import type { Lesson } from './shared'
import { q } from './shared'

// ============================================================
// 高等数学 · 多元微分学系列（数一专有深化）
//
// 既有 lsn-mdiff（calculus4.ts）是一张速查总卡，给了全微分、链式、
// 方向导数、梯度、AC−B² 与拉格朗日的公式，例题只覆盖无条件极值。
// 数一在多元微分上真正拉开差距的四块，那张卡没展开：
//   ① 连续 / 偏导存在 / 可微 / 偏导连续的蕴含关系与三个反例（选择题必考）
//   ② 抽象函数的复合链式（f_1'、f_{12}''）、隐函数存在定理与隐函数组雅可比
//   ③ 几何应用（曲面切平面与法线、空间曲线切线与法平面）—— 数二数三不考
//   ④ 条件极值完整流程、有界闭区域最值（边界必查）、AC−B²=0 失效处理
//
// 本文件按「概念 → 计算与几何 → 极值应用」补三张，与 lsn-mdiff 互补：
// 那张作为速查中枢，这三张负责讲透。练习题全部原创变式。
// ============================================================

const LSN_MCONCEPT = 'lsn-mdiff-concept'
const LSN_MCHAIN = 'lsn-mdiff-chain'
const LSN_MEXT = 'lsn-mdiff-extremum'

export const CALCULUS6_LESSONS: Lesson[] = [
  // ----------------------------------------------------------
  // 一、概念：连续 / 偏导 / 可微
  // ----------------------------------------------------------
  {
    id: LSN_MCONCEPT,
    title: '连续、偏导与可微的关系',
    paper: '数学一',
    subject: '高等数学',
    level: '高频选择填空',
    goal: '能默写四者蕴含链与三个反例，会用可微定义判别具体函数',
    intro: [
      '一元里「可导 = 可微」，到二元就分家了：<b>偏导数只沿两条坐标轴看，可微要求沿任意方向都能被同一个线性函数逼近</b>。这是数一选择题每年必考的辨析点。',
      '把四个性质排成一条链：<b>偏导连续 $\\Rightarrow$ 可微 $\\Rightarrow$ 连续且偏导存在</b>。链条从左到右是充分条件，从右往左都不成立。特别注意「偏导存在 + 连续」依然推不出可微。',
      '判可微只能用定义：记 $\\rho=\\sqrt{(\\Delta x)^2+(\\Delta y)^2}$，看 $\\Delta z-f_x\\Delta x-f_y\\Delta y$ 是不是 $o(\\rho)$，也就是极限 $\\lim\\limits_{\\rho\\to0}\\dfrac{\\Delta z-f_x\\Delta x-f_y\\Delta y}{\\rho}$ 是否为 $0$。',
      '本卡只管「是什么关系、怎么判」；具体求偏导与隐函数技术见「复合链式、隐函数与几何应用」，极值判别见「条件极值与闭区域最值」和速查总卡「多元函数微分学」。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>关系</th><th>结论</th></tr>',
      '<tr><td>蕴含链</td><td>偏导连续 $\\Rightarrow$ 可微 $\\Rightarrow$ 连续 $\\wedge$ 偏导存在</td></tr>',
      '<tr><td>可微定义</td><td>$\\lim\\limits_{\\rho\\to0}\\dfrac{f(x_0+\\Delta x,y_0+\\Delta y)-f(x_0,y_0)-f_x\\Delta x-f_y\\Delta y}{\\rho}=0$</td></tr>',
      '<tr><td>偏导存在 $\\not\\Rightarrow$ 连续</td><td>$f=\\dfrac{xy}{x^2+y^2}$（非原点），$f(0,0)=0$</td></tr>',
      '<tr><td>连续 $\\not\\Rightarrow$ 偏导存在</td><td>$f=\\sqrt{x^2+y^2}$ 在 $(0,0)$</td></tr>',
      '<tr><td>可微 $\\not\\Rightarrow$ 偏导连续</td><td>$f=(x^2+y^2)\\sin\\dfrac{1}{\\sqrt{x^2+y^2}}$（非原点），$f(0,0)=0$</td></tr>',
      '<tr><td>可微的充分条件</td><td>$f_x,f_y$ 在点处连续（只是充分，不是必要）</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '<b>别把一元的直觉搬过来：偏导存在推不出连续，连续也推不出偏导存在。</b>最常错的是把「偏导存在」当成「可微」，或者以为「偏导连续」是可微的必要条件。三个反例要能默写：$f=\\dfrac{xy}{x^2+y^2}$ 偏导存在但不连续；$f=\\sqrt{x^2+y^2}$ 连续但偏导不存在；$f=(x^2+y^2)\\sin\\dfrac{1}{\\sqrt{x^2+y^2}}$ 可微但偏导不连续。',
    examples: [
      {
        title: '例 1（基础：连续但偏导不存在）',
        stem: '讨论 $f(x,y)=\\sqrt{x^2+y^2}$ 在 $(0,0)$ 处的连续性、偏导数与可微性。',
        steps: [
          '连续：$\\rho\\to0$ 时 $f=\\rho\\to0=f(0,0)$，故连续。',
          '偏导：$f(x,0)=|x|$，于是 $\\dfrac{f(h,0)-f(0,0)}{h}=\\dfrac{|h|}{h}$ 左右极限为 $\\pm1$，$f_x(0,0)$ 不存在；同理 $f_y(0,0)$ 不存在。',
          '可微必先有偏导数，两个偏导都不存在，故不可微。',
        ],
        result: '$f$ 在 $(0,0)$ 连续，但两个偏导数都不存在，因而不可微。',
        note: '这是「连续推不出偏导存在」的标准反例，本质上就是一元 $|x|$ 在 $0$ 的尖点。',
      },
      {
        title: '例 2（经典陷阱：偏导存在却不连续）',
        stem:
          '设 $f(x,y)=\\dfrac{xy}{x^2+y^2}$（$(x,y)\\ne(0,0)$），$f(0,0)=0$，讨论 $f$ 在 $(0,0)$ 处的偏导数、连续性与可微性。',
        wrong:
          '算出 $f_x(0,0)=f_y(0,0)=0$ 就说「可微」，甚至说「连续」。偏导只沿两条坐标轴取值，这两条线上 $f$ 恰好恒为 $0$，掩盖了其他方向上的剧烈变化。',
        steps: [
          '沿坐标轴：$f(h,0)=0$、$f(0,k)=0$，故由定义 $f_x(0,0)=f_y(0,0)=0$，两个偏导都存在。',
          '取路径 $y=kx$：$f(x,kx)=\\dfrac{kx^2}{x^2+k^2x^2}=\\dfrac{k}{1+k^2}$，随 $k$ 变化，故 $(x,y)\\to(0,0)$ 时极限不存在，$f$ 不连续。',
          '可微必连续，不连续就不可微；也可直接验定义式 $\\dfrac{f(h,k)}{\\sqrt{h^2+k^2}}$ 沿 $k=h$ 趋于 $\\dfrac{1/2}{\\sqrt2}\\cdot\\dfrac1{|h|}$ 不趋于 $0$。',
        ],
        result: '两个偏导数都存在且为 $0$，但 $f$ 在 $(0,0)$ 不连续，因此不可微。',
        note: '判断连续与否要「沿不同路径试探」，只看坐标轴是本题最大的坑。',
      },
      {
        title: '例 3（陷阱：可微但偏导不连续）',
        stem:
          '设 $f(x,y)=(x^2+y^2)\\sin\\dfrac{1}{\\sqrt{x^2+y^2}}$（$(x,y)\\ne(0,0)$），$f(0,0)=0$，讨论 $f$ 在 $(0,0)$ 处的可微性与偏导连续性。',
        steps: [
          '记 $\\rho=\\sqrt{x^2+y^2}$，则 $f=\\rho^2\\sin\\dfrac1\\rho$。由 $f(x,0)=x^2\\sin\\dfrac{1}{|x|}$ 得 $f_x(0,0)=\\lim\\limits_{x\\to0}x\\sin\\dfrac{1}{|x|}=0$，同理 $f_y(0,0)=0$。',
          '用可微定义：$\\dfrac{f(h,k)-0-0}{\\rho}=\\rho\\sin\\dfrac1\\rho\\to0$，故 $f$ 在 $(0,0)$ 可微。',
          '但 $x\\ne0$ 时 $f_x=2x\\sin\\dfrac1\\rho-\\dfrac{x}{\\rho}\\cos\\dfrac1\\rho$；沿 $y=0$ 第二项为 $\\pm\\cos\\dfrac{1}{|x|}$，振荡不收敛，故 $f_x$ 在 $(0,0)$ 不连续。',
        ],
        result: '$f$ 在 $(0,0)$ 可微且全微分为 $0$，但偏导数在该点不连续。',
        note: '这说明「偏导连续」只是可微的充分条件而非必要条件，蕴含链最左端那一格不能反推。',
      },
    ],
    practice: [
      {
        id: `${LSN_MCONCEPT}-p1`,
        ...q(LSN_MCONCEPT, 1),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '二元函数 $f$ 在点 $(x_0,y_0)$ 处可微，是 $f$ 在该点连续的（　）',
        options: { A: '充分非必要条件', B: '必要非充分条件', C: '充要条件', D: '既非充分也非必要' },
        answer: 'A',
        explanation: '可微必连续；但连续推不出可微（如 $f=\\sqrt{x^2+y^2}$ 在原点偏导都不存在）。故为充分非必要。',
        score: 5,
      },
      {
        id: `${LSN_MCONCEPT}-p2`,
        ...q(LSN_MCONCEPT, 2),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '二元函数 $f$ 的两个偏导数在点 $(x_0,y_0)$ 处都存在，是 $f$ 在该点连续的（　）',
        options: { A: '充分非必要条件', B: '必要非充分条件', C: '充要条件', D: '既非充分也非必要' },
        answer: 'D',
        explanation: '偏导存在推不出连续（$f=\\dfrac{xy}{x^2+y^2}$ 补 $f(0,0)=0$）；连续也推不出偏导存在（$f=\\sqrt{x^2+y^2}$）。两个方向都不成立。',
        score: 5,
      },
      {
        id: `${LSN_MCONCEPT}-p3`,
        ...q(LSN_MCONCEPT, 3),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '函数 $f(x,y)=\\sqrt{x^2+y^2}$ 在 $(0,0)$ 处（　）',
        options: {
          A: '可微',
          B: '偏导存在但不连续',
          C: '连续但偏导不存在',
          D: '不连续',
        },
        answer: 'C',
        explanation: '$f(x,0)=|x|$，差商 $\\dfrac{|h|}{h}$ 无极限，故 $f_x(0,0)$ 不存在；但 $\\rho\\to0$ 时 $f\\to0$，连续。',
        score: 5,
      },
      {
        id: `${LSN_MCONCEPT}-p4`,
        ...q(LSN_MCONCEPT, 4),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem:
          '设 $f_x(0,0)=f_y(0,0)=0$，则 $f$ 在 $(0,0)$ 可微的充要条件是（　）',
        options: {
          A: '$\\lim\\limits_{(x,y)\\to(0,0)}\\dfrac{f(x,y)-f(0,0)}{\\sqrt{x^2+y^2}}=0$',
          B: '$\\lim\\limits_{(x,y)\\to(0,0)}\\dfrac{f(x,y)-f(0,0)}{x^2+y^2}=0$',
          C: '$f$ 在 $(0,0)$ 连续',
          D: '$f_x,f_y$ 在 $(0,0)$ 连续',
        },
        answer: 'A',
        explanation:
          '可微定义即 $\\Delta z-f_x\\Delta x-f_y\\Delta y=o(\\rho)$，此处两个偏导为 $0$，故就是 A。B 太强（是 $o(\\rho^2)$），C 太弱，D 只是充分条件。',
        score: 5,
      },
      {
        id: `${LSN_MCONCEPT}-p5`,
        ...q(LSN_MCONCEPT, 5),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '下列条件中，能保证 $f(x,y)$ 在 $(x_0,y_0)$ 处可微的是（　）',
        options: {
          A: '两个偏导数存在',
          B: '$f$ 在该点连续',
          C: '两个偏导数在该点连续',
          D: '两个偏导数存在且 $f$ 连续',
        },
        answer: 'C',
        explanation: '偏导连续是可微的充分条件；A、B、D 都不足以推出可微，存在反例（见本卡三个反例）。',
        score: 5,
      },
    ],
  },

  // ----------------------------------------------------------
  // 二、链式、隐函数与几何应用
  // ----------------------------------------------------------
  {
    id: LSN_MCHAIN,
    title: '复合链式、隐函数与几何应用',
    paper: '数学一',
    subject: '高等数学',
    level: '高频大题',
    goal: '抽象函数求二阶偏导不漏链式，隐函数组会用雅可比，曲面与空间曲线的切线法线一次写对',
    intro: [
      '复合求偏导的统一动作是<b>画变量关系树</b>：从因变量走到自变量，每条路径上把偏导乘起来，再把这些路径加起来。中间变量是一元用 $\\mathrm{d}$，是多元就必须用 $\\partial$。',
      '抽象函数 $z=f(u,v)$ 用 $f_1\'$ 表示对第一个中间变量求偏导、$f_{12}\'\'$ 表示先第一个后第二个。求二阶偏导时<b>最容易漏的一件事</b>：$f_1\'$ 仍然是 $u,v$ 的函数，对它再求导要重新走一遍链式。',
      '隐函数存在定理：$F(x,y,z)=0$ 且 $F_z\\ne0$ 时才能确定 $z=z(x,y)$，此时 $z_x=-\\dfrac{F_x}{F_z}$。两个方程确定两个函数时，条件换成雅可比行列式 $J=\\dfrac{\\partial(F,G)}{\\partial(u,v)}\\ne0$。',
      '几何应用是<b>数一专有</b>（数二数三不考）：曲面 $F=0$ 的法向量就是梯度 $\\nabla F$；空间曲线若由两张曲面交成，切向量取 $\\nabla F\\times\\nabla G$，法平面则以切向量为法向。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>场景</th><th>公式 / 要点</th></tr>',
      '<tr><td>复合（中间变量多元）</td><td>$\\dfrac{\\partial z}{\\partial x}=f_1\'\\dfrac{\\partial u}{\\partial x}+f_2\'\\dfrac{\\partial v}{\\partial x}$，逐条路径相加</td></tr>',
      '<tr><td>求二阶时注意</td><td>$f_1\'$ 仍是 $u,v$ 的函数，再求导须再链式一次；$f_{12}\'\'=f_{21}\'\'$（连续时）</td></tr>',
      '<tr><td>一个方程的隐函数</td><td>$F_z\\ne0$ 时 $z_x=-\\dfrac{F_x}{F_z}$，$z_y=-\\dfrac{F_y}{F_z}$</td></tr>',
      '<tr><td>隐函数组</td><td>$J=\\dfrac{\\partial(F,G)}{\\partial(u,v)}=F_uG_v-F_vG_u\\ne0$</td></tr>',
      '<tr><td>曲面切平面 / 法线</td><td>$F_x(P)(x-x_0)+F_y(P)(y-y_0)+F_z(P)(z-z_0)=0$；法线 $\\dfrac{x-x_0}{F_x}=\\dfrac{y-y_0}{F_y}=\\dfrac{z-z_0}{F_z}$</td></tr>',
      '<tr><td>空间曲线切向量</td><td>参数式 $(x\',y\',z\')$；交线式 $\\nabla F\\times\\nabla G$；法平面以切向量为法向</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '<b>抽象函数求二阶偏导，九成错误来自把 $f_1\'$ 当常数。</b>另外：隐式曲面写成 $F=0$ 后，$\\nabla F$ 的三个分量要在<b>给定点</b>代入数值再写平面方程；交线的切向量必须叉乘两个梯度，只取一个 $\\nabla F$ 得到的是某张曲面的法向，不是曲线的切向。参数式曲线的切向量用一阶导数，别用二阶导数。',
    examples: [
      {
        title: '例 1（抽象函数：链式两次）',
        stem: '设 $z=f(x+y,xy)$，$f$ 有连续二阶偏导数，求 $\\dfrac{\\partial z}{\\partial x}$ 与 $\\dfrac{\\partial^2z}{\\partial x\\partial y}$。',
        steps: [
          '记 $u=x+y$、$v=xy$，则 $u_x=u_y=1$，$v_x=y$，$v_y=x$，$v_{xy}=1$。',
          '一阶：$\\dfrac{\\partial z}{\\partial x}=f_1\'u_x+f_2\'v_x=f_1\'+yf_2\'$。',
          '再对 $y$ 求导，注意 $f_1\'$、$f_2\'$ 仍要链式，且 $yf_2\'$ 是乘积：$\\dfrac{\\partial^2z}{\\partial x\\partial y}=(f_{11}\'\'u_y+f_{12}\'\'v_y)+f_2\'+y(f_{21}\'\'u_y+f_{22}\'\'v_y)$。',
          '代入并用 $f_{12}\'\'=f_{21}\'\'$：$f_{11}\'\'+xf_{12}\'\'+f_2\'+y(f_{12}\'\'+xf_{22}\'\')$。',
        ],
        result: '$\\dfrac{\\partial z}{\\partial x}=f_1\'+yf_2\'$；$\\dfrac{\\partial^2z}{\\partial x\\partial y}=f_{11}\'\'+(x+y)f_{12}\'\'+xyf_{22}\'\'+f_2\'$。',
        note: '最后多出来的 $f_2\'$ 来自「乘积求导时 $v_x=y$ 对 $y$ 求导得 $1$」，也就是 $v_{xy}$ 项 —— 这一项最常漏。',
      },
      {
        title: '例 2（几何：曲面的切平面与法线）',
        stem: '求曲面 $z=x^2+y^2$ 在点 $(1,1,2)$ 处的切平面与法线方程。',
        steps: [
          '写成隐形式 $F(x,y,z)=x^2+y^2-z=0$，梯度 $\\nabla F=(2x,2y,-1)$。',
          '代入点 $(1,1,2)$ 得法向量 $\\vec n=(2,2,-1)$。',
          '切平面：$2(x-1)+2(y-1)-(z-2)=0$，即 $2x+2y-z-2=0$；法线：$\\dfrac{x-1}{2}=\\dfrac{y-1}{2}=\\dfrac{z-2}{-1}$。',
        ],
        result: '切平面 $2x+2y-z-2=0$；法线 $\\dfrac{x-1}{2}=\\dfrac{y-1}{2}=\\dfrac{z-2}{-1}$。',
        note: '也可把曲面写成 $F=z-x^2-y^2$，梯度整体反号，切平面方程不变 —— 关键是先代入点再写方程。',
      },
      {
        title: '例 3（数一专有：交线的切线与法平面）',
        stem: '求曲线 $x^2+y^2+z^2=6$、$x+y+z=0$ 在点 $(1,1,-2)$ 处的切线与法平面方程。',
        steps: [
          '两个梯度：$\\nabla F=(2x,2y,2z)=(2,2,-4)$，$\\nabla G=(1,1,1)$。',
          '切向量取叉乘：$\\nabla F\\times\\nabla G=(2,2,-4)\\times(1,1,1)=(6,-6,0)$，可取 $(1,-1,0)$。',
          '切线：$\\dfrac{x-1}{1}=\\dfrac{y-1}{-1}$，$z=-2$（或参数式 $x=1+t,\\ y=1-t,\\ z=-2$）。',
          '法平面以切向量为法向：$(x-1)-(y-1)+0\\cdot(z+2)=0$，即 $x-y=0$。',
        ],
        result: '切线 $\\dfrac{x-1}{1}=\\dfrac{y-1}{-1},\\ z=-2$；法平面 $x-y=0$。',
        note: '切向量与法平面的法向量是同一个向量；切平面与法线那一套用在曲面上，这里别串味。',
      },
    ],
    practice: [
      {
        id: `${LSN_MCHAIN}-p1`,
        ...q(LSN_MCHAIN, 1),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '设 $z=f(x+y,x-y)$，$f$ 可微，则 $\\dfrac{\\partial z}{\\partial x}=$（　）',
        options: {
          A: '$f_1\'+f_2\'$',
          B: '$f_1\'-f_2\'$',
          C: '$f_1\'-f_2\'+f$',
          D: '$xf_1\'+yf_2\'$',
        },
        answer: 'A',
        explanation: '$u=x+y$、$v=x-y$，$u_x=v_x=1$，故 $z_x=f_1\'+f_2\'$。注意 $f_2\'$ 前面的符号来自 $v_x=1$，不是来自中间变量里的减号。',
        score: 5,
      },
      {
        id: `${LSN_MCHAIN}-p2`,
        ...q(LSN_MCHAIN, 2),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '曲面 $z=x^2+y^2$ 在点 $(1,1,2)$ 处的一个法向量是（　）',
        options: {
          A: '$(2,2,-1)$',
          B: '$(2,2,1)$',
          C: '$(1,1,1)$',
          D: '$(2,-2,1)$',
        },
        answer: 'A',
        explanation: '取 $F=x^2+y^2-z$，$\\nabla F=(2x,2y,-1)$，代入得 $(2,2,-1)$。整体乘非零常数仍是法向量，但只有 A 与之共线。',
        score: 5,
      },
      {
        id: `${LSN_MCHAIN}-p3`,
        ...q(LSN_MCHAIN, 3),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '设 $F(x,y,z)=0$ 确定隐函数 $z=z(x,y)$，且 $F_z\\ne0$，则 $\\dfrac{\\partial z}{\\partial x}=$（　）',
        options: {
          A: '$-\\dfrac{F_x}{F_z}$',
          B: '$\\dfrac{F_x}{F_z}$',
          C: '$-\\dfrac{F_z}{F_x}$',
          D: '$-\\dfrac{F_y}{F_z}$',
        },
        answer: 'A',
        explanation: '对 $F(x,y,z(x,y))=0$ 关于 $x$ 求偏导：$F_x+F_z z_x=0$，故 $z_x=-\\dfrac{F_x}{F_z}$。负号来自移项。',
        score: 5,
      },
      {
        id: `${LSN_MCHAIN}-p4`,
        ...q(LSN_MCHAIN, 4),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '空间曲线 $x=t,\\ y=t^2,\\ z=t^3$ 在 $t=1$ 处的切向量是（　）',
        options: { A: '$(1,2,3)$', B: '$(1,1,1)$', C: '$(0,2,6)$', D: '$(2,4,6)$' },
        answer: 'A',
        explanation: '切向量是 $(x\'(t),y\'(t),z\'(t))=(1,2t,3t^2)$，$t=1$ 时为 $(1,2,3)$。$(2,4,6)$ 与它共线，但按参数导数直接得到的是 A。',
        score: 5,
      },
      {
        id: `${LSN_MCHAIN}-p5`,
        ...q(LSN_MCHAIN, 5),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '曲面 $x^2+y^2+z^2=3$ 在点 $(1,1,1)$ 处的切平面方程为（　）',
        options: {
          A: '$x+y+z=3$',
          B: '$x+y+z=1$',
          C: '$2x+2y+2z=3$',
          D: '$x+y-z=1$',
        },
        answer: 'A',
        explanation: '$\\nabla F=(2,2,2)$，切平面 $2(x-1)+2(y-1)+2(z-1)=0$，即 $x+y+z=3$。必须代入给定点，不能只写梯度。',
        score: 5,
      },
    ],
  },

  // ----------------------------------------------------------
  // 三、条件极值与闭区域最值
  // ----------------------------------------------------------
  {
    id: LSN_MEXT,
    title: '条件极值与有界闭区域最值',
    paper: '数学一',
    subject: '高等数学',
    level: '高频大题',
    goal: '拉格朗日流程写全，闭区域最值不漏边界，判别法失效时会改用定义或配方',
    intro: [
      '条件极值的完整流程是四步：造 $L=f+\\lambda\\varphi$ → 解 $L_x=L_y=L_\\lambda=0$ 得候选点 → <b>回代目标函数求值并比较</b> → 用实际意义说明这是最大值还是最小值。只解出驻点不写值和理由，大题要扣分。',
      '有界闭区域上的最值要<b>分内部和边界两处找</b>：内部用 $f_x=f_y=0$ 找驻点；边界把约束当作条件极值（或直接参数化代入消元），最后把两处的候选值一起比大小。',
      '无条件极值的 $AC-B^2=0$ 表示判别法失效，<b>不是「非极值」</b>。此时回到定义：配方看符号，或沿特殊路径试探函数值是否变号。',
      '本卡讲流程与边界；公式速查、方向导数与梯度、无条件极值的基础例题在总卡「多元函数微分学」里，别重复找。',
    ],
    formulaTable: [
      '<table>',
      '<tr><th>场景</th><th>做法</th></tr>',
      '<tr><td>条件极值</td><td>$L=f+\\lambda\\varphi$，解 $L_x=L_y=L_\\lambda=0$，回代比较</td></tr>',
      '<tr><td>闭区域最值</td><td>内部驻点 + 边界上的候选点，一起比大小</td></tr>',
      '<tr><td>无条件极值判别</td><td>$AC-B^2>0$ 有极值（$A>0$ 极小）；$AC-B^2\\lt0$ 非极值；$=0$ 失效</td></tr>',
      '<tr><td>判别失效时</td><td>配方看符号 / 沿路径试探 / 回到极值定义</td></tr>',
      '<tr><td>多个约束</td><td>$L=f+\\lambda\\varphi+\\mu\\psi$，未知量增加 $\\mu$</td></tr>',
      '<tr><td>最值应用题</td><td>最值常存在且候选点唯一时，可少写判别，但要写明理由</td></tr>',
      '</table>',
    ].join(''),
    pitfall:
      '<b>求闭区域最值时只算内部驻点，漏掉边界。</b>最大值常常就在边界上（例 2 里最大值 $9/4$ 在圆周上，内部唯一驻点反而是最小值 $-1/4$）。另外拉格朗日方程组里出现「乘积等于零」时（如 $2y(2+\\lambda)=0$），必须<b>分情形讨论</b>，只取一支会丢掉一半候选点。',
    examples: [
      {
        title: '例 1（基础：拉格朗日完整流程）',
        stem: '求 $f(x,y)=x^2+y^2$ 在约束 $x+y=1$ 下的最小值。',
        steps: [
          '造 $L=x^2+y^2+\\lambda(x+y-1)$。',
          '解方程组：$L_x=2x+\\lambda=0$，$L_y=2y+\\lambda=0$，$L_\\lambda=x+y-1=0$，得 $x=y=\\dfrac12$，$\\lambda=-1$。',
          '回代：$f\\left(\\dfrac12,\\dfrac12\\right)=\\dfrac14+\\dfrac14=\\dfrac12$。',
          '说明：$f$ 是直线上点到原点距离的平方，直线上必存在最近点，且候选点唯一，故该值即最小值。',
        ],
        result: '最小值为 $\\dfrac12$，在 $\\left(\\dfrac12,\\dfrac12\\right)$ 处取到。',
        note: '最后一句「由实际意义知为最小值」是大题的采分点，别只写方程组和答案。',
      },
      {
        title: '例 2（陷阱：闭区域最值必须查边界）',
        stem: '求 $f(x,y)=x^2+2y^2-x$ 在闭区域 $D:x^2+y^2\\le1$ 上的最大值与最小值。',
        steps: [
          '内部：$f_x=2x-1=0$、$f_y=4y=0$ 得 $\\left(\\dfrac12,0\\right)$ 在 $D$ 内，$f=-\\dfrac14$。',
          '边界 $x^2+y^2=1$：造 $L=x^2+2y^2-x+\\lambda(x^2+y^2-1)$，方程 $2x-1+2\\lambda x=0$、$2y(2+\\lambda)=0$、$x^2+y^2=1$。',
          '分情形：$y=0$ 时 $x=\\pm1$，得 $f(1,0)=0$、$f(-1,0)=2$；$\\lambda=-2$ 时 $-2x-1=0$，$x=-\\dfrac12$，$y=\\pm\\dfrac{\\sqrt3}{2}$，得 $f=\\dfrac14+\\dfrac32+\\dfrac12=\\dfrac94$。',
          '把内部与边界候选值一起比较：$-\\dfrac14,\\ 0,\\ 2,\\ \\dfrac94$。',
        ],
        result: '最大值 $\\dfrac94$（在边界 $\\left(-\\dfrac12,\\pm\\dfrac{\\sqrt3}{2}\\right)$ 处），最小值 $-\\dfrac14$（在内部驻点处）。',
        note: '本题最大值全在边界，最小值却在内部 —— 两个地方都得查，这正是闭区域最值的考点。',
      },
      {
        title: '例 3（陷阱：$AC-B^2=0$ 时判别法失效）',
        stem: '判断 $f(x,y)=x^4+y^4$ 与 $g(x,y)=x^3+y^3$ 在 $(0,0)$ 处是否取极值。',
        wrong:
          '算出 $A=B=C=0$ 就说「不是极值」或「无法判断」。$AC-B^2=0$ 只表示二阶判别法失效，结论必须回到定义去找。',
        steps: [
          '两函数在 $(0,0)$ 的驻点条件都满足，且二阶偏导全为 $0$，故 $AC-B^2=0$，判别法失效。',
          '对 $f$：恒有 $f(x,y)=x^4+y^4\\ge0=f(0,0)$，且去心邻域内严格大于 $0$，故取严格极小值。',
          '对 $g$：沿 $y=0$ 有 $g=x^3$，在 $x>0$ 与 $x<0$ 两侧异号，故 $(0,0)$ 不是极值点。',
        ],
        result: '$f$ 在 $(0,0)$ 取极小值 $0$；$g$ 在 $(0,0)$ 不取极值。',
        note: '失效时的通用两招：配方看符号（证有极值）、沿路径找异号（证无极值）。',
      },
    ],
    practice: [
      {
        id: `${LSN_MEXT}-p1`,
        ...q(LSN_MEXT, 1),
        paper: '数学一',
        subject: '高等数学',
        type: 'blank',
        stem: '函数 $f(x,y)=x^2+y^2$ 在约束 $x+y=1$ 下的最小值为 $\\underline{\\quad}$',
        blanks: [{ answer: '1/2', accept: ['0.5', '1/2.0'] }],
        explanation:
          '$L=x^2+y^2+\\lambda(x+y-1)$，解得 $x=y=\\dfrac12$，回代 $f=\\dfrac14+\\dfrac14=\\dfrac12$；直线上必有最近点，故为最小值。',
        score: 5,
      },
      {
        id: `${LSN_MEXT}-p2`,
        ...q(LSN_MEXT, 2),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '求 $f(x,y)$ 在有界闭区域 $D$ 上的最值，正确的做法是（　）',
        options: {
          A: '只求 $D$ 内部的驻点并比较',
          B: '求内部驻点，再求边界上的最值候选，一起比较',
          C: '只在边界上用拉格朗日乘数法',
          D: '用 $AC-B^2$ 判别所有驻点即可',
        },
        answer: 'B',
        explanation: '闭区域最值可能在内部也可能在边界，两处都要找候选值再比大小。$AC-B^2$ 只判局部极值，不管全局最值。',
        score: 5,
      },
      {
        id: `${LSN_MEXT}-p3`,
        ...q(LSN_MEXT, 3),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '函数 $f(x,y)=x^4+y^4$ 在 $(0,0)$ 处（　）',
        options: { A: '取极小值', B: '取极大值', C: '不取极值', D: '判别法失效，无法判断' },
        answer: 'A',
        explanation: '虽然 $AC-B^2=0$ 判别法失效，但 $f\\ge0=f(0,0)$ 恒成立，去心邻域内严格大于 $0$，故取严格极小值。',
        score: 5,
      },
      {
        id: `${LSN_MEXT}-p4`,
        ...q(LSN_MEXT, 4),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '用拉格朗日乘数法求 $f$ 在 $\\varphi=0$ 下的条件极值，驻点条件是（　）',
        options: {
          A: '$f_x=f_y=0$',
          B: '$\\nabla f+\\lambda\\nabla\\varphi=0$ 且 $\\varphi=0$',
          C: '$\\nabla f\\cdot\\nabla\\varphi=0$',
          D: '$AC-B^2>0$',
        },
        answer: 'B',
        explanation: '$L=f+\\lambda\\varphi$，对 $x,y,\\lambda$ 三个变量求偏导为零，前两式即 $\\nabla f+\\lambda\\nabla\\varphi=0$，第三式就是约束本身。',
        score: 5,
      },
      {
        id: `${LSN_MEXT}-p5`,
        ...q(LSN_MEXT, 5),
        paper: '数学一',
        subject: '高等数学',
        type: 'single',
        stem: '函数 $f(x,y)=xy$ 在约束 $x^2+y^2=1$ 下的最大值为（　）',
        options: { A: '$\\dfrac12$', B: '$1$', C: '$\\dfrac{\\sqrt2}{2}$', D: '$2$' },
        answer: 'A',
        explanation:
          '$L=xy+\\lambda(x^2+y^2-1)$，$y+2\\lambda x=0$、$x+2\\lambda y=0$，得 $x^2=y^2=\\dfrac12$；$x=y$ 时 $f=\\dfrac12$ 为最大，$x=-y$ 时为最小 $-\\dfrac12$。也可由 $2|xy|\\le x^2+y^2=1$ 直接得 $|xy|\\le\\dfrac12$。',
        score: 5,
      },
    ],
  },
]
