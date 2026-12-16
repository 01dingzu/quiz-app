// 生成 src/data/math-applied.json —— 数学一解答题（原创变式，自用）
//
// 结构对齐 2021 年起数学一现行试卷：解答题 6 题共 70 分
//   · 第 17 题 10 分（高等数学）
//   · 第 18–22 题每题 12 分（高等数学 + 线性代数 + 概率统计）
// 本文件全部为原创变式题（不是真题原卷），year 统一标 2027 以示区分。
//
// 用法：node scripts/build-math-applied.mjs

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const r = String.raw

/** @type {Array<any>} */
const QUESTIONS = [
  // ============================================================
  // 高等数学 · 01（10 分）：变上限积分 + 极限 + 导数定义
  // ============================================================
  {
    id: 'math-applied-2027-01',
    no: 17,
    subject: '高等数学',
    topic: '变上限积分与极限',
    totalScore: 10,
    stem: r`设
$$F(x)=\int_0^x (e^{t^2}-1)\,\mathrm{d}t-\frac{x^3}{3},$$
补充定义 $g(0)$，使函数 $g(x)=\dfrac{F(x)}{x^5}\;(x\ne 0)$ 在 $x=0$ 处连续。`,
    explanation: r`原创变式，考查泰勒展开、变上限积分求值与导数定义。常见错误：把 $x\ne0$ 时的表达式直接求导后令 $x=0$（此时是 $\tfrac00$ 型，必须先补上 $g(0)$ 再用定义）。`,
    parts: [
      {
        score: 5,
        stem: r`求 $g(0)$；`,
        answer: r`由 $e^{u}=1+u+\dfrac{u^2}{2!}+o(u^2)$，取 $u=t^2$ 得
$$e^{t^2}-1=t^2+\frac{t^4}{2}+o(t^4).$$
逐项积分：
$$F(x)=\left(\frac{x^3}{3}+\frac{x^5}{10}\right)-\frac{x^3}{3}+o(x^5)=\frac{x^5}{10}+o(x^5).$$
所以
$$\lim_{x\to 0}g(x)=\lim_{x\to 0}\frac{F(x)}{x^5}=\frac{1}{10},$$
由连续性得 $g(0)=\dfrac{1}{10}$。`,
        points: [
          r`正确写出 $e^{t^2}-1$ 的展开式到 $t^4$ 项`,
          r`逐项积分并指出 $x^3$ 项相消，得 $F(x)=\frac{x^5}{10}+o(x^5)$`,
          r`由连续性与极限定义得 $g(0)=\frac{1}{10}$`,
        ],
      },
      {
        score: 5,
        stem: r`求 $g'(0)$；`,
        answer: r`把展开再推进一项：$e^{t^2}-1=t^2+\dfrac{t^4}{2}+\dfrac{t^6}{6}+o(t^6)$，积分后减去 $\dfrac{x^3}{3}$ 得
$$F(x)=\frac{x^5}{10}+\frac{x^7}{42}+o(x^7).$$
于是当 $x\ne 0$ 时
$$g(x)=\frac{1}{10}+\frac{x^2}{42}+o(x^2),$$
结合 $g(0)=\dfrac{1}{10}$，由导数定义
$$g'(0)=\lim_{x\to 0}\frac{g(x)-g(0)}{x}=\lim_{x\to 0}\left(\frac{x}{42}+o(x)\right)=0.$$`,
        points: [
          r`再展开一项到 $t^6$ 并积分得 $F(x)=\frac{x^5}{10}+\frac{x^7}{42}+o(x^7)$`,
          r`写出 $g(x)=\frac{1}{10}+\frac{x^2}{42}+o(x^2)$`,
          r`用导数定义求得 $g'(0)=0$（不能对 $\frac{F(x)}{x^5}$ 直接求导代 $x=0$）`,
        ],
      },
    ],
  },

  // ============================================================
  // 高等数学 · 02（12 分）：导数应用 + 方程实根个数讨论
  // ============================================================
  {
    id: 'math-applied-2027-02',
    no: 18,
    subject: '高等数学',
    topic: '微分学应用与方程实根个数',
    totalScore: 12,
    stem: r`设函数 $f(x)=(x^2-x-1)e^{-x}$。`,
    explanation: r`原创变式，考查用导数判断单调性、求极值与含参方程实根个数的讨论。关键是列出三个单调区间上的值域表，并盯住 $x\to+\infty$ 时 $f(x)\to 0^+$、$x\to-\infty$ 时 $f(x)\to+\infty$ 这两个极限。`,
    parts: [
      {
        score: 6,
        stem: r`求 $f(x)$ 的单调区间、极值，以及曲线 $y=f(x)$ 的水平渐近线；`,
        answer: r`求导：
$$f'(x)=(2x-1)e^{-x}-(x^2-x-1)e^{-x}=(-x^2+3x)e^{-x}=-x(x-3)e^{-x}.$$
令 $f'(x)=0$ 得 $x=0$ 或 $x=3$。因 $e^{-x}>0$：当 $x<0$ 时 $f'(x)<0$；当 $0<x<3$ 时 $f'(x)>0$；当 $x>3$ 时 $f'(x)<0$。
所以 $f$ 在 $(-\infty,0)$、$(3,+\infty)$ 上单调递减，在 $(0,3)$ 上单调递增。
极小值 $f(0)=-1$，极大值 $f(3)=5e^{-3}$。
又
$$\lim_{x\to+\infty}(x^2-x-1)e^{-x}=0,\qquad \lim_{x\to-\infty}f(x)=+\infty,$$
故 $y=0$ 是曲线 $y=f(x)$ 当 $x\to+\infty$ 时的水平渐近线。`,
        points: [
          r`求导并因式分解为 $-x(x-3)e^{-x}$`,
          r`单调区间：$(-\infty,0)$、$(3,+\infty)$ 递减，$(0,3)$ 递增`,
          r`极小值 $f(0)=-1$、极大值 $f(3)=5e^{-3}$`,
          r`由 $\lim\limits_{x\to+\infty}f(x)=0$ 得水平渐近线 $y=0$`,
        ],
      },
      {
        score: 6,
        stem: r`讨论方程 $f(x)=k$ 的不同实根个数（$k$ 为实参数）；`,
        answer: r`由 (1) 得三个单调区间上的值域：
$$(-\infty,0):\;+\infty\searrow -1;\quad (0,3):\;-1\nearrow 5e^{-3};\quad (3,+\infty):\;5e^{-3}\searrow 0.$$
据此按 $k$ 讨论：
① 当 $k<-1$ 时，0 个实根；
② 当 $k=-1$ 时，1 个实根（$x=0$）；
③ 当 $-1<k\le 0$ 时，2 个实根；
④ 当 $0<k<5e^{-3}$ 时，3 个实根；
⑤ 当 $k=5e^{-3}$ 时，2 个实根（$x=3$ 及 $(-\infty,0)$ 内一个）；
⑥ 当 $k>5e^{-3}$ 时，1 个实根（在 $(-\infty,0)$ 内）。`,
        points: [
          r`正确写出三个单调区间上的值域与端点趋势`,
          r`分界点取全：$-1,\;0,\;5e^{-3}$`,
          r`各 $k$ 范围对应的实根个数判断正确（$k=5e^{-3}$ 时 $x=3$ 只算一个不同实根）`,
        ],
      },
    ],
  },

  // ============================================================
  // 高等数学 · 03（12 分）：三重积分（柱坐标）+ 质心
  // ============================================================
  {
    id: 'math-applied-2027-03',
    no: 19,
    subject: '高等数学',
    topic: '三重积分与质心',
    totalScore: 12,
    stem: r`设空间区域 $\Omega$ 由抛物面 $z=x^2+y^2$ 与抛物面 $z=2-x^2-y^2$ 所围成。`,
    explanation: r`原创变式，考查三重积分在柱坐标下的计算与质心公式。两曲面交线是 $x^2+y^2=1$，投影区域为圆盘，$z$ 的上下限为 $r^2\le z\le 2-r^2$。`,
    parts: [
      {
        score: 4,
        stem: r`求 $\Omega$ 的体积 $V$；`,
        answer: r`两曲面交线满足 $x^2+y^2=2-x^2-y^2$，即 $x^2+y^2=1$。$\Omega$ 在 $xy$ 面上的投影为 $D:x^2+y^2\le1$，且 $x^2+y^2\le z\le 2-x^2-y^2$。
$$V=\iint_D\big[(2-x^2-y^2)-(x^2+y^2)\big]\,\mathrm{d}x\mathrm{d}y
\stackrel{\text{极坐标}}{=}\int_0^{2\pi}\mathrm{d}\theta\int_0^1(2-2r^2)r\,\mathrm{d}r=2\pi\left(1-\frac12\right)=\pi.$$`,
        points: [
          r`求出交线 $x^2+y^2=1$，确定投影区域 $D$`,
          r`被积函数写对：$2-2(x^2+y^2)$`,
          r`极坐标计算得 $V=\pi$`,
        ],
      },
      {
        score: 4,
        stem: r`求 $\displaystyle\iiint_\Omega z\,\mathrm{d}V$；`,
        answer: r`用“先 $z$ 后 $r$”的柱坐标：
$$\iiint_\Omega z\,\mathrm{d}V=\int_0^{2\pi}\mathrm{d}\theta\int_0^1 r\,\mathrm{d}r\int_{r^2}^{2-r^2}z\,\mathrm{d}z
=\pi\int_0^1 r\big[(2-r^2)^2-r^4\big]\,\mathrm{d}r.$$
化简得 $(2-r^2)^2-r^4=4-4r^2$，所以
$$\iiint_\Omega z\,\mathrm{d}V=\pi\int_0^1(4r-4r^3)\,\mathrm{d}r=\pi\left(2-1\right)=\pi.$$`,
        points: [
          r`写出 $z$ 的上下限 $r^2\le z\le 2-r^2$`,
          r`内层积分得 $\frac12[(2-r^2)^2-r^4]=2-2r^2$`,
          r`算出结果 $\pi$`,
        ],
      },
      {
        score: 4,
        stem: r`设 $\Omega$ 的密度均匀，求其质心的 $z$ 坐标 $\bar z$。`,
        answer: r`由区域关于 $z$ 轴的对称性，$\bar x=\bar y=0$。取密度 $\rho=1$，则质量 $m=V=\pi$，
$$\bar z=\frac{1}{m}\iiint_\Omega z\,\mathrm{d}V=\frac{\pi}{\pi}=1.$$`,
        points: [
          r`由对称性说明 $\bar x=\bar y=0$`,
          r`写出质心公式 $\bar z=\frac{1}{V}\iiint_\Omega z\,\mathrm{d}V$`,
          r`代入 (1)(2) 的结果得 $\bar z=1$`,
        ],
      },
    ],
  },

  // ============================================================
  // 高等数学 · 04（12 分）：二阶常系数非齐次线性微分方程 + 最值
  // ============================================================
  {
    id: 'math-applied-2027-04',
    no: 20,
    subject: '高等数学',
    topic: '二阶常系数线性微分方程',
    totalScore: 12,
    stem: r`设函数 $y=y(x)$ 满足
$$y''-y'-2y=2e^x,\qquad y(0)=0,\quad y'(0)=0.$$`,
    explanation: r`原创变式，考查二阶常系数非齐次线性微分方程与初值问题，第二问用导数讨论最值。求驻点时令 $t=e^x$ 可化为三次方程，注意因式分解后二次因子恒正。`,
    parts: [
      {
        score: 6,
        stem: r`求 $y(x)$；`,
        answer: r`特征方程 $r^2-r-2=(r-2)(r+1)=0$，特征根 $r_1=2,\;r_2=-1$，对应齐次方程通解
$$Y=C_1e^{2x}+C_2e^{-x}.$$
设非齐次特解 $y^*=Ae^x$，代入原方程：$(1-1-2)Ae^x=2e^x$，得 $A=-1$，即 $y^*=-e^x$。
故通解为 $y=C_1e^{2x}+C_2e^{-x}-e^x$。由 $y(0)=0,\;y'(0)=0$ 得
$$\begin{cases}C_1+C_2=1,\\2C_1-C_2=1,\end{cases}\Rightarrow C_1=\frac23,\;C_2=\frac13.$$
所以
$$y(x)=\frac23e^{2x}+\frac13e^{-x}-e^x.$$`,
        points: [
          r`特征根 $r_1=2,\;r_2=-1$，写出齐次通解`,
          r`设特解 $Ae^x$ 并求得 $A=-1$`,
          r`代入初值解出 $C_1=\frac23,\;C_2=\frac13$`,
        ],
      },
      {
        score: 6,
        stem: r`求 $y(x)$ 的最小值。`,
        answer: r`求导：
$$y'(x)=\frac43e^{2x}-\frac13e^{-x}-e^x.$$
令 $t=e^x>0$，则
$$y'(x)=0\iff \frac43t^2-\frac{1}{3t}-t=0\iff 4t^3-3t^2-1=0\iff (t-1)(4t^2+t+1)=0.$$
因 $4t^2+t+1>0$，故 $t=1$，即唯一驻点 $x=0$。
当 $x<0$（$0<t<1$）时 $y'(x)<0$；当 $x>0$（$t>1$）时 $y'(x)>0$。所以 $x=0$ 是唯一极小值点，也是最小值点，最小值为
$$y(0)=0.$$`,
        points: [
          r`正确求导 $y'(x)=\frac43e^{2x}-\frac13e^{-x}-e^x$`,
          r`换元 $t=e^x$ 并因式分解，说明二次因子恒正，得唯一驻点 $x=0$`,
          r`判断 $x=0$ 两侧 $y'$ 变号，得最小值 $y(0)=0$`,
        ],
      },
    ],
  },

  // ============================================================
  // 高等数学 · 05（12 分）：幂级数收敛域、和函数与数项级数求和
  // ============================================================
  {
    id: 'math-applied-2027-05',
    no: 21,
    subject: '高等数学',
    topic: '幂级数收敛域与和函数',
    totalScore: 12,
    stem: r`设幂级数 $\displaystyle S(x)=\sum_{n=1}^{\infty}\frac{x^n}{n(n+1)}$。`,
    explanation: r`原创变式，考查幂级数收敛域、和函数与数项级数求和。求和函数时把系数裂项为 $\frac1n-\frac1{n+1}$，并注意 $S(0)=0$ 需单独说明。`,
    parts: [
      {
        score: 4,
        stem: r`求 $S(x)$ 的收敛域；`,
        answer: r`记 $a_n=\dfrac{1}{n(n+1)}$，则
$$\lim_{n\to\infty}\left|\frac{a_{n+1}}{a_n}\right|=\lim_{n\to\infty}\frac{n(n+1)}{(n+1)(n+2)}=1,$$
故收敛半径 $R=1$。
当 $x=1$ 时，$\sum\frac{1}{n(n+1)}$ 收敛（$\frac{1}{n(n+1)}<\frac{1}{n^2}$）；当 $x=-1$ 时，$\sum\frac{(-1)^n}{n(n+1)}$ 绝对收敛。
所以收敛域为 $[-1,1]$。`,
        points: [
          r`用比值法求出收敛半径 $R=1$`,
          r`分别说明 $x=\pm1$ 处收敛（或绝对收敛）`,
          r`写出收敛域 $[-1,1]$`,
        ],
      },
      {
        score: 5,
        stem: r`求 $S(x)$ 在 $(-1,1)$ 内的和函数；`,
        answer: r`因 $\dfrac{1}{n(n+1)}=\dfrac1n-\dfrac1{n+1}$，且 $\sum\limits_{n=1}^{\infty}\dfrac{x^n}{n}=-\ln(1-x)\;(x\in[-1,1))$，故 $x\in(-1,1)$ 时
$$S(x)=-\ln(1-x)-\frac1x\sum_{n=1}^{\infty}\frac{x^{n+1}}{n+1}.$$
而 $\sum\limits_{n=1}^{\infty}\dfrac{x^{n+1}}{n+1}=-\ln(1-x)-x$，代入得
$$S(x)=-\ln(1-x)-\frac{-\ln(1-x)-x}{x}=1+\left(\frac1x-1\right)\ln(1-x).$$
又 $S(0)=0$。由和函数在收敛域上的连续性：$S(1)=\lim\limits_{x\to1^-}S(x)=1$，$S(-1)=\lim\limits_{x\to-1^+}S(x)=1-2\ln2$。`,
        points: [
          r`裂项 $\frac{1}{n(n+1)}=\frac1n-\frac1{n+1}$`,
          r`利用 $\sum\frac{x^n}{n}=-\ln(1-x)$ 逐项求出和函数`,
          r`写出 $S(x)=1+\left(\frac1x-1\right)\ln(1-x)$ 并注明 $S(0)=0$`,
        ],
      },
      {
        score: 3,
        stem: r`求数项级数 $\displaystyle\sum_{n=1}^{\infty}\frac{(-1)^n}{n(n+1)}$ 的和。`,
        answer: r`该数项级数是 $S(x)$ 在 $x=-1$ 处的值。由 (2) 及和函数在 $x=-1$ 处的连续性，
$$\sum_{n=1}^{\infty}\frac{(-1)^n}{n(n+1)}=S(-1)=\lim_{x\to-1^+}\left[1+\left(\frac1x-1\right)\ln(1-x)\right]=1-2\ln2.$$`,
        points: [
          r`识别该级数为 $S(-1)$`,
          r`由和函数在 $x=-1$ 处连续取极限`,
          r`结果 $1-2\ln2$`,
        ],
      },
    ],
  },

  // ============================================================
  // 高等数学 · 06（12 分）：第二型曲面积分（补面 + 高斯公式）
  // ============================================================
  {
    id: 'math-applied-2027-06',
    no: 22,
    subject: '高等数学',
    topic: '第二型曲面积分与高斯公式',
    totalScore: 12,
    stem: r`设 $\Sigma$ 为抛物面 $z=1-x^2-y^2\;(z\ge0)$ 的上侧，计算第二型曲面积分
$$I=\iint_{\Sigma}x^3\,\mathrm{d}y\mathrm{d}z+y^3\,\mathrm{d}z\mathrm{d}x+z^3\,\mathrm{d}x\mathrm{d}y.$$`,
    explanation: r`原创变式，考查第二型曲面积分、补面法与高斯公式。“上侧”与补面“下侧”合起来才是闭曲面的外侧；补面上的积分是否为 0 必须单独验证，不能想当然。`,
    parts: [
      {
        score: 4,
        stem: r`添补曲面 $\Sigma_0:z=0,\;x^2+y^2\le1$（下侧），记 $\Omega$ 为 $\Sigma$ 与 $\Sigma_0$ 所围区域，用高斯公式写出 $I$ 的表达式；`,
        answer: r`记 $\mathbf F=(x^3,y^3,z^3)$。$\Sigma$ 取上侧、$\Sigma_0$ 取下侧时，二者是 $\Omega$ 的边界曲面且都取外侧。由高斯公式
$$I+\iint_{\Sigma_0}\mathbf F\cdot\mathbf n\,\mathrm{d}S=\iiint_\Omega\left(\frac{\partial(x^3)}{\partial x}+\frac{\partial(y^3)}{\partial y}+\frac{\partial(z^3)}{\partial z}\right)\mathrm{d}V=3\iiint_\Omega(x^2+y^2+z^2)\,\mathrm{d}V.$$
在 $\Sigma_0$ 上 $z=0$，外法向量 $\mathbf n=(0,0,-1)$，故 $\mathbf F\cdot\mathbf n=-z^3=0$，即 $\iint_{\Sigma_0}\mathbf F\cdot\mathbf n\,\mathrm{d}S=0$。所以
$$I=3\iiint_\Omega(x^2+y^2+z^2)\,\mathrm{d}V.$$`,
        points: [
          r`正确补面，指出 $\Sigma+\Sigma_0$ 构成闭曲面且取外侧`,
          r`散度 $\nabla\cdot\mathbf F=3(x^2+y^2+z^2)$`,
          r`验证补面上的积分为 0（$z=0$），写出 $I=3\iiint_\Omega(x^2+y^2+z^2)\,\mathrm{d}V$`,
        ],
      },
      {
        score: 8,
        stem: r`计算 $I$ 的值。`,
        answer: r`$\Omega$ 在 $xy$ 面上的投影为 $D:x^2+y^2\le1$，$0\le z\le1-x^2-y^2$。用柱坐标：
$$I=3\int_0^{2\pi}\mathrm{d}\theta\int_0^1 r\,\mathrm{d}r\int_0^{1-r^2}(r^2+z^2)\,\mathrm{d}z=6\pi\int_0^1 r\left[r^2(1-r^2)+\frac{(1-r^2)^3}{3}\right]\mathrm{d}r.$$
分别计算
$$\int_0^1 r^3(1-r^2)\,\mathrm{d}r=\frac14-\frac16=\frac1{12},$$
$$\int_0^1 r(1-r^2)^3\,\mathrm{d}r\stackrel{u=1-r^2}{=}\frac12\int_0^1u^3\,\mathrm{d}u=\frac18.$$
于是
$$I=6\pi\left(\frac1{12}+\frac{1}{3}\cdot\frac18\right)=6\pi\left(\frac1{12}+\frac1{24}\right)=6\pi\cdot\frac18=\frac{3\pi}{4}.$$`,
        points: [
          r`柱坐标上下限正确：$0\le r\le1,\;0\le z\le1-r^2$`,
          r`内层积分得到 $r^2(1-r^2)+\frac{(1-r^2)^3}{3}$`,
          r`两个定积分算对：$\frac{1}{12}$ 与 $\frac{1}{8}$`,
          r`结果 $I=\frac{3\pi}{4}$`,
        ],
      },
    ],
  },

  // ============================================================
  // 线性代数 · 07（12 分）：二次型正定 + 正交变换化标准形
  // ============================================================
  {
    id: 'math-applied-2027-07',
    no: 23,
    subject: '线性代数',
    topic: '二次型与正交变换',
    totalScore: 12,
    stem: r`设二次型
$$f(x_1,x_2,x_3)=2x_1^2+2x_2^2+2x_3^2+2a(x_1x_2+x_2x_3+x_3x_1).$$`,
    explanation: r`原创变式，考查二次型的矩阵表示、正定判别与用正交变换化标准形。二次型矩阵可写成 $(2-a)E+aJ$，特征值一眼看出；重根的特征子空间内要取两个互相正交的单位特征向量。`,
    parts: [
      {
        score: 5,
        stem: r`求 $a$ 的取值范围，使 $f$ 为正定二次型；`,
        answer: r`二次型的矩阵为
$$A=\begin{pmatrix}2&a&a\\a&2&a\\a&a&2\end{pmatrix}=(2-a)E+aJ,$$
其中 $J$ 为三阶全 $1$ 矩阵，其特征值为 $3,0,0$。故 $A$ 的特征值为
$$\lambda_1=2+2a,\qquad \lambda_2=\lambda_3=2-a.$$
二次型正定的充要条件是 $A$ 的特征值全为正：
$$2+2a>0,\qquad 2-a>0,$$
解得 $-1<a<2$。`,
        points: [
          r`正确写出二次型矩阵（对角元 2、非对角元 $a$）`,
          r`求出特征值 $2+2a,\;2-a,\;2-a$（或计算各阶顺序主子式）`,
          r`列出不等式组并解得 $-1<a<2$`,
        ],
      },
      {
        score: 7,
        stem: r`当 $a=1$ 时，求一个正交变换 $\mathbf x=Q\mathbf y$ 将 $f$ 化为标准形，并写出该标准形。`,
        answer: r`当 $a=1$ 时，特征值为 $\lambda_1=4,\;\lambda_2=\lambda_3=1$。
$\lambda_1=4$ 对应的单位特征向量取
$$\mathbf q_1=\frac1{\sqrt3}(1,1,1)^T.$$
$\lambda_2=\lambda_3=1$ 的特征子空间为 $x_1+x_2+x_3=0$，在其中取正交的两个单位特征向量
$$\mathbf q_2=\frac1{\sqrt2}(1,-1,0)^T,\qquad \mathbf q_3=\frac1{\sqrt6}(1,1,-2)^T.$$
令 $Q=(\mathbf q_1,\mathbf q_2,\mathbf q_3)$，则 $Q^TQ=E$，正交变换 $\mathbf x=Q\mathbf y$ 把 $f$ 化为标准形
$$f=4y_1^2+y_2^2+y_3^2.$$`,
        points: [
          r`三个特征值 $4,1,1$ 正确`,
          r`特征向量分别对应正确、两两正交且单位化`,
          r`写出正交矩阵 $Q$ 与标准形 $4y_1^2+y_2^2+y_3^2$`,
        ],
      },
    ],
  },

  // ============================================================
  // 线性代数 · 08（12 分）：含参数线性方程组的解与通解
  // ============================================================
  {
    id: 'math-applied-2027-08',
    no: 24,
    subject: '线性代数',
    topic: '含参线性方程组',
    totalScore: 12,
    stem: r`设线性方程组
$$\begin{cases}x_1+x_2+ax_3=1,\\x_1+2x_2+x_3=2,\\ax_1+x_2+x_3=a+1,\end{cases}$$
其中 $a$ 为参数。`,
    explanation: r`原创变式，考查含参数线性方程组的解的讨论与通解求法。系数行列式 $|A|=2a(1-a)$，两个临界值 $a=0$ 与 $a=1$ 的行为完全不同（一个相容、一个矛盾），必须分别代回原方程组验证。`,
    parts: [
      {
        score: 7,
        stem: r`讨论 $a$ 取何值时方程组无解、有唯一解、有无穷多解；`,
        answer: r`系数矩阵的行列式
$$|A|=\begin{vmatrix}1&1&a\\1&2&1\\a&1&1\end{vmatrix}=2a(1-a).$$
① 当 $a\ne0$ 且 $a\ne1$ 时，$|A|\ne0$，方程组有唯一解；
② 当 $a=1$ 时，第一、第三个方程分别为 $x_1+x_2+x_3=1$ 与 $x_1+x_2+x_3=2$，彼此矛盾，方程组无解；
③ 当 $a=0$ 时，方程组为
$$x_1+x_2=1,\quad x_1+2x_2+x_3=2,\quad x_2+x_3=1,$$
三式相容且 $r(A)=r(\bar A)=2<3$，方程组有无穷多解。`,
        points: [
          r`算出行列式 $|A|=2a(1-a)$（或做行变换讨论秩）`,
          r`$a\ne0,1$ 时有唯一解`,
          r`$a=1$ 时指出矛盾（无解）；$a=0$ 时验证相容且秩 2（无穷多解）`,
        ],
      },
      {
        score: 5,
        stem: r`当方程组有无穷多解时，求其通解。`,
        answer: r`当 $a=0$ 时，方程组为 $x_1+x_2=1,\;x_1+2x_2+x_3=2,\;x_2+x_3=1$。
由第三式 $x_2=1-x_3$，令 $x_3=t$，则 $x_2=1-t$，再由第一式得 $x_1=1-(1-t)=t$。
故通解为
$$\mathbf x=(0,1,0)^T+t(1,-1,1)^T\quad(t\ \text{为任意常数}).$$`,
        points: [
          r`取自由未知量 $x_3=t$`,
          r`解出 $x_2=1-t,\;x_1=t$`,
          r`写成 $\mathbf x=(0,1,0)^T+t(1,-1,1)^T$（特解 + 基础解系形式）`,
        ],
      },
    ],
  },

  // ============================================================
  // 概率统计 · 09（12 分）：二维均匀分布、边缘密度、协方差与相关系数
  // ============================================================
  {
    id: 'math-applied-2027-09',
    no: 25,
    subject: '概率统计',
    topic: '二维均匀分布与数字特征',
    totalScore: 12,
    stem: r`设二维随机变量 $(X,Y)$ 在区域 $D=\{(x,y)\mid 0\le y\le x\le1\}$ 上服从均匀分布。`,
    explanation: r`原创变式，考查二维均匀分布的联合密度、边缘密度、独立性与协方差、相关系数的计算。区域是三角形，面积为 $1/2$，联合密度为 2；判断独立只需找一个点验证 $f\ne f_Xf_Y$。`,
    parts: [
      {
        score: 5,
        stem: r`求 $X$ 与 $Y$ 的边缘概率密度，并判断 $X,Y$ 是否独立；`,
        answer: r`$D$ 的面积为 $\frac12$，故 $(X,Y)$ 的联合密度为
$$f(x,y)=\begin{cases}2,&0<y<x<1,\\0,&\text{其他}.\end{cases}$$
于是
$$f_X(x)=\begin{cases}\displaystyle\int_0^x2\,\mathrm{d}y=2x,&0<x<1,\\0,&\text{其他};\end{cases}\qquad
f_Y(y)=\begin{cases}\displaystyle\int_y^1 2\,\mathrm{d}x=2(1-y),&0<y<1,\\0,&\text{其他}.\end{cases}$$
当 $0<y<x<1$ 时，$f_X(x)f_Y(y)=4x(1-y)\ne2=f(x,y)$，故 $X$ 与 $Y$ 不独立。`,
        points: [
          r`由面积 $\frac12$ 得联合密度 $f=2$（在 $D$ 内）`,
          r`边缘密度 $f_X(x)=2x\;(0<x<1)$、$f_Y(y)=2(1-y)\;(0<y<1)$`,
          r`举点验证 $f\ne f_Xf_Y$，判不独立`,
        ],
      },
      {
        score: 4,
        stem: r`求 $E(X),\;E(Y),\;\mathrm{Cov}(X,Y)$ 与相关系数 $\rho_{XY}$；`,
        answer: r`$$E(X)=\int_0^1x\cdot2x\,\mathrm{d}x=\frac23,\qquad E(X^2)=\int_0^1x^2\cdot2x\,\mathrm{d}x=\frac12,$$
$$D(X)=\frac12-\frac49=\frac1{18}.$$
同理
$$E(Y)=\int_0^1y\cdot2(1-y)\,\mathrm{d}y=\frac13,\quad E(Y^2)=\int_0^1y^2\cdot2(1-y)\,\mathrm{d}y=\frac16,\quad D(Y)=\frac16-\frac19=\frac1{18}.$$
又
$$E(XY)=\iint_D2xy\,\mathrm{d}x\mathrm{d}y=\int_0^1 2x\left(\int_0^x y\,\mathrm{d}y\right)\mathrm{d}x=\int_0^1x^3\,\mathrm{d}x=\frac14.$$
所以
$$\mathrm{Cov}(X,Y)=\frac14-\frac23\cdot\frac13=\frac1{36},\qquad \rho_{XY}=\frac{\mathrm{Cov}(X,Y)}{\sqrt{D(X)D(Y)}}=\frac{1/36}{1/18}=\frac12.$$`,
        points: [
          r`算出 $E(X)=\frac23,\;E(Y)=\frac13$`,
          r`算出 $D(X)=D(Y)=\frac1{18}$ 与 $E(XY)=\frac14$`,
          r`协方差 $\frac1{36}$、相关系数 $\frac12$`,
        ],
      },
      {
        score: 3,
        stem: r`求 $P\{X+Y\le1\}$。`,
        answer: r`$D$ 与 $\{x+y\le1\}$ 的公共部分为 $D_1=\{(x,y):0\le y\le x,\;x+y\le1\}$，其面积为
$$\int_0^{1/2}x\,\mathrm{d}x+\int_{1/2}^1(1-x)\,\mathrm{d}x=\frac18+\frac18=\frac14.$$
故
$$P\{X+Y\le1\}=2\times\frac14=\frac12.$$`,
        points: [
          r`在 $x=\frac12$ 处分段，写出公共区域`,
          r`面积算对 $\frac14$`,
          r`乘密度 2 得概率 $\frac12$`,
        ],
      },
    ],
  },

  // ============================================================
  // 概率统计 · 10（12 分）：矩估计、最大似然估计与无偏性
  // ============================================================
  {
    id: 'math-applied-2027-10',
    no: 26,
    subject: '概率统计',
    topic: '参数估计（矩估计与最大似然）',
    totalScore: 12,
    stem: r`设总体 $X$ 的概率密度为
$$f(x;\theta)=\begin{cases}\theta x^{\theta-1},&0<x<1,\\0,&\text{其他},\end{cases}\qquad(\theta>0)$$
$X_1,X_2,\dots,X_n$ 是来自总体 $X$ 的简单随机样本。`,
    explanation: r`原创变式，考查矩估计、最大似然估计与无偏性。第三问的关键是令 $Y=-\ln X$，证明 $Y\sim\mathrm{Exp}(\theta)$，从而 $\sum Y_i\sim\Gamma(n,\theta)$，用 $\Gamma$ 积分求 $E(1/\sum Y_i)$。`,
    parts: [
      {
        score: 4,
        stem: r`求 $\theta$ 的矩估计量 $\hat\theta_M$；`,
        answer: r`先求总体一阶矩：
$$\mu_1=E(X)=\int_0^1x\cdot\theta x^{\theta-1}\,\mathrm{d}x=\frac{\theta}{\theta+1}.$$
令 $\mu_1=\bar X$，即
$$\frac{\theta}{\theta+1}=\bar X,$$
解得 $\hat\theta_M=\dfrac{\bar X}{1-\bar X}$。`,
        points: [
          r`求出 $E(X)=\frac{\theta}{\theta+1}$`,
          r`令 $E(X)=\bar X$ 并解出 $\theta$`,
          r`写出矩估计量 $\hat\theta_M=\frac{\bar X}{1-\bar X}$`,
        ],
      },
      {
        score: 5,
        stem: r`求 $\theta$ 的最大似然估计量 $\hat\theta_L$；`,
        answer: r`当 $0<x_i<1\;(i=1,\dots,n)$ 时，似然函数为
$$L(\theta)=\prod_{i=1}^n\theta x_i^{\theta-1}=\theta^n\left(\prod_{i=1}^nx_i\right)^{\theta-1}.$$
取对数：
$$\ln L(\theta)=n\ln\theta+(\theta-1)\sum_{i=1}^n\ln x_i.$$
令导数为 0：
$$\frac{\mathrm{d}\ln L}{\mathrm{d}\theta}=\frac{n}{\theta}+\sum_{i=1}^n\ln x_i=0,$$
解得 $\theta=-\dfrac{n}{\sum_{i=1}^n\ln x_i}$。因 $\dfrac{\mathrm{d}^2\ln L}{\mathrm{d}\theta^2}=-\dfrac{n}{\theta^2}<0$，该驻点为最大值点，故
$$\hat\theta_L=-\frac{n}{\sum_{i=1}^n\ln X_i}.$$`,
        points: [
          r`写出似然函数与对数似然`,
          r`求导并令其为 0，解出 $\theta=-\frac{n}{\sum\ln x_i}$`,
          r`说明二阶导为负（是最大值点），写成 $\hat\theta_L=-\frac{n}{\sum\ln X_i}$`,
        ],
      },
      {
        score: 3,
        stem: r`判断 $\hat\theta_L$ 是否为 $\theta$ 的无偏估计，若不是，给出一个无偏估计量。`,
        answer: r`令 $Y=-\ln X$，当 $y>0$ 时
$$P\{Y\le y\}=P\{X\ge e^{-y}\}=\int_{e^{-y}}^1\theta x^{\theta-1}\,\mathrm{d}x=1-e^{-\theta y},$$
故 $Y\sim\mathrm{Exp}(\theta)$（参数为 $\theta$ 的指数分布）。由可加性
$$\sum_{i=1}^nY_i\sim\Gamma(n,\theta),$$
其密度为 $\dfrac{\theta^n}{\Gamma(n)}t^{n-1}e^{-\theta t}\;(t>0)$。于是
$$E\left(\frac{1}{\sum_{i=1}^nY_i}\right)=\int_0^{+\infty}\frac1t\cdot\frac{\theta^n}{\Gamma(n)}t^{n-1}e^{-\theta t}\,\mathrm{d}t=\frac{\theta^n}{\Gamma(n)}\cdot\frac{\Gamma(n-1)}{\theta^{n-1}}=\frac{\theta}{n-1}.$$
所以
$$E(\hat\theta_L)=\frac{n\theta}{n-1}\ne\theta,$$
$\hat\theta_L$ 是 $\theta$ 的有偏估计（偏高）。修正得无偏估计量
$$\tilde\theta=\frac{n-1}{n}\hat\theta_L=-\frac{n-1}{\sum_{i=1}^n\ln X_i}.$$`,
        points: [
          r`令 $Y=-\ln X$ 并证明 $Y\sim\mathrm{Exp}(\theta)$`,
          r`得 $\sum Y_i\sim\Gamma(n,\theta)$，用 $\Gamma$ 积分算得 $E(1/\sum Y_i)=\frac{\theta}{n-1}$`,
          r`判断 $E(\hat\theta_L)=\frac{n}{n-1}\theta$ 有偏，给出无偏修正 $\frac{n-1}{n}\hat\theta_L$`,
        ],
      },
    ],
  },
]

