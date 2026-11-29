/* 内置样例：演示模式不联网也能跑完整闭环 */
/* 结构：{ id, tag, title, text, lesson:{conclusion,lines,analogy,points}, quiz:[...] } */

const SAMPLES = [
  {
    id: 'calc',
    tag: '高数 · 导数',
    title: '第二章 导数与微分（节选）',
    text: `第二章 导数与微分（节选）

2.1 导数的概念
设函数 y=f(x) 在点 x0 的某个邻域内有定义，当自变量 x 在 x0 处取得增量 Δx 时，函数取得增量 Δy=f(x0+Δx)-f(x0)。若极限 lim(Δx→0) Δy/Δx 存在，则称函数在 x0 处可导，该极限称为 f(x) 在 x0 处的导数，记作 f'(x0)。
导数 f'(x0) 的几何意义是曲线 y=f(x) 在点 (x0, f(x0)) 处切线的斜率；物理意义是瞬时变化率，如瞬时速度。
定理：若函数在 x0 处可导，则它在 x0 处必连续；反之不成立。例如 y=|x| 在 x=0 处连续但不可导。

2.2 求导法则
(u±v)' = u'±v'，(uv)' = u'v+uv'，(u/v)' = (u'v-uv')/v^2。
复合函数求导（链式法则）：若 y=f(u)，u=g(x)，则 dy/dx = f'(u)·g'(x)。
例：y=sin(2x)，则 y' = cos(2x)·2 = 2cos(2x)。`,
    lesson: {
      conclusion: '导数 = 函数在某一点的瞬时变化率；几何上，就是那一点切线的斜率。',
      lines: [
        '你熟悉的是「平均变化率」：一段路走了多远除以用了多久。导数把这段路程缩到无限短，就变成了那一瞬间的速度。',
        '公式上是差商取极限：f\'(x0) = lim(Δx→0) [f(x0+Δx) − f(x0)] / Δx。别被符号吓到，本质还是「变化量之比」。',
        '考试最常考两件事：一是用定义或公式求导，尤其复合函数的链式法则；二是判断可导与连续的关系——可导一定连续，连续不一定可导。'
      ],
      analogy: '开车看仪表盘：平均速度是「这一小时跑了多少公里」，导数是你低头看一眼仪表盘那一瞬间的速度。',
      points: [
        { name: '导数定义', oneLine: '差商的极限，要会写定义式而不只是背公式' },
        { name: '几何意义', oneLine: '曲线在该点处切线的斜率' },
        { name: '物理意义', oneLine: '瞬时变化率，比如瞬时速度' },
        { name: '可导与连续', oneLine: '可导⇒连续，连续不一定可导' },
        { name: '链式法则', oneLine: '复合函数由外向内逐层求导再相乘' }
      ]
    },
    quiz: [
      {
        stem: '下列哪个式子正确表达了 f(x) 在 x0 处的导数定义？',
        options: [
          'lim(Δx→0) [f(x0+Δx) − f(x0)] / Δx',
          '[f(x0+Δx) − f(x0)] / Δx',
          'lim(Δx→0) [f(x0+Δx) + f(x0)] / Δx',
          'lim(x→0) [f(x) − f(0)] / x'
        ],
        answer: 0,
        point: '导数定义',
        explain: '导数是「差商再取极限」。少了极限那一步，就只是平均变化率；D 选项算的是 x=0 这一点的导数，不是任意 x0。'
      },
      {
        stem: 'f\'(x0) 的几何意义是什么？',
        options: [
          '曲线在点 (x0, f(x0)) 处切线的斜率',
          '曲线在 x0 处的函数值',
          '曲线与 x 轴的交点位置',
          '曲线在 [0, x0] 上与 x 轴围成的面积'
        ],
        answer: 0,
        point: '几何意义',
        explain: '导数刻画的是「陡不陡」。面积和导数是两回事，求面积是积分要干的活。'
      },
      {
        stem: '函数 y = |x| 在 x = 0 处：',
        options: ['连续且可导', '连续但不可导', '不连续也不可导', '可导但不连续'],
        answer: 1,
        point: '可导与连续',
        explain: 'y=|x| 在 0 处连续，但左导数是 −1、右导数是 1，左右不相等，所以导数不存在。这就是「连续推不出可导」的标准例子。'
      },
      {
        stem: 'y = sin(2x) 的导数是：',
        options: ['cos(2x)', '2cos(2x)', '−2cos(2x)', '2sin(2x)'],
        answer: 1,
        point: '链式法则',
        explain: '外层 sin 求导得 cos(2x)，再乘内层 2x 的导数 2，结果 2cos(2x)。漏掉乘 2 是最常见的错误。'
      },
      {
        stem: '关于可导与连续的关系，下列说法正确的是：',
        options: ['连续一定可导', '可导一定连续', '两者完全等价', '两者没有关系'],
        answer: 1,
        point: '可导与连续',
        explain: '可导是更强的条件：能求导说明曲线光滑，自然连续。反过来连续只保证「不断开」，可能有个尖角，比如 |x|。'
      },
      {
        stem: '汽车仪表盘上显示的瞬时速度，对应数学里的哪个概念？',
        options: ['平均变化率', '导数', '定积分', '极限不存在'],
        answer: 1,
        point: '物理意义',
        explain: '瞬时速度是位移对时间的导数。平均速度才是「路程÷时间」的平均变化率。'
      }
    ]
  },

  {
    id: 'linalg',
    tag: '线代 · 矩阵乘法',
    title: '第三章 矩阵的运算（节选）',
    text: `第三章 矩阵的运算（节选）

定义 3.1 设 A=(a_ij) 是 m×n 矩阵，B=(b_ij) 是 n×p 矩阵，则规定 A 与 B 的乘积 C=AB 是一个 m×p 矩阵，其中
c_ij = a_i1·b_1j + a_i2·b_2j + … + a_in·b_nj（i=1..m，j=1..p）。
只有当第一个矩阵的列数等于第二个矩阵的行数时，两个矩阵才能相乘。

性质：
(1) (AB)C = A(BC)；
(2) A(B+C) = AB + AC；
(3) 一般地 AB ≠ BA，即矩阵乘法不满足交换律；
(4) 单位矩阵 E 满足 EA = AE = A。

理解：矩阵可以看作线性变换，矩阵乘法对应两个线性变换的复合，因此先后次序不同，结果通常不同。`,
    lesson: {
      conclusion: '矩阵乘法 = 左边每一行和右边每一列做「点积」，它描述的是两个线性变换接连作用。',
      lines: [
        '乘之前先看形状：前一个的列数必须等于后一个的行数，否则根本乘不了。m×n 乘 n×p，得到 m×p。',
        '结果里第 i 行第 j 列那个数，就是 A 的第 i 行和 B 的第 j 列对应相乘再相加——行乘列，不是对应位置各乘各的。',
        '它一般不满足交换律（AB≠BA），因为「先旋转再拉伸」和「先拉伸再旋转」结果本来就不一样；但结合律是成立的。'
      ],
      analogy: '像换乘地铁：先坐 2 号线再换 1 号线，和先坐 1 号线再换 2 号线，最后到的站不一样。',
      points: [
        { name: '矩阵乘法定义', oneLine: '行乘列再相加，得 m×p' },
        { name: '形状匹配', oneLine: '左边列数 = 右边行数才能乘' },
        { name: '不满足交换律', oneLine: 'AB≠BA 很常见，别随便交换顺序' },
        { name: '单位矩阵', oneLine: 'EA=AE=A，矩阵里的「1」' },
        { name: '线性变换复合', oneLine: '矩阵乘法就是两个变换接起来做' }
      ]
    },
    quiz: [
      {
        stem: 'A 是 2×3 矩阵，B 是 3×4 矩阵，那么 AB 是什么形状？',
        options: ['2×4', '3×3', '4×2', '不能相乘'],
        answer: 0,
        point: '形状匹配',
        explain: 'A 的列数 3 等于 B 的行数 3，可以乘；结果取 A 的行数 2 和 B 的列数 4，是 2×4。'
      },
      {
        stem: '乘积 AB 中第 i 行第 j 列的元素怎么算？',
        options: [
          'A 的第 i 行与 B 的第 j 列对应相乘再相加',
          'A 的第 i 行与 B 的第 j 行对应相乘再相加',
          'A 的第 i 列与 B 的第 j 列对应相乘再相加',
          'A 与 B 对应位置的元素直接相乘'
        ],
        answer: 0,
        point: '矩阵乘法定义',
        explain: '口诀是「行乘列」。对应位置各乘各的是 Hadamard 乘积，完全是另一种运算。'
      },
      {
        stem: '下列哪条运算律，矩阵乘法一般不满足？',
        options: ['结合律 (AB)C=A(BC)', '交换律 AB=BA', '分配律 A(B+C)=AB+AC', '与数乘的结合 k(AB)=(kA)B'],
        answer: 1,
        point: '不满足交换律',
        explain: '矩阵乘法不满足交换律，这是它和普通数运算最大的区别。所以写 AB 时不能随手写成 BA。'
      },
      {
        stem: 'A 是 2×3 矩阵，B 也是 2×3 矩阵，AB 能算吗？',
        options: [
          '能，结果是 2×3',
          '不能，因为 A 的列数 3 ≠ B 的行数 2',
          '能，结果是 3×3',
          '只要是同型矩阵就一定能乘'
        ],
        answer: 1,
        point: '形状匹配',
        explain: '同型矩阵只能相加，不能相乘。相乘要求「左列 = 右行」，这里 3≠2，所以 AB 无定义。'
      },
      {
        stem: '单位矩阵 E 的作用是：',
        options: [
          'EA = AE = A，相当于数里的 1',
          '把矩阵变成零矩阵',
          '求矩阵的逆',
          '把矩阵转置'
        ],
        answer: 0,
        point: '单位矩阵',
        explain: 'E 在乘法里就是「不改变别人」的角色，和 1 乘任何数等于那个数是一个道理。'
      },
      {
        stem: '把矩阵乘法理解成「线性变换的复合」，最直接能解释下面哪个现象？',
        options: [
          '两个矩阵可以相加',
          'AB 和 BA 通常不相等',
          '矩阵可以求行列式',
          '矩阵可以转置'
        ],
        answer: 1,
        point: '线性变换复合',
        explain: '「先做 B 再做 A」和「先做 A 再做 B」是两套动作顺序，结果自然不同，这就是 AB≠BA 的几何原因。'
      }
    ]
  },

  {
    id: 'english',
    tag: '四级 · 定语从句',
    title: '定语从句（Attributive Clause）',
    text: `定语从句（Attributive Clause）

定语从句用来修饰名词或代词，被修饰的词叫先行词。引导定语从句的词有：关系代词 who / whom / whose / which / that，关系副词 when / where / why。

限制性定语从句紧跟先行词，不用逗号隔开，是句子不可缺少的部分；非限制性定语从句用逗号与主句隔开，只起补充说明作用，不能用 that 引导。

关系代词在从句中作主语时不能省略；作宾语时可以省略。介词后面只能用 whom 或 which。

例：The man who is wearing glasses is my teacher.（who 作主语，不能省）
例：The book (which) I bought yesterday is interesting.（which 作宾语，可省略）`,
    lesson: {
      conclusion: '定语从句就是「挂在名词后面的小句子」，用关系词把两句话合成一句，关系词选谁，取决于先行词指人还是指物、以及它在从句里充当什么成分。',
      lines: [
        '先找先行词（被修饰的那个名词），再看从句里缺什么：缺主语或宾语用 who/which/that，缺「谁的」用 whose，缺时间、地点、原因用 when/where/why。',
        '限制性从句不加逗号，是句子的必要成分；非限制性从句加逗号，只作补充说明，而且不能用 that 引导。',
        '考试常挖的坑：从句缺宾语时关系代词可以省略，缺主语时不能省；介词后面只能用 whom 或 which。'
      ],
      analogy: '像给朋友贴标签：「那个戴眼镜的男生」——「戴眼镜的」就是定语从句，去掉它你就不确定说的是谁了。',
      points: [
        { name: '关系代词作主语', oneLine: 'who/which/that，不能省略' },
        { name: '关系代词作宾语', oneLine: '可省略；介词后只用 whom/which' },
        { name: '限制性与非限制性', oneLine: '非限制性加逗号，不能用 that' },
        { name: '关系副词', oneLine: 'when/where/why 分别对应时间、地点、原因' }
      ]
    },
    quiz: [
      {
        stem: 'The girl ___ is singing on the stage is my sister.',
        options: ['who', 'which', 'whose', 'where'],
        answer: 0,
        point: '关系代词作主语',
        explain: '先行词 the girl 指人，从句缺主语，用 who（也可以用 that）。which 只能指物。'
      },
      {
        stem: 'This is the house ___ we lived in last year.',
        options: ['where', 'which', 'who', 'when'],
        answer: 1,
        point: '关系代词作宾语',
        explain: '句末有介词 in，说明从句缺的是 in 的宾语，指物用 which（可省略）。如果用 where，就不能再留 in。'
      },
      {
        stem: '非限制性定语从句不能用哪个词引导？',
        options: ['which', 'who', 'that', 'whose'],
        answer: 2,
        point: '限制性与非限制性',
        explain: 'that 只能引导限制性定语从句。逗号后面要改用 which / who 等。'
      },
      {
        stem: '关系代词在定语从句中作宾语时：',
        options: ['可以省略', '必须保留', '只能换成 that', '必须换成 where'],
        answer: 0,
        point: '关系代词作宾语',
        explain: '作宾语可以省略，比如 the book (which) I bought；但作主语时绝不能省，否则从句就没主语了。'
      },
      {
        stem: 'I still remember the day ___ we first met.',
        options: ['when', 'which', 'that', 'where'],
        answer: 0,
        point: '关系副词',
        explain: '先行词是 the day（时间），从句成分完整不缺主宾，缺的是时间状语，用关系副词 when。'
      }
    ]
  }
];

if (typeof window !== 'undefined') window.SAMPLES = SAMPLES;