// ---------- 规范化并自检 ----------
const out = QUESTIONS.map((q) => {
  const parts = q.parts.map((p, i) => ({
    no: i + 1,
    stem: p.stem.trim(),
    answer: p.answer.trim(),
    points: p.points,
    score: p.score,
  }))
  const sum = parts.reduce((s, p) => s + p.score, 0)
  if (sum !== q.totalScore) throw new Error(`${q.id}: parts score ${sum} != totalScore ${q.totalScore}`)
  if (!['高等数学', '线性代数', '概率统计'].includes(q.subject)) throw new Error(`${q.id}: bad subject`)
  return {
    id: q.id,
    type: 'applied',
    year: 2027,
    no: q.no,
    paper: '数学一',
    subject: q.subject,
    topic: q.topic,
    stem: q.stem.trim(),
    explanation: q.explanation.trim(),
    totalScore: q.totalScore,
    score: q.totalScore,
    parts,
  }
})

const ids = new Set(out.map((q) => q.id))
if (ids.size !== out.length) throw new Error('duplicate id')

const dest = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/data/math-applied.json')
fs.writeFileSync(dest, JSON.stringify(out, null, 2) + '\n', 'utf8')

const bySub = {}
for (const q of out) {
  bySub[q.subject] ??= { n: 0, score: 0, s10: 0, s12: 0 }
  bySub[q.subject].n++
  bySub[q.subject].score += q.totalScore
  if (q.totalScore === 10) bySub[q.subject].s10++
  if (q.totalScore === 12) bySub[q.subject].s12++
}
console.log('written', dest, 'count =', out.length)
console.log(bySub)
